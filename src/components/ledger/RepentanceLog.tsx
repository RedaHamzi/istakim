import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { format } from 'date-fns';

const ITEMS_PER_PAGE = 4;

export const RepentanceLog: React.FC = () => {
  const { penalties } = useApp();
  const [currentPage, setCurrentPage] = useState(0);
  const [slideDirection, setSlideDirection] = useState(0);

  const paidPenalties = useMemo(() => {
    return penalties
      .filter(p => p.is_paid === 1)
      .sort((a, b) => {
        const dateA = a.paid_date ? new Date(a.paid_date).getTime() : 0;
        const dateB = b.paid_date ? new Date(b.paid_date).getTime() : 0;
        return dateB - dateA;
      });
  }, [penalties]);

  const totalPages = Math.ceil(paidPenalties.length / ITEMS_PER_PAGE);
  const showPagination = paidPenalties.length > ITEMS_PER_PAGE;

  const paginatedPenalties = useMemo(() => {
    const start = currentPage * ITEMS_PER_PAGE;
    return paidPenalties.slice(start, start + ITEMS_PER_PAGE);
  }, [paidPenalties, currentPage]);

  const goToPage = (page: number) => {
    if (page < 0 || page >= totalPages) return;
    setSlideDirection(page > currentPage ? 1 : -1);
    setCurrentPage(page);
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 50 : -50,
      opacity: 0
    })
  };

  return (
    <div className="bg-card rounded-arch p-4 shadow-md border border-border/50">
      <div className="flex items-center gap-2 mb-4">
        <History className="w-5 h-5 text-muted-foreground" />
        <h3 className="text-lg font-serif font-semibold text-foreground">Repentance Log</h3>
      </div>

      {paidPenalties.length > 0 ? (
        <>
          <AnimatePresence mode="wait" custom={slideDirection}>
            <motion.div
              key={currentPage}
              custom={slideDirection}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="space-y-3"
            >
              {paginatedPenalties.map((penalty, index) => (
                <motion.div
                  key={penalty.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 p-3 bg-success/5 rounded-lg border border-success/10"
                >
                  <div className="w-10 h-10 rounded-full bg-success/15 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-success" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {penalty.penalty || 'Penalty fulfilled'}
                    </p>
                    <p className="text-xs text-muted-foreground opacity-70">
                      {penalty.covenant_title ? `from: ${penalty.covenant_title}` : 'Covenant fulfilled'}
                    </p>
                  </div>

                  {penalty.paid_date && (
                    <div className="text-right flex-shrink-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-success/70 bg-success/5 px-2 py-0.5 rounded block mb-1">
                        Cleared
                      </span>
                      <span className="text-xs text-muted-foreground opacity-50 block">
                        {format(new Date(penalty.paid_date), 'dd/MM/yyyy')}
                      </span>
                    </div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Pagination Controls */}
          {showPagination && (
            <div className="flex items-center justify-center gap-3 mt-4 pt-3 border-t border-border/30">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 0}
                className="p-1.5 rounded-full transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-primary/10"
              >
                <ChevronLeft className="w-5 h-5 text-primary" />
              </button>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalPages }).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToPage(index)}
                    className={`w-2 h-2 rounded-full transition-all duration-200 ${
                      index === currentPage
                        ? 'bg-secondary scale-125'
                        : 'bg-primary/20 hover:bg-primary/40'
                    }`}
                  />
                ))}
              </div>

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages - 1}
                className="p-1.5 rounded-full transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-primary/10"
              >
                <ChevronRight className="w-5 h-5 text-primary" />
              </button>
            </div>
          )}
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-8 px-4"
        >
          <div className="w-16 h-16 bg-success/5 rounded-full flex items-center justify-center mx-auto mb-4">
            <History className="w-8 h-8 text-success/20" />
          </div>
          <p className="text-sm font-serif italic text-muted-foreground">
            "Your log is clear. May your path remain steadfast."
          </p>
        </motion.div>
      )}
    </div>
  );
};
