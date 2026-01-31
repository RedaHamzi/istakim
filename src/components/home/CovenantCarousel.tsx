import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Flame, Shield, Clock } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { differenceInDays, format } from 'date-fns';

export const CovenantCarousel: React.FC = () => {
  const { covenants } = useApp();
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeCovenants = covenants.filter(c => c.status === 'active');

  const calculateProgress = (startDate: Date, deadline: Date): number => {
    const totalDays = differenceInDays(deadline, startDate);
    const elapsed = differenceInDays(new Date(), startDate);
    return Math.min(100, Math.max(0, (elapsed / totalDays) * 100));
  };

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between px-4 mb-3">
        <h2 className="text-lg font-serif font-semibold text-foreground">Active Covenants</h2>
        <button className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors">
          See all <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div 
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide scroll-smooth snap-x snap-mandatory"
      >
        {activeCovenants.map((covenant, index) => {
          const progress = calculateProgress(covenant.startDate, covenant.deadline);
          const daysLeft = differenceInDays(covenant.deadline, new Date());
          const circumference = 2 * Math.PI * 40;
          const strokeDashoffset = circumference - (progress / 100) * circumference;

          return (
            <motion.div
              key={covenant.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex-shrink-0 w-72 snap-center"
            >
              <div className="bg-card rounded-arch p-5 shadow-md border border-border/50 h-full">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {covenant.habitType === 'good' ? (
                        <Shield className="w-4 h-4 text-success" />
                      ) : (
                        <Flame className="w-4 h-4 text-secondary" />
                      )}
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        {covenant.habitType === 'good' ? 'Building' : 'Breaking'}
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
                        {daysLeft > 0 ? `${daysLeft} days left` : 'Ends today'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 bg-success/10 px-2.5 py-1 rounded-full">
                    <Flame className="w-3.5 h-3.5 text-success" />
                    <span className="text-sm font-semibold text-success">{covenant.streakCount}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
