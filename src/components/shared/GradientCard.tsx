import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Shield, Clock } from 'lucide-react';
import { Covenant } from '@/types';
import { differenceInDays, format } from 'date-fns';
import { useTranslation } from 'react-i18next';

interface GradientCardProps {
    covenant: Covenant;
    className?: string;
    onClick?: () => void;
}

export const GradientCard: React.FC<GradientCardProps> = ({ covenant, className, onClick }) => {
    const { t } = useTranslation();

    const calculateProgress = (startDate: string, deadline?: string): number => {
        if (!deadline) return 100;
        const start = new Date(startDate);
        const end = new Date(deadline);
        const totalDays = differenceInDays(end, start);
        const elapsed = differenceInDays(new Date(), start);
        if (totalDays <= 0) return 100;
        return Math.min(100, Math.max(0, (elapsed / totalDays) * 100));
    };

    const progress = calculateProgress(covenant.created_at, covenant.deadline_date);
    const daysLeftVal = covenant.deadline_date ? differenceInDays(new Date(covenant.deadline_date), new Date()) : Infinity;

    const circumference = 2 * Math.PI * 40;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
        <motion.div
            className={`bg-card rounded-arch p-5 shadow-md border border-border/50 cursor-pointer hover:border-primary/50 transition-colors relative overflow-hidden ${className}`}
            onClick={onClick}
            whileHover={{ y: -5 }}
        >
            <div className="flex items-start justify-between mb-4 relative z-10">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        {covenant.habit_type === 'gain' ? (
                            <Shield className="w-4 h-4 text-success" />
                        ) : (
                            <Flame className="w-4 h-4 text-secondary" />
                        )}
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            {covenant.habit_type === 'gain' ? 'Building' : 'Breaking'}
                        </span>
                    </div>
                    <h3 className="font-serif font-semibold text-foreground line-clamp-2">
                        {covenant.title}
                    </h3>
                </div>

                {/* Circular Progress */}
                <div className="relative w-16 h-16 flex-shrink-0">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="hsl(var(--muted))"
                            strokeWidth="8"
                        />
                        <motion.circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="hsl(var(--success))"
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            initial={{ strokeDashoffset: circumference }}
                            animate={{ strokeDashoffset }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-bold text-foreground">{Math.round(progress)}%</span>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">
                            {daysLeftVal !== Infinity ? (daysLeftVal > 0 ? `${daysLeftVal} ${t('home.days_left')}` : 'Ends today') : 'No deadline'}
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-1.5 bg-success/10 px-2.5 py-1 rounded-full">
                    <Flame className="w-3.5 h-3.5 text-success" />
                    <span className="text-sm font-semibold text-success">{covenant.streak_count || 0}</span>
                </div>
            </div>

            {/* Decorative Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
        </motion.div>
    );
};
