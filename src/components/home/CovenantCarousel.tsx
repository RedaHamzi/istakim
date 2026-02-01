import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Flame, Shield, Clock, Plus, FileText } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { Covenant } from '@/types';
import { differenceInDays } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { ListModal } from '../shared/ListModal';

interface CovenantCarouselProps {
  onCovenantClick?: (covenant: Covenant) => void;
}

export const CovenantCarousel: React.FC<CovenantCarouselProps> = ({ onCovenantClick }) => {
  const { t } = useTranslation();
  const { covenants, setNewCovenantOpen, isLoading } = useApp();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isListOpen, setIsListOpen] = useState(false);

  // Filter active covenants that haven't expired
  const activeCovenants = covenants.filter(c => {
    if (!c.deadline_date) return true;
    const deadlineDate = new Date(c.deadline_date);
    if (c.deadline_time) {
      const [h, m] = c.deadline_time.split(':').map(Number);
      deadlineDate.setHours(h, m, 0, 0);
    } else {
      deadlineDate.setHours(23, 59, 59, 999);
    }
    return new Date() <= deadlineDate;
  });

  const calculateProgress = (startDate: string, deadline?: string): number => {
    if (!deadline) return 100;
    const start = new Date(startDate);
    const end = new Date(deadline);
    const totalDays = differenceInDays(end, start);
    const elapsed = differenceInDays(new Date(), start);
    if (totalDays <= 0) return 100;
    return Math.min(100, Math.max(0, (elapsed / totalDays) * 100));
  };

  const displayedCovenants = activeCovenants.slice(0, 4);

  const renderCovenantCard = (covenant: Covenant, index: number, isInModal: boolean = false) => {
    const progress = calculateProgress(covenant.created_at, covenant.deadline_date);
    const daysLeftVal = covenant.deadline_date ? differenceInDays(new Date(covenant.deadline_date), new Date()) : Infinity;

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
              <span className="text-sm font-semibold text-success">{covenant.streak_count || 0}</span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  // Empty State: Show when no covenants and not loading
  if (!isLoading && activeCovenants.length === 0) {
    return (
      <section className="mt-6 px-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-serif font-semibold text-foreground">Active Covenants</h2>
          <button
            onClick={() => setNewCovenantOpen(true)}
            className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            <Plus className="w-4 h-4" />
            {t('home.add_new')}
          </button>
        </div>
        <div className="bg-card rounded-arch p-8 shadow-md border border-border/50">
          <div className="text-center">
            <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
            <p className="text-muted-foreground font-medium mb-2">{t('home.no_covenants')}</p>
            <button
              onClick={() => setNewCovenantOpen(true)}
              className="mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-4 h-4 inline-block mr-2" />
              {t('covenant.create_button')}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between px-4 mb-3">
        <h2 className="text-lg font-serif font-semibold text-foreground">Active Covenants</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setNewCovenantOpen(true)}
            className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            <Plus className="w-4 h-4" />
            {t('home.add_new')}
          </button>
          {activeCovenants.length > 4 && (
            <button
              onClick={() => setIsListOpen(true)}
              className="flex items-center gap-1 text-sm text-primary hover:underline transition-colors"
            >
              See all <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide scroll-smooth snap-x snap-mandatory"
      >
        {/* Add New Card at the start */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setNewCovenantOpen(true)}
          className="min-w-[280px] h-full min-h-[160px] rounded-arch border-2 border-dashed border-muted-foreground/20 flex flex-col items-center justify-center gap-3 snap-center bg-card/50 hover:bg-card/80 transition-colors group"
        >
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Plus className="w-6 h-6 text-primary" />
          </div>
          <span className="font-medium text-muted-foreground group-hover:text-foreground transition-colors">
            {t('covenant.create_button')}
          </span>
        </motion.button>

        {displayedCovenants.map((covenant, index) => renderCovenantCard(covenant, index, false))}
      </div>

      <ListModal
        isOpen={isListOpen}
        onClose={() => setIsListOpen(false)}
        title="Active Covenants"
      >
        <div className="p-1">
          {activeCovenants.map((covenant, index) => renderCovenantCard(covenant, index, true))}
        </div>
      </ListModal>
    </section>
  );
};
