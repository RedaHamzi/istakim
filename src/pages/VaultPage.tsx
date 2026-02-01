import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

  const [isHelpOpen, setIsHelpOpen] = React.useState(false);
  const [isContactOpen, setIsContactOpen] = React.useState(false);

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
        {/* Support Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 gap-3"
        >
          {/* Help Button */}
          <button
            onClick={() => setIsHelpOpen(true)}
            className="flex flex-col items-center justify-center p-4 bg-card rounded-arch shadow-sm border border-border/50 hover:border-primary/30 transition-all active:scale-95"
          >
            <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center mb-2">
              <Sun className="w-5 h-5 text-secondary" />
            </div>
            <span className="font-medium text-foreground">{t('help.button')}</span>
          </button>

          {/* Contact Button */}
          <button
            onClick={() => setIsContactOpen(true)}
            className="flex flex-col items-center justify-center p-4 bg-card rounded-arch shadow-sm border border-border/50 hover:border-primary/30 transition-all active:scale-95"
          >
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center mb-2">
              <div className="w-5 h-5 text-accent">❤️</div>
            </div>
            <span className="font-medium text-foreground">{t('contact.button')}</span>
          </button>
        </motion.section>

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

      {/* Help Modal */}
      <AnimatePresence>
        {isHelpOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHelpOpen(false)}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-card rounded-arch-lg shadow-xl border border-border p-6 relative"
              >
                <button
                  onClick={() => setIsHelpOpen(false)}
                  className="absolute top-4 end-4 p-2 rounded-full hover:bg-muted transition-colors"
                >
                  <span className="sr-only">Close</span>
                  <svg className="w-5 h-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <h2 className="text-2xl font-serif font-bold text-primary mb-6 text-center">{t('help.title')}</h2>

                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-xl">⚖️</span>
                    </div>
                    <div>
                      <h3 className="font-serif font-semibold text-foreground mb-1">{t('help.mizaan_title')}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{t('help.mizaan_desc')}</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-xl">🌳</span>
                    </div>
                    <div>
                      <h3 className="font-serif font-semibold text-foreground mb-1">{t('help.garden_title')}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{t('help.garden_desc')}</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-xl">📜</span>
                    </div>
                    <div>
                      <h3 className="font-serif font-semibold text-foreground mb-1">{t('help.ledger_title')}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{t('help.ledger_desc')}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-border text-center">
                  <p className="font-serif italic text-primary font-medium">{t('help.goal')}</p>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Contact Modal */}
      <AnimatePresence>
        {isContactOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsContactOpen(false)}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm bg-card rounded-arch-lg shadow-xl border border-border p-8 relative text-center"
              >
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <div className="w-8 h-8 text-accent text-3xl">❤️</div>
                </div>

                <h2 className="text-xl font-serif font-bold text-foreground mb-2">{t('contact.title')}</h2>
                <p className="text-muted-foreground mb-6">{t('contact.message')}</p>

                <a
                  href={`mailto:${t('contact.email')}`}
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
                >
                  ✉️ {t('contact.email')}
                </a>

                <button
                  onClick={() => setIsContactOpen(false)}
                  className="absolute top-4 end-4 p-2 rounded-full hover:bg-muted transition-colors"
                >
                  <span className="sr-only">Close</span>
                  <svg className="w-5 h-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VaultPage;
