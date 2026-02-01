import React, { useState, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Clock, Hand, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { format } from 'date-fns';

const ITEMS_PER_PAGE = 4;
const HOLD_DURATION_MS = 1000; // Exact hold time required
const PROGRESS_INTERVAL_MS = 16; // ~60fps updates

export const PendingPenalties: React.FC = () => {
  const { penalties, fulfillPenalty } = useApp();
  const [holdingId, setHoldingId] = useState<number | null>(null);
  const [holdProgress, setHoldProgress] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right');

  // Use refs to track hold timing precisely
  const holdStartTimeRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasCompletedRef = useRef(false);

  // Sort by date_incurred (newest first) and filter unpaid
  const sortedPenalties = useMemo(() => {
    return [...penalties]
      .filter(p => !p.is_paid)
      .sort((a, b) => {
        const dateA = a.date_incurred ? new Date(a.date_incurred).getTime() : 0;
        const dateB = b.date_incurred ? new Date(b.date_incurred).getTime() : 0;
        return dateB - dateA;
      });
  }, [penalties]);

  const totalPages = Math.ceil(sortedPenalties.length / ITEMS_PER_PAGE);
  const showPagination = sortedPenalties.length > ITEMS_PER_PAGE;

  const paginatedPenalties = useMemo(() => {
    const start = currentPage * ITEMS_PER_PAGE;
    return sortedPenalties.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedPenalties, currentPage]);

  const handlePrevious = () => {
    if (currentPage > 0) {
      setSlideDirection('left');
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setSlideDirection('right');
      setCurrentPage(prev => prev + 1);
    }
  };

  const handleHoldStart = useCallback((id: number) => {
    // Clear any existing interval
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
    }

    setHoldingId(id);
    setHoldProgress(0);
    holdStartTimeRef.current = Date.now();
    hasCompletedRef.current = false;

    // Use requestAnimationFrame-like interval for smooth visual updates
    holdIntervalRef.current = setInterval(() => {
      if (holdStartTimeRef.current === null || hasCompletedRef.current) return;

      const elapsed = Date.now() - holdStartTimeRef.current;
      const progress = Math.min((elapsed / HOLD_DURATION_MS) * 100, 100);

      setHoldProgress(progress);

      // Only trigger when we've held for EXACTLY the full duration
      if (elapsed >= HOLD_DURATION_MS && !hasCompletedRef.current) {
        hasCompletedRef.current = true;
        if (holdIntervalRef.current) {
          clearInterval(holdIntervalRef.current);
        }
        // Small delay to show 100% completion before action
        setTimeout(() => {
          fulfillPenalty(id);
          setHoldingId(null);
          setHoldProgress(0);
        }, 100);
      }
    }, PROGRESS_INTERVAL_MS);
  }, [fulfillPenalty]);

  const handleHoldEnd = useCallback(() => {
    // Only reset if we haven't completed
    if (!hasCompletedRef.current) {
      if (holdIntervalRef.current) {
        clearInterval(holdIntervalRef.current);
        holdIntervalRef.current = null;
      }
      holdStartTimeRef.current = null;
      setHoldingId(null);
      setHoldProgress(0);
    }
  }, []);

  const getIcon = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes('fasting') || lower.includes('sawm')) return '🌙';
    if (lower.includes('charity') || lower.includes('sadaqah') || lower.includes('money')) return '💝';
    if (lower.includes('feed') || lower.includes('food')) return '🤲';
    return '⚠️';
  };

  const slideVariants = {
    enter: (direction: 'left' | 'right') => ({
      x: direction === 'right' ? 50 : -50,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: 'left' | 'right') => ({
      x: direction === 'right' ? -50 : 50,
      opacity: 0,
    }),
  };

  return (
    <div className="space-y-3">
      <AnimatePresence mode="wait" custom={slideDirection}>
        <motion.div
          key={currentPage}
          custom={slideDirection}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          className="space-y-3"
        >
          {paginatedPenalties.map((penalty, index) => (
            <motion.div
              key={penalty.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card rounded-arch p-4 shadow-md border border-destructive/20"
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0 text-2xl">
                  {getIcon(penalty.penalty)}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground">
                    {penalty.covenant_title || 'Unknown Covenant'}
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {penalty.penalty || 'Penalty required'}
                  </p>

                  {penalty.date_incurred && (
                    <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>Broken on {format(new Date(penalty.date_incurred), 'MMM d, yyyy')}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <motion.button
                  onMouseDown={() => handleHoldStart(penalty.id)}
                  onMouseUp={handleHoldEnd}
                  onMouseLeave={handleHoldEnd}
                  onTouchStart={() => handleHoldStart(penalty.id)}
                  onTouchEnd={handleHoldEnd}
                  className="relative w-full py-3 rounded-lg bg-muted overflow-hidden flex items-center justify-center gap-2 text-muted-foreground font-medium"
                >
                  {holdingId === penalty.id && (
                    <motion.div
                      className="absolute inset-0 bg-success"
                      initial={{ width: 0 }}
                      animate={{ width: `${holdProgress}%` }}
                    />
                  )}
                  <Hand className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">
                    {holdingId === penalty.id ? 'Keep holding...' : 'Hold to confirm fulfilled'}
                  </span>
                </motion.button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Pagination Controls */}
      {showPagination && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center gap-4 pt-4"
        >
          <button
            onClick={handlePrevious}
            disabled={currentPage === 0}
            className="p-2 rounded-full bg-muted/50 text-foreground disabled:opacity-30 disabled:cursor-not-allowed hover:bg-muted transition-colors"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Indicator Dots */}
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setSlideDirection(index > currentPage ? 'right' : 'left');
                  setCurrentPage(index);
                }}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-200 ${index === currentPage
                  ? 'bg-secondary scale-125'
                  : 'bg-primary/20 hover:bg-primary/40'
                  }`}
                aria-label={`Go to page ${index + 1}`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            disabled={currentPage === totalPages - 1}
            className="p-2 rounded-full bg-muted/50 text-foreground disabled:opacity-30 disabled:cursor-not-allowed hover:bg-muted transition-colors"
            aria-label="Next page"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </motion.div>
      )}

      {sortedPenalties.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 bg-card rounded-arch border border-border/50"
        >
          <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-success/40" />
          <p className="font-serif text-lg font-medium text-foreground">All Clear</p>
          <p className="text-sm text-muted-foreground mt-1">
            You have no pending penalties. Keep up the good work!
          </p>
        </motion.div>
      )}
    </div>
  );
};
