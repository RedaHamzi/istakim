import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';

export const FloatingActionButton: React.FC = () => {
  const { setNewCovenantOpen } = useApp();

  return (
    <div className="fab-container">
      <motion.button
        onClick={() => setNewCovenantOpen(true)}
        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-secondary to-gold-500 text-secondary-foreground shadow-glow flex items-center justify-center"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25, delay: 0.3 }}
      >
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-br from-secondary to-gold-500"
          animate={{ 
            boxShadow: [
              '0 0 20px hsl(38 92% 44% / 0.3)',
              '0 0 40px hsl(38 92% 44% / 0.5)',
              '0 0 20px hsl(38 92% 44% / 0.3)',
            ] 
          }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <Plus className="w-7 h-7 relative z-10" strokeWidth={2.5} />
      </motion.button>
    </div>
  );
};
