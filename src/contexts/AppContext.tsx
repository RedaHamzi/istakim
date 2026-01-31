import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Covenant, PenaltyLedgerEntry, AppSettings, Language, ThemeType, HabitLog } from '@/types';
import { mockCovenants, mockPenaltyLedger, mockPenaltyDefinitions, generateHabitLogs } from '@/data/mockData';

interface AppContextType {
  // Covenants
  covenants: Covenant[];
  addCovenant: (covenant: Omit<Covenant, 'id' | 'startDate' | 'status' | 'streakCount'>) => void;
  updateCovenant: (id: string, updates: Partial<Covenant>) => void;
  
  // Penalties
  penalties: PenaltyLedgerEntry[];
  fulfillPenalty: (id: number) => void;
  
  // Habit Logs
  habitLogs: Record<string, HabitLog[]>;
  logHabit: (covenantId: string, status: 'kept' | 'broken') => void;
  
  // Today's checklist
  todayChecklist: { id: string; completed: boolean }[];
  toggleTask: (id: string) => void;
  
  // Settings
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;
  
  // Modal state
  isNewCovenantOpen: boolean;
  setNewCovenantOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [covenants, setCovenants] = useState<Covenant[]>(mockCovenants);
  const [penalties, setPenalties] = useState<PenaltyLedgerEntry[]>(mockPenaltyLedger);
  const [habitLogs, setHabitLogs] = useState<Record<string, HabitLog[]>>(() => {
    const logs: Record<string, HabitLog[]> = {};
    mockCovenants.forEach(c => {
      logs[c.id] = generateHabitLogs(c.id);
    });
    return logs;
  });
  const [todayChecklist, setTodayChecklist] = useState(
    mockCovenants.filter(c => c.status === 'active').map(c => ({ id: c.id, completed: false }))
  );
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'madinah-white',
    language: 'en',
    showIslamicDate: true,
    biometricLock: false,
  });
  const [isNewCovenantOpen, setNewCovenantOpen] = useState(false);

  const addCovenant = useCallback((covenantData: Omit<Covenant, 'id' | 'startDate' | 'status' | 'streakCount'>) => {
    const newCovenant: Covenant = {
      ...covenantData,
      id: `covenant-${Date.now()}`,
      startDate: new Date(),
      status: 'active',
      streakCount: 0,
    };
    setCovenants(prev => [...prev, newCovenant]);
    setTodayChecklist(prev => [...prev, { id: newCovenant.id, completed: false }]);
    setHabitLogs(prev => ({ ...prev, [newCovenant.id]: [] }));
  }, []);

  const updateCovenant = useCallback((id: string, updates: Partial<Covenant>) => {
    setCovenants(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  }, []);

  const fulfillPenalty = useCallback((id: number) => {
    setPenalties(prev => prev.map(p => 
      p.id === id ? { ...p, isPaid: true, paidDate: new Date() } : p
    ));
  }, []);

  const logHabit = useCallback((covenantId: string, status: 'kept' | 'broken') => {
    const newLog: HabitLog = {
      id: Date.now(),
      covenantId,
      logDate: new Date(),
      logStatus: status,
    };
    setHabitLogs(prev => ({
      ...prev,
      [covenantId]: [...(prev[covenantId] || []), newLog],
    }));
    
    if (status === 'kept') {
      updateCovenant(covenantId, { 
        streakCount: (covenants.find(c => c.id === covenantId)?.streakCount || 0) + 1 
      });
    }
  }, [covenants, updateCovenant]);

  const toggleTask = useCallback((id: string) => {
    setTodayChecklist(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  }, []);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  // Enrich penalties with covenant and definition data
  const enrichedPenalties = penalties.map(p => ({
    ...p,
    covenant: covenants.find(c => c.id === p.covenantId),
    definition: mockPenaltyDefinitions.find(d => d.id === p.definitionId),
  }));

  return (
    <AppContext.Provider value={{
      covenants,
      addCovenant,
      updateCovenant,
      penalties: enrichedPenalties,
      fulfillPenalty,
      habitLogs,
      logHabit,
      todayChecklist,
      toggleTask,
      settings,
      updateSettings,
      isNewCovenantOpen,
      setNewCovenantOpen,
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
