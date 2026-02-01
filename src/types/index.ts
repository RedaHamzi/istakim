// Istakim Types

export type HabitType = 'gain' | 'stop';
export type CovenantStatus = 'active' | 'completed' | 'broken';
export type LogStatus = 'kept' | 'broken';
export type PenaltyCategory = 'fasting' | 'charity' | 'prayer' | 'feeding' | 'custom';
export type ThemeType = 'madinah-white' | 'night-qiyam' | 'sandstone';
export type Language = 'ar' | 'en' | 'fr';

export interface Covenant {
  id: number;
  title: string;
  description?: string;
  habit_type: HabitType;
  created_at: string;
  deadline_date?: string;
  deadline_time?: string;
  status: CovenantStatus;
  streak_count: number;
  penalty?: string;
  constraints?: string;
  signature?: string;
}

export interface PenaltyDefinition {
  id: number;
  covenant_id: number;
  category: PenaltyCategory;
  targetValue: string;
  unit: string;
  description: string;
}

export interface PenaltyLedgerEntry {
  id: number;
  covenant_id: number;
  penalty: string;
  date_incurred: string;
  is_paid: number; // 0 or 1
  paid_date?: string;
  covenant_title?: string;
}

export interface HabitLog {
  id: number;
  covenant_id: number;
  check_date: string;
  check_time: string;
  status: 'done' | 'broken';
}

export interface DailyAyah {
  arabic: string;
  translation: string;
  reference: string;
}

export interface AppSettings {
  theme: ThemeType;
  language: Language;
  showIslamicDate: boolean;
  biometricLock: boolean;
}
