import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Palette, Globe, Info } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { ThemeType, Language } from '@/types';

const themes: { value: ThemeType; label: string; icon: string }[] = [
  { value: 'madinah-white', label: 'Madinah White', icon: '☀️' },
  { value: 'night-qiyam', label: 'Night Qiyam', icon: '🌙' },
  { value: 'sandstone', label: 'Sandstone', icon: '🏜️' },
];

const languages: { value: Language; label: string; native: string }[] = [
  { value: 'ar', label: 'Arabic', native: 'العربية' },
  { value: 'en', label: 'English', native: 'English' },
  { value: 'fr', label: 'French', native: 'Français' },
];

const VaultPage: React.FC = () => {
  const { settings, updateSettings } = useApp();

  return (
    <div className="min-h-screen safe-bottom">
      {/* Header */}
      <header className="px-4 pt-6 pb-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Lock className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">The Vault</h1>
            <p className="text-sm text-muted-foreground">Settings & Privacy</p>
          </div>
        </motion.div>
      </header>

      {/* Content */}
      <div className="px-4 space-y-6 pb-6">
        {/* Aesthetic Preferences */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-arch p-4 shadow-md border border-border/50"
        >
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-5 h-5 text-secondary" />
            <h2 className="text-lg font-serif font-semibold text-foreground">Aesthetic Preferences</h2>
          </div>

          {/* Theme Selection */}
          <div className="mb-4">
            <p className="text-sm font-medium text-muted-foreground mb-2">Theme</p>
            <div className="grid grid-cols-3 gap-2">
              {themes.map((theme) => (
                <button
                  key={theme.value}
                  onClick={() => updateSettings({ theme: theme.value })}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-all ${settings.theme === theme.value
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/30'
                    }`}
                >
                  <span className="text-xl">{theme.icon}</span>
                  <span className="text-xs font-medium text-foreground">{theme.label}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Language Selection */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-arch p-4 shadow-md border border-border/50"
        >
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-serif font-semibold text-foreground">Language</h2>
          </div>

          <div className="space-y-2">
            {languages.map((lang) => (
              <button
                key={lang.value}
                onClick={() => updateSettings({ language: lang.value })}
                className={`w-full flex items-center justify-between p-3 rounded-lg border-2 transition-all ${settings.language === lang.value
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/30'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-medium text-foreground">{lang.label}</span>
                  <span className="text-sm text-muted-foreground">{lang.native}</span>
                </div>
                {settings.language === lang.value && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-5 h-5 rounded-full bg-primary flex items-center justify-center"
                  >
                    <span className="text-xs text-primary-foreground">✓</span>
                  </motion.div>
                )}
              </button>
            ))}
          </div>
        </motion.section>

        {/* App Info */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-center py-6"
        >
          <p className="font-serif text-2xl font-bold text-primary mb-1">Istakim</p>
          <p className="text-sm text-muted-foreground mb-3">Offline Habit & Promise Tracker</p>
          <p className="text-xs text-muted-foreground/60">Version 1.0.0</p>
          <p className="text-xs text-muted-foreground/60 font-arabic mt-2">
            بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
          </p>
        </motion.section>
      </div>
    </div>
  );
};

export default VaultPage;
