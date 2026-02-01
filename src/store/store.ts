import { create } from 'zustand';
import { DatabaseService } from '../services/databaseService';

export interface Covenant {
    id: number;
    title: string;
    habit_type: 'daily' | 'weekly' | 'stop' | 'once';
    deadline?: string;
    deadline_time?: string;
    constraints?: string; // JSON string of string[]
    kaffarah_type?: string;
    kaffarah_amount?: string;
    signature?: string;
    created_at: string;
    streakCount?: number;
}

export interface PenaltyDefinition {
    id: number;
    covenant_id: number;
    description: string;
    type: 'amount' | 'feeding' | 'fasting';
    amount: string;
}

export interface PenaltyLedgerEntry {
    id: number;
    covenant_id: number;
    penalty_def_id: number;
    date_incurred: string;
    is_paid: number;
    paid_date?: string;
    description?: string;
    covenant_title?: string;
    amount?: string;
    type?: string;
}

export interface AppState {
    covenants: Covenant[];
    todayLogs: Record<number, string>;
    penalties: PenaltyLedgerEntry[];
    isLoading: boolean;
    error: string | null;
    refreshCovenants: () => Promise<void>;
    refreshTodayLogs: () => Promise<void>;
    refreshPenalties: () => Promise<void>;
    logHabit: (covenantId: number, status: 'completed' | 'skipped' | 'failed') => Promise<void>;
    fulfillPenalty: (id: number) => Promise<void>;
    addCovenant: (covenant: Omit<Covenant, 'id' | 'created_at'>, penalty: Omit<PenaltyDefinition, 'id' | 'covenant_id'>) => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
    covenants: [],
    todayLogs: {},
    penalties: [],
    isLoading: false,
    error: null,

    refreshCovenants: async () => {
        set({ isLoading: true });
        try {
            const db = DatabaseService.getInstance().getDB();
            if (!db) throw new Error('Database not initialized');

            const result = await db.query('SELECT * FROM covenants ORDER BY created_at DESC');
            const covenants = (result.values as Covenant[]) || [];

            set({ covenants, isLoading: false });

            await get().refreshTodayLogs();
            await get().refreshPenalties();
        } catch (err: any) {
            console.error('Failed to fetch covenants', err);
            set({ error: err.message, isLoading: false });
        }
    },

    refreshTodayLogs: async () => {
        try {
            const db = DatabaseService.getInstance().getDB();
            if (!db) return;

            const today = new Date().toISOString().split('T')[0];
            const result = await db.query(`SELECT covenant_id, status FROM habit_logs WHERE date(completion_date) = date(?)`, [today]);

            const logs: Record<number, string> = {};
            if (result.values) {
                result.values.forEach((log: any) => {
                    logs[log.covenant_id] = log.status;
                });
            }
            set({ todayLogs: logs });
        } catch (err) {
            console.error('Failed to fetch today logs', err);
        }
    },

    refreshPenalties: async () => {
        try {
            const db = DatabaseService.getInstance().getDB();
            if (!db) return;

            const query = `
        SELECT pl.id, pl.covenant_id, pl.penalty_def_id, pl.date_incurred, pl.is_paid, pl.paid_date,
               pd.description, pd.type, pd.amount, 
               c.title as covenant_title 
        FROM penalty_ledger pl
        JOIN penalty_definitions pd ON pl.penalty_def_id = pd.id
        JOIN covenants c ON pl.covenant_id = c.id
        WHERE pl.is_paid = 0
        ORDER BY pl.date_incurred DESC
      `;
            const result = await db.query(query);
            set({ penalties: (result.values as PenaltyLedgerEntry[]) || [] });
        } catch (err) {
            console.error('Failed to fetch penalties', err);
        }
    },

    fulfillPenalty: async (id) => {
        try {
            const dbService = DatabaseService.getInstance();
            const db = dbService.getDB();
            if (!db) throw new Error('Database not initialized');

            const today = new Date().toISOString();
            const query = `UPDATE penalty_ledger SET is_paid = 1, paid_date = ? WHERE id = ?`;
            await db.run(query, [today, id]);

            await dbService.save(); // Persist changes
            await get().refreshPenalties();
        } catch (err: any) {
            console.error('Failed to fulfill penalty', err);
        }
    },

    logHabit: async (covenantId, status) => {
        try {
            const dbService = DatabaseService.getInstance();
            const db = dbService.getDB();
            if (!db) throw new Error('Database not initialized');

            const today = new Date().toISOString();
            const insert = `INSERT INTO habit_logs (covenant_id, completion_date, status) VALUES (?, ?, ?);`;
            await db.run(insert, [covenantId, today, status]);

            const logs = { ...get().todayLogs, [covenantId]: status };
            set({ todayLogs: logs });

            let penaltyAdded = false;

            if (status === 'failed') {
                const defRes = await db.query('SELECT * FROM penalty_definitions WHERE covenant_id = ?', [covenantId]);
                if (defRes.values && defRes.values.length > 0) {
                    const def = defRes.values[0];
                    const insertPenalty = `
              INSERT INTO penalty_ledger (covenant_id, penalty_def_id, date_incurred, is_paid)
              VALUES (?, ?, ?, 0);
            `;
                    await db.run(insertPenalty, [covenantId, def.id, today]);
                    penaltyAdded = true;
                }
            }

            await dbService.save(); // Persist logs and penalty
            if (penaltyAdded) await get().refreshPenalties();

        } catch (err: any) {
            console.error('Failed to log habit', err);
        }
    },

    addCovenant: async (covenantData, penaltyData) => {
        set({ isLoading: true });
        try {
            const dbService = DatabaseService.getInstance();
            const db = dbService.getDB();
            if (!db) throw new Error('Database not initialized');

            const insertCovenant = `
        INSERT INTO covenants (title, habit_type, deadline, deadline_time, constraints, kaffarah_type, kaffarah_amount, signature, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
      `;

            const res = await db.run(insertCovenant, [
                covenantData.title,
                covenantData.habit_type,
                covenantData.deadline || null,
                covenantData.deadline_time || null,
                covenantData.constraints || '[]',
                covenantData.kaffarah_type || null,
                covenantData.kaffarah_amount || null,
                covenantData.signature || 'Anonymous',
                new Date().toISOString()
            ]);

            const covenantId = res.changes?.lastId;

            if (!covenantId) throw new Error('Failed to create covenant');

            const insertPenalty = `
        INSERT INTO penalty_definitions (covenant_id, description, type, amount)
        VALUES (?, ?, ?, ?);
      `;

            await db.run(insertPenalty, [
                covenantId,
                penaltyData.description,
                penaltyData.type,
                penaltyData.amount
            ]);

            await dbService.save(); // Persist new covenant
            await get().refreshCovenants();
        } catch (err: any) {
            console.error('Failed to add covenant', err);
            set({ error: err.message, isLoading: false });
        }
    }
}));
