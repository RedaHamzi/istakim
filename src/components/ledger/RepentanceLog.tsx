import React from 'react';
import { motion } from 'framer-motion';
import { History, CheckCircle2, Calendar } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { format } from 'date-fns';

export const RepentanceLog: React.FC = () => {
  const { penalties } = useApp();
  
  const paidPenalties = penalties.filter(p => p.isPaid);

  const penaltyIcons: Record<string, string> = {
    fasting: '🌙',
    charity: '💝',
    prayer: '🤲',
    quran: '📖',
    custom: '✍️',
  };

  return (
    <div className="bg-card rounded-arch p-4 shadow-md border border-border/50">
      <div className="flex items-center gap-2 mb-4">
        <History className="w-5 h-5 text-muted-foreground" />
        <h3 className="text-lg font-serif font-semibold text-foreground">Repentance Log</h3>
      </div>

      {paidPenalties.length > 0 ? (
        <div className="space-y-2">
          {paidPenalties.map((penalty, index) => (
            <motion.div
              key={penalty.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-3 p-3 bg-success/5 rounded-lg"
            >
              <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center text-lg">
                {penalty.definition ? penaltyIcons[penalty.definition.category] : '✓'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {penalty.definition?.description || 'Penalty fulfilled'}
                </p>
                <p className="text-xs text-muted-foreground">
                  for: {penalty.covenant?.title || 'Unknown'}
                </p>
              </div>
              {penalty.paidDate && (
                <div className="text-right">
                  <CheckCircle2 className="w-4 h-4 text-success ml-auto mb-0.5" />
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(penalty.paidDate), 'MMM d')}
                  </span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-muted-foreground">
          <History className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No repentance history yet</p>
        </div>
      )}
    </div>
  );
};
