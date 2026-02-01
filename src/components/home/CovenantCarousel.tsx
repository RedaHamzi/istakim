import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Flame, Shield, Clock } from 'lucide-react';
import { useStore, Covenant } from '@/store/store';
import { differenceInDays } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { ListModal } from '../shared/ListModal';

interface CovenantCarouselProps {
  onCovenantClick?: (covenant: Covenant) => void;
}

export const CovenantCarousel: React.FC<CovenantCarouselProps> = ({ onCovenantClick }) => {
  const { t } = useTranslation();
  const { covenants, refreshCovenants } = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isListOpen, setIsListOpen] = useState(false);

  useEffect(() => {
    refreshCovenants();
  }, [refreshCovenants]);

  const calculateProgress = (startDate: string, deadline?: string): number => {
    if (!deadline) return 100;
    const start = new Date(startDate);
    const end = new Date(deadline);
    const totalDays = differenceInDays(end, start);
    const elapsed = differenceInDays(new Date(), start);
    if (totalDays <= 0) return 100;
    return Math.min(100, Math.max(0, (elapsed / totalDays) * 100));
  };

  const displayedCovenants = covenants.slice(0, 4);

  const renderCovenantCard = (covenant: Covenant, index: number, isInModal: boolean = false) => {
    const progress = calculateProgress(covenant.created_at, covenant.deadline);
    const daysLeftVal = covenant.deadline ? differenceInDays(new Date(covenant.deadline), new Date()) : Infinity;

    const circumference = 2 * Math.PI * 40;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
      <motion.div
        key={`${covenant.id}-${isInModal ? 'modal' : 'carousel'}`}
        initial={isInModal ? { opacity: 0, y: 10 } : { opacity: 0, x: 50 }}
        animate={isInModal ? { opacity: 1, y: 0 } : { opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 }}
        className={isInModal ? 'w-full mb-4' : 'flex-shrink-0 w-72 snap-center'}
        onClick={() => onCovenantClick?.(covenant)}
      >
        <div className="bg-card rounded-arch p-5 shadow-md border border-border/50 h-full cursor-pointer hover:border-primary/50 transition-colors">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                {covenant.habit_type === 'daily' ? (
                  <Shield className="w-4 h-4 text-success" />
                ) : (
                  <Flame className="w-4 h-4 text-secondary" />
                )}
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {covenant.habit_type === 'daily' ? 'Building' : 'Breaking'}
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
                  transition={{ duration: 1, ease: 'easeOut', delay: index * 0.1 + 0.3 }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-foreground">{Math.round(progress)}%</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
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
              <span className="text-sm font-semibold text-success">{covenant.streakCount || 0}</span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between px-4 mb-3">
        <h2 className="text-lg font-serif font-semibold text-foreground">Active Covenants</h2>
        {covenants.length > 4 && (
          <button
            onClick={() => setIsListOpen(true)}
            className="flex items-center gap-1 text-sm text-primary hover:underline transition-colors"
          >
            See all <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide scroll-smooth snap-x snap-mandatory"
      >
        {displayedCovenants.map((covenant, index) => renderCovenantCard(covenant, index, false))}
      </div>

      <ListModal
        isOpen={isListOpen}
        onClose={() => setIsListOpen(false)}
        title="Active Covenants"
      >
        <div className="p-1">
          {covenants.map((covenant, index) => renderCovenantCard(covenant, index, true))}
        </div>
      </ListModal>
    </section>
  );
};
