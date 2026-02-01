import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, AlertTriangle } from 'lucide-react';
import { PendingPenalties } from '@/components/ledger/PendingPenalties';
import { RepentanceLog } from '@/components/ledger/RepentanceLog';
import { useApp } from '@/contexts/AppContext';

const LedgerPage: React.FC = () => {
  const { penalties } = useApp();

  const unpaidCount = penalties.filter(p => p.is_paid === 0).length;
  const paidCount = penalties.filter(p => p.is_paid === 1).length;

  return (
    <div className="min-h-screen safe-bottom">
      {/* Header */}
      <header className="px-4 pt-6 pb-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-destructive" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">The Ledger</h1>
            <p className="text-sm text-muted-foreground">Track your penalties and repentance</p>
          </div>
        </motion.div>

        {/* Debt Summary */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`mt-4 p-4 rounded-arch ${
            unpaidCount > 0 
              ? 'bg-gradient-to-r from-destructive/10 to-secondary/10 border border-destructive/20' 
              : 'bg-success/10 border border-success/20'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className={`w-6 h-6 ${unpaidCount > 0 ? 'text-destructive' : 'text-success'}`} />
              <div>
                <p className="font-serif font-semibold text-foreground">
                  {unpaidCount > 0 ? 'Pending Debts' : 'All Clear'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {unpaidCount > 0 
                    ? `You have ${unpaidCount} unfulfilled ${unpaidCount === 1 ? 'penalty' : 'penalties'}`
                    : 'No pending penalties'
                  }
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className={`text-3xl font-bold ${unpaidCount > 0 ? 'text-destructive' : 'text-success'}`}>
                {unpaidCount}
              </span>
              <p className="text-xs text-muted-foreground">unpaid</p>
            </div>
          </div>
        </motion.div>
      </header>

      {/* Content */}
      <div className="px-4 space-y-6 pb-6">
        {/* Pending Penalties */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg font-serif font-semibold text-foreground mb-3">Pending Penalties</h2>
          <PendingPenalties />
        </motion.section>

        {/* Repentance Log */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <RepentanceLog />
        </motion.section>
      </div>
    </div>
  );
};

export default LedgerPage;
