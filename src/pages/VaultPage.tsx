import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Palette, Globe, Sun, Moon } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useTranslation } from 'react-i18next';
import { Language } from '@/types';

const languages: { value: Language; label: string; native: string }[] = [
  { value: 'ar', label: 'Arabic', native: 'العربية' },
  { value: 'en', label: 'English', native: 'English' },
  { value: 'fr', label: 'French', native: 'Français' },
];

const VaultPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { settings, updateSettings } = useApp();
  const isDarkMode = settings.theme === 'dark';

  const toggleTheme = () => {
    updateSettings({ theme: isDarkMode ? 'light' : 'dark' });
  };

  const handleLanguageChange = (lang: Language) => {
    i18n.changeLanguage(lang);
    updateSettings({ language: lang });
  };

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
            <h1 className="text-2xl font-serif font-bold text-foreground">{t('settings.title')}</h1>
            <p className="text-sm text-muted-foreground">{t('settings.subtitle')}</p>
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
            <h2 className="text-lg font-serif font-semibold text-foreground">{t('settings.aesthetic')}</h2>
          </div>

          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isDarkMode ? (
                <Moon className="w-5 h-5 text-primary" />
              ) : (
                <Sun className="w-5 h-5 text-secondary" />
              )}
              <span className="font-medium text-foreground">{t('settings.dark_mode')}</span>
            </div>

            {/* Toggle Switch */}
            <button
              onClick={toggleTheme}
              className={`relative w-14 h-8 rounded-full transition-all duration-300 ${isDarkMode
                ? 'bg-primary'
                : 'bg-muted border border-border'
                }`}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <motion.div
                className={`absolute top-1 w-6 h-6 rounded-full shadow-md flex items-center justify-center ${isDarkMode ? 'bg-card' : 'bg-white'
                  }`}
                animate={{ left: isDarkMode ? '1.75rem' : '0.25rem' }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              >
                {isDarkMode ? (
                  <Moon className="w-3.5 h-3.5 text-primary" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-secondary" />
                )}
              </motion.div>
            </button>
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
            <h2 className="text-lg font-serif font-semibold text-foreground">{t('settings.language')}</h2>
          </div>

          <div className="space-y-2">
            {languages.map((lang) => (
              <button
                key={lang.value}
                onClick={() => handleLanguageChange(lang.value)}
                className={`w-full flex items-center justify-between p-3 rounded-lg border-2 transition-all ${i18n.language === lang.value
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/30'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-medium text-foreground">{lang.label}</span>
                  <span className="text-sm text-muted-foreground">{lang.native}</span>
                </div>
                {i18n.language === lang.value && (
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
          <p className="font-serif text-2xl font-bold text-primary mb-1">{t('app_name')}</p>
          <p className="text-sm text-muted-foreground mb-3">{t('settings.app_description')}</p>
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
