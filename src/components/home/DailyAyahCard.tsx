import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { dailyAyahs } from '@/data/mockData';

export const DailyAyahCard: React.FC = () => {
  // Get ayah based on day of year for consistency
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const ayah = dailyAyahs[dayOfYear % dailyAyahs.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative mx-4 mt-4 overflow-hidden"
    >
      <div className="bg-gradient-to-br from-primary to-accent rounded-arch-lg p-6 text-primary-foreground relative overflow-hidden">
        {/* Decorative pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <pattern id="islamicPattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M10 0L20 10L10 20L0 10Z" fill="currentColor" />
            </pattern>
            <rect width="100" height="100" fill="url(#islamicPattern)" />
          </svg>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-secondary" />
            <span className="text-sm font-medium text-secondary">Daily Reminder</span>
          </div>

          <p className="font-arabic text-2xl leading-relaxed text-right mb-4 text-cream-100">
            {ayah.arabic}
          </p>

          <p className="font-serif text-base leading-relaxed mb-3 text-cream-100/90">
            "{ayah.translation}"
          </p>

          <p className="text-sm text-cream-100/70 font-medium">
            — {ayah.reference}
          </p>
        </div>

        {/* Corner decoration */}
        <div className="absolute -bottom-4 -right-4 w-24 h-24 opacity-20">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        </div>
      </div>
    </motion.div>
  );
};
