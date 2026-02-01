import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Star, Sparkles } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';

export const EncouragementZone: React.FC = () => {
  const { covenants, todayChecklist } = useApp();

  const totalStreak = covenants.reduce((sum, c) => sum + (c.streak_count || 0), 0);
  const completedToday = todayChecklist.filter(t => t.completed).length;
  const totalTasks = todayChecklist.length;

  const getEncouragementMessage = (streak: number) => {
    if (streak === 0) return "Every journey begins with a single step. Start your covenant today.";
    if (streak < 3) return "Great start! Persistence is the key to transformation.";
    if (streak < 7) return "You are building momentum. Keep your intentions pure.";
    if (streak < 14) return "Two weeks of steadfastness! MashaAllah, you are strong.";
    if (streak < 30) return "Persistence is becoming a habit. Stay the course.";
    return "You have forged a heart of steel. May your steadfastness be accepted.";
  };

  const message = getEncouragementMessage(totalStreak);

  const getIcon = () => {
    if (totalStreak >= 20) return Sparkles;
    if (totalStreak >= 10) return Star;
    return Heart;
  };

  const Icon = getIcon();

  return (
    <motion.section
      className="mt-6 px-4 pb-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-arch p-5 border border-secondary/20">
        <div className="flex items-start gap-4">
          <motion.div
            className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0"
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Icon className="w-6 h-6 text-secondary" />
          </motion.div>

          <div className="flex-1">
            <p className="font-serif text-foreground leading-relaxed">
              {message}
            </p>

            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-bold text-primary">{totalStreak}</span>
                <span className="text-sm text-muted-foreground">total streak</span>
              </div>

              {totalTasks > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="text-2xl font-bold text-success">{completedToday}</span>
                  <span className="text-sm text-muted-foreground">/ {totalTasks} today</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
