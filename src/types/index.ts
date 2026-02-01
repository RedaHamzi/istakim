// Istakim Types

export type HabitType = 'good' | 'bad';
export type CovenantStatus = 'active' | 'completed' | 'broken';
export type LogStatus = 'kept' | 'broken';
export type PenaltyCategory = 'fasting' | 'charity' | 'prayer' | 'feeding' | 'custom';
export type ThemeType = 'madinah-white' | 'night-qiyam' | 'sandstone';
export type Language = 'ar' | 'en' | 'fr';

export interface Covenant {
  id: string;
  title: string;
  description?: string;
  habitType: HabitType;
  startDate: Date;
  deadline: Date;
  status: CovenantStatus;
  streakCount: number;
}

export interface PenaltyDefinition {
  id: string;
  covenantId: string;
  category: PenaltyCategory;
  targetValue: string;
  unit: string;
  description: string;
}

export interface PenaltyLedgerEntry {
  id: number;
  covenantId: string;
  definitionId: string;
  isPaid: boolean;
  brokenDate: Date | null;
  paidDate: Date | null;
  covenant?: Covenant;
  definition?: PenaltyDefinition;
}

export interface HabitLog {
  id: number;
  covenantId: string;
  logDate: Date;
  logStatus: LogStatus;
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
