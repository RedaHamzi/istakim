import { Covenant, PenaltyDefinition, PenaltyLedgerEntry, HabitLog, DailyAyah } from '@/types';
import { subDays, addDays } from 'date-fns';

// Daily Ayahs about steadfastness (Istiqama)
export const dailyAyahs: DailyAyah[] = [
  {
    arabic: 'فَاسْتَقِمْ كَمَا أُمِرْتَ وَمَن تَابَ مَعَكَ وَلَا تَطْغَوْا',
    translation: 'So remain on a right course as you have been commanded, and those who have turned back with you, and do not transgress.',
    reference: 'Surah Hud 11:112'
  },
  {
    arabic: 'إِنَّ الَّذِينَ قَالُوا رَبُّنَا اللَّهُ ثُمَّ اسْتَقَامُوا تَتَنَزَّلُ عَلَيْهِمُ الْمَلَائِكَةُ',
    translation: 'Indeed, those who say, "Our Lord is Allah" and then remain steadfast - the angels will descend upon them.',
    reference: 'Surah Fussilat 41:30'
  },
  {
    arabic: 'وَاصْبِرْ فَإِنَّ اللَّهَ لَا يُضِيعُ أَجْرَ الْمُحْسِنِينَ',
    translation: 'And be patient, for indeed, Allah does not allow to be lost the reward of those who do good.',
    reference: 'Surah Hud 11:115'
  },
  {
    arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اصْبِرُوا وَصَابِرُوا وَرَابِطُوا',
    translation: 'O you who believe! Persevere in patience and constancy; vie in such perseverance; strengthen each other.',
    reference: 'Surah Al-Imran 3:200'
  },
];

// Mock Covenants
export const mockCovenants: Covenant[] = [
  {
    id: '1',
    title: 'Pray Fajr on Time',
    description: 'Wake up before Fajr and pray at the masjid or on time at home',
    habitType: 'good',
    startDate: subDays(new Date(), 15),
    deadline: addDays(new Date(), 25),
    status: 'active',
    streakCount: 12
  },
  {
    id: '2',
    title: 'Quit Social Media',
    description: 'No scrolling through social media except for necessary communication',
    habitType: 'bad',
    startDate: subDays(new Date(), 7),
    deadline: addDays(new Date(), 33),
    status: 'active',
    streakCount: 5
  },
  {
    id: '3',
    title: 'Read 1 Page of Quran Daily',
    description: 'Maintain consistent Quran reading every day after Fajr',
    habitType: 'good',
    startDate: subDays(new Date(), 30),
    deadline: addDays(new Date(), 10),
    status: 'active',
    streakCount: 28
  },
  {
    id: '4',
    title: 'No Backbiting',
    description: 'Guard my tongue from speaking ill of others',
    habitType: 'bad',
    startDate: subDays(new Date(), 20),
    deadline: addDays(new Date(), 20),
    status: 'active',
    streakCount: 18
  },
];

// Mock Penalty Definitions
export const mockPenaltyDefinitions: PenaltyDefinition[] = [
  {
    id: 'pd1',
    covenantId: '1',
    category: 'fasting',
    targetValue: '1',
    unit: 'day',
    description: 'Fast 1 day'
  },
  {
    id: 'pd2',
    covenantId: '2',
    category: 'charity',
    targetValue: '10',
    unit: 'USD',
    description: 'Give $10 to charity'
  },
  {
    id: 'pd3',
    covenantId: '3',
    category: 'prayer',
    targetValue: '2',
    unit: 'rakat',
    description: 'Pray 2 rakat Sunnah'
  },
  {
    id: 'pd4',
    covenantId: '4',
    category: 'quran',
    targetValue: '1',
    unit: 'juz',
    description: 'Recite 1 Juz of Quran'
  },
];

// Mock Penalty Ledger (unpaid penalties)
export const mockPenaltyLedger: PenaltyLedgerEntry[] = [
  {
    id: 1,
    covenantId: '2',
    definitionId: 'pd2',
    isPaid: false,
    brokenDate: subDays(new Date(), 3),
    paidDate: null,
  },
  {
    id: 2,
    covenantId: '1',
    definitionId: 'pd1',
    isPaid: false,
    brokenDate: subDays(new Date(), 5),
    paidDate: null,
  },
  {
    id: 3,
    covenantId: '4',
    definitionId: 'pd4',
    isPaid: true,
    brokenDate: subDays(new Date(), 10),
    paidDate: subDays(new Date(), 8),
  },
];

// Generate 30 days of habit logs for streak matrix
export const generateHabitLogs = (covenantId: string): HabitLog[] => {
  const logs: HabitLog[] = [];
  for (let i = 29; i >= 0; i--) {
    // Random but weighted towards 'kept' (80% success rate)
    const status: 'kept' | 'broken' = Math.random() > 0.2 ? 'kept' : 'broken';
    logs.push({
      id: 30 - i,
      covenantId,
      logDate: subDays(new Date(), i),
      logStatus: status,
    });
  }
  return logs;
};

// Today's tasks derived from active covenants
export const getTodaysTasks = () => {
  return mockCovenants.filter(c => c.status === 'active').map(c => ({
    id: c.id,
    title: c.title,
    type: c.habitType,
    completed: false,
  }));
};

// Encouragement messages based on streak
export const getEncouragementMessage = (totalStreak: number): string => {
  if (totalStreak >= 30) return "Ma sha Allah! You are a model of steadfastness. Keep inspiring others.";
  if (totalStreak >= 20) return "Excellent discipline! Allah sees your efforts. Stay firm.";
  if (totalStreak >= 10) return "You have kept your word for many days. The path of Istiqama suits you.";
  if (totalStreak >= 5) return "A good start! Consistency is the key to lasting change.";
  return "Every journey begins with a single step. Begin today with sincerity.";
};
