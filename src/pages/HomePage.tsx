import React from 'react';
import { motion } from 'framer-motion';
import { DailyAyahCard } from '@/components/home/DailyAyahCard';
import { CovenantCarousel } from '@/components/home/CovenantCarousel';
import { DailyChecklist } from '@/components/home/DailyChecklist';
import { EncouragementZone } from '@/components/home/EncouragementZone';
import { format } from 'date-fns';

const HomePage: React.FC = () => {
  const today = new Date();
  const islamicDate = "٢٣ جُمَادَى الثَّانِيَة ١٤٤٦"; // Mock Islamic date

  return (
    <div className="min-h-screen safe-bottom">
      {/* Header */}
      <header className="px-4 pt-6 pb-2">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">Istakim</h1>
            <p className="text-sm text-muted-foreground">
              {format(today, 'EEEE, MMMM d')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-arabic text-primary">{islamicDate}</p>
          </div>
        </motion.div>
      </header>

      {/* Daily Ayah */}
      <DailyAyahCard />

      {/* Active Covenants Carousel */}
      <CovenantCarousel />

      {/* Daily Checklist */}
      <DailyChecklist />

      {/* Encouragement Zone */}
      <EncouragementZone />
    </div>
  );
};

export default HomePage;
