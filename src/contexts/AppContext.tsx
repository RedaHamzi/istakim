import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect, useRef } from 'react';
import { Covenant, PenaltyLedgerEntry, AppSettings, HabitLog } from '@/types';
import { DatabaseService } from '@/services/databaseService';

interface AppContextType {
  // Covenants
  covenants: Covenant[];
  addCovenant: (covenant: Omit<Covenant, 'id' | 'created_at' | 'status' | 'streak_count'>) => Promise<void>;
  updateCovenant: (id: number, updates: Partial<Covenant>) => Promise<void>;

  // Penalties
  penalties: PenaltyLedgerEntry[];
  fulfillPenalty: (id: number) => Promise<void>;

  // Habit Logs
  habitLogs: Record<number, HabitLog[]>;
  logHabit: (covenantId: number, status: 'done' | 'broken') => Promise<void>;

  // Today's checklist
  todayChecklist: { id: number; completed: boolean }[];
  toggleTask: (id: number) => void;

  // Settings
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;

  // Modal state
  isNewCovenantOpen: boolean;
  setNewCovenantOpen: (open: boolean) => void;

  isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [covenants, setCovenants] = useState<Covenant[]>([]);
  const [penalties, setPenalties] = useState<PenaltyLedgerEntry[]>([]);
  const [habitLogs, setHabitLogs] = useState<Record<number, HabitLog[]>>({});
  const [todayChecklist, setTodayChecklist] = useState<{ id: number; completed: boolean }[]>([]);
  const [settings, setSettings] = useState<AppSettings>(() => {
    // Read theme from localStorage on initial load, default to 'light'
    const savedTheme = typeof window !== 'undefined'
      ? localStorage.getItem('istakim-theme') as 'light' | 'dark' | null
      : null;
    return {
      theme: savedTheme || 'light',
      language: 'en',
    };
  });

  // Apply dark class to document and persist to localStorage when theme changes
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('istakim-theme', settings.theme);
  }, [settings.theme]);
  const [isNewCovenantOpen, setNewCovenantOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Use ref for covenants in logHabit to avoid stale closure issues
  const covenantsRef = useRef<Covenant[]>([]);
  useEffect(() => {
    covenantsRef.current = covenants;
  }, [covenants]);

  const loadData = useCallback(async () => {
    try {
      const dbService = DatabaseService.getInstance();
      const db = dbService.getDB();
      if (!db) {
        await dbService.initializeDatabase();
      }

      const database = dbService.getDB();
      if (!database) return;

      // 1. Fetch Covenants (status=active), newest first
      const covResult = await database.query('SELECT * FROM covenants WHERE status = "active" ORDER BY created_at DESC');
      const fetchedCovenants = (covResult.values as any[] || []).map(c => ({
        ...c,
        id: Number(c.id),
        streak_count: Number(c.streak_count) || 0,
      })) as Covenant[];

      // 2. Fetch Penalties
      const penResult = await database.query(`
        SELECT pl.*, c.title as covenant_title 
        FROM penalty_ledger pl
        LEFT JOIN covenants c ON pl.covenant_id = c.id
      `);
      const fetchedPenalties = (penResult.values as any[] || []).map(p => ({
        ...p,
        id: Number(p.id),
        covenant_id: Number(p.covenant_id),
        is_paid: Number(p.is_paid)
      })) as PenaltyLedgerEntry[];

      // 3. Fetch Today's Logs for Checklist Status
      const todayDate = new Date().toLocaleDateString('en-GB');
      const logResult = await database.query('SELECT * FROM habit_logs WHERE check_date = ?', [todayDate]);
      const todaysLogs = logResult.values as any[] || [];

      const checklist = fetchedCovenants.map(c => ({
        id: c.id,
        completed: todaysLogs.some(l => Number(l.covenant_id) === c.id && l.status === 'done')
      }));

      setCovenants(fetchedCovenants);
      setPenalties(fetchedPenalties);
      setTodayChecklist(checklist);

    } catch (e) {
      console.error("Failed to load data", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Check for expired covenants after data is loaded
  const checkExpiredCovenants = useCallback(async () => {
    const dbService = DatabaseService.getInstance();
    const db = dbService.getDB();
    if (!db || covenantsRef.current.length === 0) return;

    const now = new Date();
    let hasExpired = false;

    for (const cove of covenantsRef.current) {
      if (cove.deadline_date) {
        const deadline = new Date(cove.deadline_date);
        if (cove.deadline_time) {
          const [hours, minutes] = cove.deadline_time.split(':').map(Number);
          deadline.setHours(hours, minutes, 0, 0);
        } else {
          deadline.setHours(23, 59, 59, 999);
        }

        if (now > deadline) {
          console.log(`Covenant ${cove.id} expired. Breaking it.`);

          // Directly execute the break logic to avoid circular dependency
          const checkDate = now.toLocaleDateString('en-GB');
          const checkTime = now.toTimeString().substring(0, 5);

          await db.run('INSERT INTO habit_logs (covenant_id, check_date, check_time, status) VALUES (?, ?, ?, ?)',
            [cove.id, checkDate, checkTime, 'broken']);
          await db.run('UPDATE covenants SET status = "broken" WHERE id = ?', [cove.id]);

          if (cove.penalty) {
            await db.run('INSERT INTO penalty_ledger (covenant_id, penalty, date_incurred, is_paid) VALUES (?, ?, ?, 0)',
              [cove.id, cove.penalty, now.toISOString()]);
          }

          hasExpired = true;
        }
      }
    }

    if (hasExpired) {
      await dbService.save();
      await loadData();
    }
  }, [loadData]);

  // Check for "End of Day" reset - process unmarked items from previous days
  const checkDailyReset = useCallback(async () => {
    const dbService = DatabaseService.getInstance();
    const db = dbService.getDB();
    if (!db) return;

    // Get the last processed date from localStorage
    const lastProcessedDate = localStorage.getItem('istakim-last-processed-date');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toLocaleDateString('en-GB'); // DD/MM/YYYY format

    // If we already processed today, skip
    if (lastProcessedDate === todayStr) return;

    // Get yesterday's date
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toLocaleDateString('en-GB');

    console.log(`Daily reset check: Last processed=${lastProcessedDate}, Today=${todayStr}, Yesterday=${yesterdayStr}`);

    try {
      // Find all active covenants that had NO log for yesterday
      // These are "forgotten" items that should be marked as broken
      const activeCovenants = await db.query(`
        SELECT c.* FROM covenants c
        WHERE c.status = 'active'
        AND c.id NOT IN (
          SELECT covenant_id FROM habit_logs WHERE check_date = ?
        )
      `, [yesterdayStr]);

      const unmarkedCovenants = (activeCovenants.values as any[] || []);

      if (unmarkedCovenants.length > 0) {
        console.log(`Found ${unmarkedCovenants.length} unmarked covenants from ${yesterdayStr}. Processing as broken.`);

        for (const cov of unmarkedCovenants) {
          const covenantId = Number(cov.id);

          // 1. Insert habit log as 'broken' for yesterday at 23:59
          await db.run(
            'INSERT INTO habit_logs (covenant_id, check_date, check_time, status) VALUES (?, ?, ?, ?)',
            [covenantId, yesterdayStr, '23:59', 'broken']
          );

          // 2. Update covenant status to 'broken'
          await db.run('UPDATE covenants SET status = "broken" WHERE id = ?', [covenantId]);

          // 3. Create penalty entry if covenant has a penalty
          if (cov.penalty) {
            await db.run(
              'INSERT INTO penalty_ledger (covenant_id, penalty, date_incurred, is_paid) VALUES (?, ?, ?, 0)',
              [covenantId, cov.penalty, yesterday.toISOString()]
            );
          }

          console.log(`Covenant ${covenantId} ("${cov.title}") marked as broken for ${yesterdayStr}`);
        }

        await dbService.save();
      }

      // Update last processed date
      localStorage.setItem('istakim-last-processed-date', todayStr);

      // Reload data if we processed anything
      if (unmarkedCovenants.length > 0) {
        await loadData();
      }

    } catch (e) {
      console.error('Daily reset check failed:', e);
    }
  }, [loadData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Check for expired covenants and daily reset after covenants are loaded
  useEffect(() => {
    if (!isLoading && covenants.length > 0) {
      checkExpiredCovenants();
      checkDailyReset();
    }
  }, [isLoading, covenants.length, checkExpiredCovenants, checkDailyReset]);

  // Refresh data when app regains focus (to re-check date and update checklist)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log('App regained focus, checking for data refresh...');
        checkDailyReset();
        loadData();
      }
    };

    const handleFocus = () => {
      console.log('Window focused, checking for data refresh...');
      checkDailyReset();
      loadData();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [checkDailyReset, loadData]);

  const addCovenant = useCallback(async (covenantData: Omit<Covenant, 'id' | 'created_at' | 'status' | 'streak_count'>) => {
    const dbService = DatabaseService.getInstance();
    const db = dbService.getDB();
    if (!db) return;

    const insertCovenant = `
      INSERT INTO covenants (title, habit_type, deadline_date, deadline_time, constraints, penalty, signature, streak_count, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'active', ?);
    `;

    await db.run(insertCovenant, [
      covenantData.title,
      covenantData.habit_type,
      covenantData.deadline_date || null,
      covenantData.deadline_time || null,
      covenantData.constraints || '[]',
      covenantData.penalty || null,
      covenantData.signature || 'Anonymous',
      new Date().toISOString()
    ]);

    await dbService.save();
    await loadData();
  }, [loadData]);

  const updateCovenant = useCallback(async (id: number, updates: Partial<Covenant>) => {
    const dbService = DatabaseService.getInstance();
    const db = dbService.getDB();
    if (!db) return;

    // Build dynamic update query
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    if (updates.habit_type !== undefined) {
      fields.push('habit_type = ?');
      values.push(updates.habit_type);
    }
    if (updates.deadline_date !== undefined) {
      fields.push('deadline_date = ?');
      values.push(updates.deadline_date);
    }
    if (updates.deadline_time !== undefined) {
      fields.push('deadline_time = ?');
      values.push(updates.deadline_time);
    }
    if (updates.constraints !== undefined) {
      fields.push('constraints = ?');
      values.push(updates.constraints);
    }
    if (updates.penalty !== undefined) {
      fields.push('penalty = ?');
      values.push(updates.penalty);
    }
    if (updates.signature !== undefined) {
      fields.push('signature = ?');
      values.push(updates.signature);
    }
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }
    if (updates.streak_count !== undefined) {
      fields.push('streak_count = ?');
      values.push(updates.streak_count);
    }

    if (fields.length === 0) return;

    values.push(id);
    const query = `UPDATE covenants SET ${fields.join(', ')} WHERE id = ?`;

    await db.run(query, values);
    await dbService.save();
    await loadData();
  }, [loadData]);

  const fulfillPenalty = useCallback(async (id: number) => {
    const dbService = DatabaseService.getInstance();
    const db = dbService.getDB();
    if (!db) return;

    const paidDate = new Date().toISOString();
    await db.run('UPDATE penalty_ledger SET is_paid = 1, paid_date = ? WHERE id = ?', [paidDate, id]);

    await dbService.save();
    await loadData();
  }, [loadData]);

  const logHabit = useCallback(async (covenantId: number, status: 'done' | 'broken') => {
    const dbService = DatabaseService.getInstance();
    const db = dbService.getDB();
    if (!db) return;

    const checkDate = new Date().toLocaleDateString('en-GB');
    const checkTime = new Date().toTimeString().substring(0, 5);

    // Insert the habit log
    await db.run('INSERT INTO habit_logs (covenant_id, check_date, check_time, status) VALUES (?, ?, ?, ?)',
      [covenantId, checkDate, checkTime, status]);

    // Use ref to get latest covenants
    const c = covenantsRef.current.find(cov => cov.id === covenantId);

    if (status === 'done') {
      // Increment streak
      await db.run('UPDATE covenants SET streak_count = streak_count + 1 WHERE id = ?', [covenantId]);

      // Check if covenant is complete (past deadline after marking done)
      if (c && c.deadline_date) {
        const deadline = new Date(c.deadline_date);
        if (c.deadline_time) {
          const [h, m] = c.deadline_time.split(':').map(Number);
          deadline.setHours(h, m, 0, 0);
        } else {
          deadline.setHours(23, 59, 59, 999);
        }
        if (new Date() >= deadline) {
          await db.run('UPDATE covenants SET status = "completed" WHERE id = ?', [covenantId]);
        }
      }

    } else if (status === 'broken') {
      // Mark covenant as broken
      await db.run('UPDATE covenants SET status = "broken" WHERE id = ?', [covenantId]);

      // Add penalty to ledger if exists
      if (c && c.penalty) {
        await db.run('INSERT INTO penalty_ledger (covenant_id, penalty, date_incurred, is_paid) VALUES (?, ?, ?, 0)',
          [covenantId, c.penalty, new Date().toISOString()]);
      }
    }

    await dbService.save();
    await loadData();
  }, [loadData]);

  const toggleTask = useCallback((id: number) => {
    // Deprecated in favor of logHabit
    // This is kept for backward compatibility but does nothing
    console.warn('toggleTask is deprecated. Use logHabit instead.');
  }, []);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  return (
    <AppContext.Provider value={{
      covenants,
      addCovenant,
      updateCovenant,
      penalties,
      fulfillPenalty,
      habitLogs,
      logHabit,
      todayChecklist,
      toggleTask,
      settings,
      updateSettings,
      isNewCovenantOpen,
      setNewCovenantOpen,
      isLoading
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
