import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { History, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { format } from 'date-fns';

export const RepentanceLog: React.FC = () => {
  const { penalties } = useApp();

  const paidPenalties = useMemo(() => {
    return penalties
      .filter(p => p.is_paid === 1)
      .sort((a, b) => {
        const dateA = a.paid_date ? new Date(a.paid_date).getTime() : 0;
        const dateB = b.paid_date ? new Date(b.paid_date).getTime() : 0;
        return dateB - dateA;
      });
  }, [penalties]);

  return (
    <div className="bg-card rounded-arch p-4 shadow-md border border-border/50">
      <div className="flex items-center gap-2 mb-4">
        <History className="w-5 h-5 text-muted-foreground" />
        <h3 className="text-lg font-serif font-semibold text-foreground">Repentance Log</h3>
      </div>

      {paidPenalties.length > 0 ? (
        <div className="space-y-3">
          {paidPenalties.map((penalty, index) => (
            <motion.div
              key={penalty.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-3 p-3 bg-success/5 rounded-lg border border-success/10"
            >
              {/* Soft Marker Background (15-20% opacity) */}
              <div className="w-10 h-10 rounded-full bg-success/15 flex items-center justify-center flex-shrink-0">
                {/* 100% Opacity Icon */}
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
        </div>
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
