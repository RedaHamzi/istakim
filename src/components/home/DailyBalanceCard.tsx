import React from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '@/store/store';
import { Flame, CheckCircle, Scale } from 'lucide-react';
import { motion } from 'framer-motion';

export const DailyBalanceCard: React.FC = () => {
    const { t } = useTranslation();
    const covenants = useStore((state) => state.covenants);
    const todayLogs = useStore((state) => state.todayLogs);

    // Filter only active habits logic if needed. For now assuming all covenants count.
    // Or maybe only 'daily' habits? User said "Tasks remaining", implying habits to be done today.
    // Assuming all covenants are trackable daily for now, or filter by habit_type if needed.
    // Actually covenants have habit_type 'daily', 'weekly', 'stop', 'once'.
    // 'stop' habits might not be "completeable" in the same way, but usually imply checking in at end of day?
    // Let's assume all covenants contribute to the "tasks".

    const totalTasks = covenants.length;
    const completedTasks = covenants.filter(c => todayLogs[c.id] === 'completed').length;
    // If we want to count 'stop' habits as completed if not failed?
    // For now, let's stick to explicit 'completed' status in logs.

    const remaining = totalTasks - completedTasks;
    const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    // Total Streak calculation (sum of all streaks)
    const totalStreak = covenants.reduce((acc, curr) => acc + (curr.streakCount || 0), 0);

    let message = t('home.daily_balance.start');
    if (completedTasks > 0 && completedTasks < totalTasks) {
        message = t('home.daily_balance.progress', { count: remaining });
    } else if (completedTasks === totalTasks && totalTasks > 0) {
        message = t('home.daily_balance.complete');
    }

    return (
        <div className="px-4 py-2">
            <div className="bg-card rounded-2xl p-5 border border-border/50 shadow-sm relative overflow-hidden">
                {/* Background Decorative Elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-10 -mt-10 blur-2xl" />

                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-serif font-semibold text-lg text-foreground flex items-center gap-2">
                            <Scale className="w-5 h-5 text-primary" />
                            {t('home.daily_balance.title')}
                        </h3>
                    </div>

                    <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                        {message}
                    </p>

                    {/* Progress Bar (The Scale) */}
                    <div className="mb-6">
                        <div className="h-2 w-full bg-secondary/10 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className="h-full bg-gradient-to-r from-primary to-accent"
                            />
                        </div>
                    </div>

                    {/* Stats Row */}
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <div className="p-2 rounded-full bg-orange-100 text-orange-600">
                                <Flame className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground font-medium">{t('home.daily_balance.streak')}</p>
                                <p className="text-sm font-bold text-foreground">{totalStreak}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="p-2 rounded-full bg-green-100 text-green-600">
                                <CheckCircle className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground font-medium">{t('home.daily_balance.today')}</p>
                                <p className="text-sm font-bold text-foreground">{completedTasks}/{totalTasks}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
