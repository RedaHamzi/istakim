import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DailyAyahCard } from '@/components/home/DailyAyahCard';
import { CovenantCarousel } from '@/components/home/CovenantCarousel';
import { DailyChecklist } from '@/components/home/DailyChecklist';
import { EncouragementZone } from '@/components/home/EncouragementZone';
import { CovenantDetailsModal } from '@/components/covenant/CovenantDetailsModal';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { getHijriDate } from '@/services/hijriService';
import ayahs from '@/data/ayahs.json';
import { format } from 'date-fns';
import { Covenant } from '@/store/store';
import { useStore } from '@/store/store';

const HomePage: React.FC = () => {
  const today = new Date();
  const isOnline = useOnlineStatus();
  const [hijriDate, setHijriDate] = useState<string | null>(null);
  const [randomAyah, setRandomAyah] = useState(ayahs[0]);

  // Modal State
  const [selectedCovenant, setSelectedCovenant] = useState<Covenant | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  useEffect(() => {
    // 1. Fetch Hijri Date if online
    if (isOnline) {
      getHijriDate().then((date) => {
        if (date) setHijriDate(date);
      });
    } else {
      setHijriDate(null);
    }

    // 2. Random Ayah
    const randomIndex = Math.floor(Math.random() * ayahs.length);
    setRandomAyah(ayahs[randomIndex]);
  }, [isOnline]);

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
          <div className="text-right">
            {isOnline && hijriDate && (
              <p className="text-sm font-arabic text-primary">{hijriDate}</p>
            )}
          </div>
        </motion.div>
      </header>

      {/* Daily Ayah - Passing the random ayah prop */}
      <DailyAyahCard ayah={randomAyah} />

      {/* Active Covenants Carousel */}
      {/* We need to pass the click handler to the carousel. 
          If CovenantCarousel doesn't support it yet, we'll need to update it next.
          For now, I'm passing it as a prop.
      */}
      <CovenantCarousel onCovenantClick={handleCovenantClick} />

      {/* Daily Checklist */}
      <DailyChecklist />

      {/* Encouragement Zone */}
      <EncouragementZone />

      {/* Details Modal */}
      <CovenantDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        covenant={selectedCovenant}
      />
    </div>
  );
};

export default HomePage;
