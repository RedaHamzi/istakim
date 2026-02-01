import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, ArrowUp, ArrowDown, Calendar, AlertTriangle, PenTool, Plus, Clock, Tag } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { HabitType, PenaltyCategory } from '@/types';
import { addDays, format } from 'date-fns';
import { useStore } from '@/store/store';
import { useTranslation } from 'react-i18next';

const penaltyOptions: { category: PenaltyCategory; labelKey: string; icon: string }[] = [
  { category: 'feeding', labelKey: 'covenant.penalty_types.feeding', icon: '🍲' },
  { category: 'fasting', labelKey: 'covenant.penalty_types.fasting', icon: '🌙' },
  { category: 'charity', labelKey: 'covenant.penalty_types.amount', icon: '💝' },
  { category: 'prayer', labelKey: 'covenant.penalty_types.prayer', icon: '🤲' },
  { category: 'custom', labelKey: 'covenant.penalty_types.custom', icon: '✍️' },
];

export const NewCovenantModal: React.FC = () => {
  const { t } = useTranslation();
  const { isNewCovenantOpen, setNewCovenantOpen } = useApp();
  const addCovenant = useStore((state) => state.addCovenant);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [habitType, setHabitType] = useState<HabitType>('good');
  const [deadline, setDeadline] = useState(format(addDays(new Date(), 30), 'yyyy-MM-dd'));
  const [deadlineTime, setDeadlineTime] = useState('23:59');

  // Constraints State
  const [constraints, setConstraints] = useState<string[]>([]);
  const [constraintInput, setConstraintInput] = useState('');

  const [selectedPenalty, setSelectedPenalty] = useState<PenaltyCategory>('feeding');
  const [customPenalty, setCustomPenalty] = useState('');
  const [userName, setUserName] = useState('');

  const handleAddConstraint = () => {
    if (constraintInput.trim()) {
      setConstraints([...constraints, constraintInput.trim()]);
      setConstraintInput('');
    }
  };

  const removeConstraint = (index: number) => {
    setConstraints(constraints.filter((_, i) => i !== index));
  };

  const isFormValid = () => {
    if (!title.trim() || !userName.trim()) return false;
    if (selectedPenalty === 'custom' && !customPenalty.trim()) return false;
    return true;
  };

  const handleSubmit = async () => {
    if (!isFormValid()) return;

    // Map UI types to DB types
    const dbHabitType = habitType === 'good' ? 'daily' : 'stop';

    // Determine penalty type and amount/desc
    let pType: 'amount' | 'feeding' | 'fasting' = 'amount';
    let pAmount = '';
    let pDesc = '';

    switch (selectedPenalty) {
      case 'feeding':
        pType = 'feeding';
        pDesc = 'Feed 10 Masakine';
        break;
      case 'fasting':
        pType = 'fasting';
        pDesc = 'Fast 3 Days';
        break;
      case 'charity':
        pType = 'amount';
        pDesc = 'Give Charity';
        break;
      case 'prayer':
        pType = 'amount'; // technically an action, but we store it as type 'amount' or just rely on desc
        pDesc = 'Pray 4 Raka\'at';
        break;
      case 'custom':
        pType = 'amount';
        pDesc = customPenalty;
        pAmount = customPenalty;
        break;
    }

    await addCovenant(
      {
        title: title.trim(),
        habit_type: dbHabitType,
        deadline: new Date(deadline).toISOString(),
        deadline_time: deadlineTime,
        constraints: JSON.stringify(constraints),
        kaffarah_type: selectedPenalty,
        kaffarah_amount: selectedPenalty === 'custom' ? customPenalty : '',
        signature: userName.trim(),
      },
      {
        description: pDesc,
        type: pType,
        amount: pAmount
      }
    );

    // Reset form
    setTitle('');
    setDescription('');
    setHabitType('good');
    setDeadline(format(addDays(new Date(), 30), 'yyyy-MM-dd'));
    setDeadlineTime('23:59');
    setConstraints([]);
    setConstraintInput('');
    setSelectedPenalty('feeding');
    setCustomPenalty('');
    setUserName('');
    setNewCovenantOpen(false);
  };

  return (
    <AnimatePresence>
      {isNewCovenantOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNewCovenantOpen(false)}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[90vh] overflow-y-auto rounded-t-arch-xl bg-card shadow-lg"
          >
            {/* Header */}
            <div className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-secondary" />
                <h2 className="text-xl font-serif font-semibold text-foreground">{t('home.add_covenant')}</h2>
              </div>
              <button
                onClick={() => setNewCovenantOpen(false)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            <div className="p-4 space-y-6 pb-8">
              {/* Section 1: The Intention */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  {t('covenant.title_label')}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('covenant.title_placeholder')}
                  className="w-full px-4 py-3 rounded-lg bg-muted border border-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary font-medium text-lg"
                />
              </div>

              {/* Section 1.5: Constraints */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Constraints
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={constraintInput}
                    onChange={(e) => setConstraintInput(e.target.value)}
                    placeholder="Add a constraint..."
                    className="flex-1 px-4 py-2 rounded-lg bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddConstraint()}
                  />
                  <button
                    type="button"
                    onClick={handleAddConstraint}
                    className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {/* Constraints Tags - Fixed wrapping logic */}
                <div className="flex flex-wrap gap-2">
                  {constraints.map((c, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm border border-secondary/20 max-w-full">
                      <Tag className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{c}</span>
                      <button onClick={() => removeConstraint(i)} className="ml-1 hover:text-red-500 flex-shrink-0">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>


              {/* Section 2: Type Toggle */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  {t('covenant.habit_type')}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setHabitType('good')}
                    className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${habitType === 'good'
                      ? 'border-success bg-success/10 text-success'
                      : 'border-border bg-card text-muted-foreground hover:border-success/50'
                      }`}
                  >
                    <ArrowUp className="w-5 h-5" />
                    <span className="font-medium">{t('covenant.types.gain')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHabitType('bad')}
                    className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${habitType === 'bad'
                      ? 'border-secondary bg-secondary/10 text-secondary'
                      : 'border-border bg-card text-muted-foreground hover:border-secondary/50'
                      }`}
                  >
                    <ArrowDown className="w-5 h-5" />
                    <span className="font-medium">{t('covenant.types.stop')}</span>
                  </button>
                </div>
              </div>

              {/* Section 3: The Deadline */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  {t('covenant.deadline')}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    min={format(new Date(), 'yyyy-MM-dd')}
                    className="w-full px-4 py-3 rounded-lg bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                  <input
                    type="time"
                    value={deadlineTime}
                    onChange={(e) => setDeadlineTime(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
              </div>

              {/* Section 4: The Kaffarah (Penalty) */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <AlertTriangle className="w-4 h-4 inline mr-1" />
                  {t('covenant.kaffarah_label')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {penaltyOptions.map((option) => (
                    <button
                      key={option.category}
                      type="button"
                      onClick={() => setSelectedPenalty(option.category)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border-2 transition-all text-left ${selectedPenalty === option.category
                        ? 'border-primary bg-primary/5 text-foreground'
                        : 'border-border bg-card text-muted-foreground hover:border-primary/30'
                        }`}
                    >
                      <span className="text-lg">{option.icon}</span>
                      <span className="text-sm font-medium">{t(option.labelKey)}</span>
                    </button>
                  ))}
                </div>

                {selectedPenalty === 'custom' && (
                  <input
                    type="text"
                    value={customPenalty}
                    onChange={(e) => setCustomPenalty(e.target.value)}
                    placeholder={t('covenant.kaffarah_desc')}
                    className="w-full mt-3 px-4 py-3 rounded-lg bg-muted border border-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                )}
              </div>

              {/* Section 5: Finalization */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  <PenTool className="w-4 h-4 inline mr-1" />
                  Signature
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-4 py-3 rounded-lg bg-muted border border-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary font-serif italic text-lg"
                />
              </div>

              {/* Submit Button */}
              <motion.button
                type="button"
                onClick={handleSubmit}
                disabled={!isFormValid()}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 rounded-arch font-serif font-semibold text-lg transition-all ${isFormValid()
                  ? 'bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
                  }`}
              >
                ✨ {t('covenant.sign_button')} ✨
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
