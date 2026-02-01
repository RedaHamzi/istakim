import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import { HabitLog } from '@/types';
import { useTranslation } from 'react-i18next';

interface HabitTreeTimelineProps {
  logs: HabitLog[];
  isLoading?: boolean;
}

export const HabitTreeTimeline: React.FC<HabitTreeTimelineProps> = ({ logs, isLoading }) => {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-4">
        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-sm">{t('garden.loading')}</span>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-4 text-center">
        {t('garden.no_logs')}
      </p>
    );
  }

  return (
    <div className="relative ms-4">
      {/* The Stem - Vertical emerald line with 10-15% opacity */}
      {/* RTL: Use start/end positioning for proper flipping */}
      <div
        className="absolute start-3 top-3 bottom-3 w-0.5 rounded-full"
        style={{ backgroundColor: 'hsl(var(--primary) / 0.12)' }}
      />

      <div className="space-y-0">
        {logs.map((log, index) => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: index * 0.05,
              duration: 0.3,
              ease: 'easeOut'
            }}
            className="relative flex items-center gap-4 py-3"
          >
            {/* Connector Branch - Horizontal line from stem to marker */}
            {/* RTL: Use start positioning */}
            <div
              className="absolute start-[12px] w-4 h-0.5 rounded-full"
              style={{ backgroundColor: 'hsl(var(--primary) / 0.12)' }}
            />

            {/* Status Marker with layered opacity */}
            <div className="relative z-10 flex-shrink-0">
              {log.status === 'done' ? (
                <div className="relative">
                  {/* Background circle at 15% opacity */}
                  <div
                    className="absolute inset-0 w-7 h-7 rounded-full"
                    style={{ backgroundColor: 'hsl(var(--success) / 0.15)' }}
                  />
                  {/* Icon at 100% opacity */}
                  <CheckCircle2
                    className="relative w-7 h-7 text-success"
                    strokeWidth={2}
                  />
                </div>
              ) : (
                <div className="relative">
                  {/* Background circle at 15% opacity */}
                  <div
                    className="absolute inset-0 w-7 h-7 rounded-full"
                    style={{ backgroundColor: 'hsl(var(--destructive) / 0.15)' }}
                  />
                  {/* Icon at 100% opacity */}
                  <XCircle
                    className="relative w-7 h-7 text-destructive"
                    strokeWidth={2}
                  />
                </div>
              )}
            </div>

            {/* Metadata - Date and Time */}
            <div className="flex-1 ms-2">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-foreground">
                  {log.check_date}
                </span>
                <span className="text-xs text-muted-foreground/60">
                  {log.check_time}
                </span>
              </div>
            </div>

            {/* Status Badge */}
            <div
              className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${log.status === 'done'
                  ? 'text-success bg-success/10'
                  : 'text-destructive bg-destructive/10'
                }`}
            >
              {log.status === 'done' ? t('status.kept') : t('status.broken')}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
