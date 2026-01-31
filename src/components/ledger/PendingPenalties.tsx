import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, Clock, Hand } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { format } from 'date-fns';

export const PendingPenalties: React.FC = () => {
  const { penalties, fulfillPenalty } = useApp();
  const [holdingId, setHoldingId] = useState<number | null>(null);
  const [holdProgress, setHoldProgress] = useState(0);

  const unpaidPenalties = penalties.filter(p => !p.isPaid);

  const handleHoldStart = (id: number) => {
    setHoldingId(id);
    setHoldProgress(0);
    
    const interval = setInterval(() => {
      setHoldProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          fulfillPenalty(id);
          setHoldingId(null);
          return 0;
        }
        return prev + 5;
      });
    }, 100);

    // Store interval for cleanup
    (window as any).__holdInterval = interval;
  };

  const handleHoldEnd = () => {
    if ((window as any).__holdInterval) {
      clearInterval((window as any).__holdInterval);
    }
    setHoldingId(null);
    setHoldProgress(0);
  };

  const penaltyIcons: Record<string, string> = {
    fasting: '🌙',
    charity: '💝',
    prayer: '🤲',
    quran: '📖',
    custom: '✍️',
  };

  return (
    <div className="space-y-3">
      <AnimatePresence mode="popLayout">
        {unpaidPenalties.map((penalty, index) => (
          <motion.div
            key={penalty.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ delay: index * 0.05 }}
            className="bg-card rounded-arch p-4 shadow-md border border-destructive/20"
          >
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0 text-2xl">
                {penalty.definition ? penaltyIcons[penalty.definition.category] : '⚠️'}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground">
                  {penalty.covenant?.title || 'Unknown Covenant'}
                </p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {penalty.definition?.description || 'Penalty required'}
                </p>
                
                {penalty.brokenDate && (
                  <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>Broken on {format(new Date(penalty.brokenDate), 'MMM d, yyyy')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Fulfill Button with Long Press */}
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
      </AnimatePresence>

      {unpaidPenalties.length === 0 && (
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
