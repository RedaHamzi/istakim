import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/contexts/AppContext';
import { format, subDays, isSameDay } from 'date-fns';

interface StreakMatrixProps {
  covenantId?: string;
}

export const StreakMatrix: React.FC<StreakMatrixProps> = ({ covenantId }) => {
  const { habitLogs, covenants } = useApp();

  // Generate last 30 days
  const days = Array.from({ length: 30 }, (_, i) => subDays(new Date(), 29 - i));
  
  // Get combined logs for all covenants or specific one
  const relevantLogs = covenantId 
    ? habitLogs[covenantId] || []
    : Object.values(habitLogs).flat();

  const getStatusForDay = (day: Date): 'empty' | 'kept' | 'broken' => {
    const logsForDay = relevantLogs.filter(log => isSameDay(new Date(log.logDate), day));
    if (logsForDay.length === 0) return 'empty';
    const hasKept = logsForDay.some(log => log.logStatus === 'kept');
    const hasBroken = logsForDay.some(log => log.logStatus === 'broken');
    if (hasBroken) return 'broken';
    if (hasKept) return 'kept';
    return 'empty';
  };

  // Group days by week
  const weeks: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const statusColors = {
    empty: 'bg-muted',
    kept: 'bg-success',
    broken: 'bg-destructive',
  };

  return (
    <div className="bg-card rounded-arch p-4 shadow-md border border-border/50">
      <h3 className="text-sm font-medium text-muted-foreground mb-3">Last 30 Days</h3>
      
      <div className="flex gap-1">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="flex flex-col gap-1">
            {week.map((day, dayIndex) => {
              const status = getStatusForDay(day);
              const isToday = isSameDay(day, new Date());
              
              return (
                <motion.div
                  key={day.toISOString()}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: (weekIndex * 7 + dayIndex) * 0.01 }}
                  title={`${format(day, 'MMM d')} - ${status}`}
                  className={`w-4 h-4 rounded-sm ${statusColors[status]} ${
                    isToday ? 'ring-2 ring-secondary ring-offset-1 ring-offset-card' : ''
                  }`}
                />
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-muted" />
          <span>No data</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-success" />
          <span>Kept</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-destructive" />
          <span>Broken</span>
        </div>
      </div>
    </div>
  );
};
