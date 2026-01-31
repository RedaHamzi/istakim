import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Circle, ArrowUp, ArrowDown, ChevronRight } from 'lucide-react';
import { useStore } from '@/store/store';
import { useTranslation } from 'react-i18next';
import { ListModal } from '../shared/ListModal';

export const DailyChecklist: React.FC = () => {
  const { t } = useTranslation();
  const { covenants, todayLogs, refreshTodayLogs, logHabit } = useStore();
  const [isListOpen, setIsListOpen] = useState(false);

  useEffect(() => {
    refreshTodayLogs();
  }, [refreshTodayLogs]);

  const tasksWithDetails = covenants.map(covenant => {
    const status = todayLogs[covenant.id];
    const isCompleted = status === 'completed';
    return { ...covenant, completed: isCompleted };
  });

  const completedCount = tasksWithDetails.filter(t => t.completed).length;
  const displayedTasks = tasksWithDetails.slice(0, 4);

  const handleToggle = async (covenantId: number, currentStatus: boolean) => {
    if (!currentStatus) {
      await logHabit(covenantId, 'completed');
    } else {
      console.log('Already completed');
    }
  };

  const renderTaskItem = (task: typeof tasksWithDetails[0], index: number) => (
    <motion.div
      key={task.id}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.05 }}
      className={`flex items-center gap-3 p-3 rounded-lg transition-colors cursor-pointer ${task.completed ? 'bg-success/5' : 'hover:bg-muted/50'
        } ${index !== tasksWithDetails.length - 1 ? 'mb-2' : ''}`}
      onClick={() => handleToggle(task.id, task.completed)}
    >
      <motion.div
        initial={false}
        animate={{
          scale: task.completed ? [1, 1.2, 1] : 1,
          backgroundColor: task.completed ? 'hsl(var(--success))' : 'transparent'
        }}
        transition={{ duration: 0.3 }}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${task.completed
          ? 'border-success'
          : 'border-muted-foreground/40'
          }`}
      >
        {task.completed && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            <Check className="w-3.5 h-3.5 text-success-foreground" strokeWidth={3} />
          </motion.div>
        )}
      </motion.div>

      <div className="flex-1 min-w-0">
        <p className={`font-medium transition-all ${task.completed
          ? 'text-muted-foreground line-through'
          : 'text-foreground'
          }`}>
          {task.title}
        </p>
      </div>

      <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${task.habit_type === 'daily'
        ? 'bg-success/10 text-success'
        : 'bg-secondary/10 text-secondary'
        }`}>
        {task.habit_type === 'daily' ? (
          <ArrowUp className="w-3 h-3" />
        ) : (
          <ArrowDown className="w-3 h-3" />
        )}
        {task.habit_type === 'daily' ? 'Build' : 'Break'}
      </div>
    </motion.div>
  );

  return (
    <section className="mt-6 px-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-serif font-semibold text-foreground">{t('home.today_checklist')}</h2>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground">
            {completedCount}/{tasksWithDetails.length} done
          </span>
          {tasksWithDetails.length > 4 && (
            <button
              onClick={() => setIsListOpen(true)}
              className="flex items-center gap-1 text-sm text-primary hover:underline transition-colors"
            >
              See all <ChevronRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="bg-card rounded-arch p-4 shadow-md border border-border/50">
        <AnimatePresence mode="popLayout">
          {displayedTasks.map((task, index) => renderTaskItem(task, index))}
        </AnimatePresence>

        {tasksWithDetails.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Circle className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">{t('home.no_habits')}</p>
            <p className="text-sm">Tap the + button to make a new promise</p>
          </div>
        )}
      </div>

      <ListModal
        isOpen={isListOpen}
        onClose={() => setIsListOpen(false)}
        title={t('home.today_checklist')}
      >
        <div className="space-y-1">
          {tasksWithDetails.map((task, index) => renderTaskItem(task, index))}
        </div>
      </ListModal>
    </section>
  );
};
