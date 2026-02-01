import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, CheckCircle2, Calendar } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { format } from 'date-fns';

export const CompletedHonors: React.FC = () => {
  const { covenants } = useApp();

  // For demo, show covenants as "completed" honors
  const completedCovenants = covenants.filter(c => c.streak_count >= 25);

  return (
    <div className="bg-card rounded-arch p-4 shadow-md border border-border/50">
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-5 h-5 text-secondary" />
        <h3 className="text-lg font-serif font-semibold text-foreground">Completed Honors</h3>
      </div>

      {completedCovenants.length > 0 ? (
        <div className="space-y-3">
          {completedCovenants.map((covenant, index) => (
            <motion.div
              key={covenant.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-3 p-3 bg-success/5 rounded-lg border border-success/20"
            >
              <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">{covenant.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Calendar className="w-3 h-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    Started {format(new Date(covenant.created_at), 'MMM d, yyyy')}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-success">{covenant.streak_count}</span>
                <p className="text-xs text-muted-foreground">days</p>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No completed covenants yet</p>
          <p className="text-sm">Keep going to earn your honors!</p>
        </div>
      )}
    </div>
  );
};
