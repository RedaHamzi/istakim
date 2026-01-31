import React from 'react';
import { motion } from 'framer-motion';
import { Trees, TrendingUp } from 'lucide-react';
import { DigitalGarden } from '@/components/garden/DigitalGarden';
import { StreakMatrix } from '@/components/garden/StreakMatrix';
import { CompletedHonors } from '@/components/garden/CompletedHonors';
import { useApp } from '@/contexts/AppContext';

const GardenPage: React.FC = () => {
  const { covenants, habitLogs } = useApp();

  // Calculate overall stats
  const totalLogs = Object.values(habitLogs).flat();
  const keptCount = totalLogs.filter(l => l.logStatus === 'kept').length;
  const totalCount = totalLogs.length;
  const successRate = totalCount > 0 ? Math.round((keptCount / totalCount) * 100) : 0;

  return (
    <div className="min-h-screen safe-bottom">
      {/* Header */}
      <header className="px-4 pt-6 pb-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
            <Trees className="w-6 h-6 text-success" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">Your Garden</h1>
            <p className="text-sm text-muted-foreground">Watch your progress grow</p>
          </div>
        </motion.div>

        {/* Stats Summary */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3 mt-4"
        >
          <div className="bg-card rounded-lg p-3 text-center shadow-sm border border-border/50">
            <p className="text-2xl font-bold text-primary">{covenants.length}</p>
            <p className="text-xs text-muted-foreground">Covenants</p>
          </div>
          <div className="bg-card rounded-lg p-3 text-center shadow-sm border border-border/50">
            <p className="text-2xl font-bold text-success">{keptCount}</p>
            <p className="text-xs text-muted-foreground">Days Kept</p>
          </div>
          <div className="bg-card rounded-lg p-3 text-center shadow-sm border border-border/50">
            <p className="text-2xl font-bold text-secondary">{successRate}%</p>
            <p className="text-xs text-muted-foreground">Success</p>
          </div>
        </motion.div>
      </header>

      {/* Content */}
      <div className="px-4 space-y-4 pb-6">
        {/* Digital Garden */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <DigitalGarden />
        </motion.div>

        {/* Streak Matrix */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <StreakMatrix />
        </motion.div>

        {/* Completed Honors */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <CompletedHonors />
        </motion.div>
      </div>
    </div>
  );
};

export default GardenPage;
