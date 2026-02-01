import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Scale, Trees, BookOpen, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const navItems = [
  { path: '/', icon: Scale, labelKey: 'common.mizaan' },
  { path: '/garden', icon: Trees, labelKey: 'common.garden' },
  { path: '/ledger', icon: BookOpen, labelKey: 'common.ledger' },
  { path: '/vault', icon: Lock, labelKey: 'common.vault' },
];

export const BottomNavigation: React.FC = () => {
  const location = useLocation();
  const { t } = useTranslation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-4 pb-safe">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className="relative flex flex-col items-center justify-center w-16 h-full"
            >
              <motion.div
                initial={false}
                animate={{
                  scale: isActive ? 1.1 : 1,
                  y: isActive ? -2 : 0,
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={`flex flex-col items-center gap-1 ${isActive ? 'text-primary' : 'text-muted-foreground'
                  }`}
              >
                <div className="relative">
                  {isActive && (
                    <motion.div
                      layoutId="navIndicator"
                      className="absolute -inset-2 bg-primary/10 rounded-full"
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                  <Icon className="w-5 h-5 relative z-10" strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={`text-xs font-medium ${isActive ? 'font-semibold' : ''}`}>
                  {t(item.labelKey)}
                </span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
