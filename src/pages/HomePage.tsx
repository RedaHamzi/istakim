import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DailyAyahCard } from '@/components/home/DailyAyahCard';
import { CovenantCarousel } from '@/components/home/CovenantCarousel';
import { DailyChecklist } from '@/components/home/DailyChecklist';
import { DailyBalanceCard } from '@/components/home/DailyBalanceCard';
import { CovenantDetailsModal } from '@/components/covenant/CovenantDetailsModal';
import ayahs from '@/data/ayahs.json';
import { format } from 'date-fns';
import { Covenant } from '@/types';

const HomePage: React.FC = () => {
  const today = new Date();
  const [randomAyah, setRandomAyah] = useState(ayahs[0]);

  // Modal State
  const [selectedCovenant, setSelectedCovenant] = useState<Covenant | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  useEffect(() => {
    // Random Ayah on mount
    const randomIndex = Math.floor(Math.random() * ayahs.length);
    setRandomAyah(ayahs[randomIndex]);
  }, []);

  const handleCovenantClick = (covenant: Covenant) => {
    setSelectedCovenant(covenant);
    setIsDetailsOpen(true);
  };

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
        </motion.div>
      </header>

      {/* Daily Ayah - Passing the random ayah prop */}
      <DailyAyahCard ayah={randomAyah} />

      {/* Active Covenants Carousel */}
      <CovenantCarousel onCovenantClick={handleCovenantClick} />

      {/* Daily Checklist */}
      <DailyChecklist />

      {/* Daily Balance Card */}
      <DailyBalanceCard />

      {/* Details Modal */}
      <AnimatePresence>
        {isDetailsOpen && (
          <CovenantDetailsModal
            isOpen={isDetailsOpen}
            onClose={() => setIsDetailsOpen(false)}
            covenant={selectedCovenant}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default HomePage;
