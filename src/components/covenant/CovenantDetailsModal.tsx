import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, AlertTriangle, PenTool, Tag, ArrowUp, ArrowDown } from 'lucide-react';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Covenant } from '@/store/store';

interface CovenantDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    covenant: Covenant | null;
}

export const CovenantDetailsModal: React.FC<CovenantDetailsModalProps> = ({ isOpen, onClose, covenant }) => {
    const { t } = useTranslation();

    if (!covenant) return null;

    // Parse constraints safely
    let constraints: string[] = [];
    try {
        if (covenant.constraints) {
            constraints = JSON.parse(covenant.constraints);
        }
    } catch (e) {
        console.error('Failed to parse constraints', e);
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, y: '100%' }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed inset-x-0 bottom-0 z-[100] max-h-[90vh] overflow-y-auto rounded-t-arch-xl bg-card shadow-lg"
                    >
                        {/* Header */}
                        <div className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border px-4 py-4 flex items-center justify-between z-10">
                            <div>
                                <h2 className="text-xl font-serif font-semibold text-foreground leading-tight">{covenant.title}</h2>
                                <p className="text-sm text-muted-foreground mt-0.5">
                                    Started on {format(new Date(covenant.created_at), 'MMM d, yyyy')}
                                </p>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors flex-shrink-0"
                            >
                                <X className="w-5 h-5 text-muted-foreground" />
                            </button>
                        </div>

                        <div className="p-4 space-y-6 pb-8">
                            {/* Constraints */}
                            {constraints.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                                        <Tag className="w-4 h-4" /> Constraints
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {constraints.map((c, i) => (
                                            <span key={i} className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium border border-primary/20 break-words max-w-full">
                                                {c}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Habit Type */}
                            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border">
                                {covenant.habit_type !== 'stop' ? (
                                    <ArrowUp className="w-5 h-5 text-success" />
                                ) : (
                                    <ArrowDown className="w-5 h-5 text-secondary" />
                                )}
                                <div>
                                    <p className="text-sm font-medium text-foreground">
                                        {covenant.habit_type === 'stop' ? t('covenant.types.stop') : t('covenant.types.gain')}
                                    </p>
                                </div>
                            </div>

                            {/* Deadline */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                                    <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                                        <Calendar className="w-4 h-4" />
                                        <span className="text-xs font-medium">{t('covenant.deadline')}</span>
                                    </div>
                                    <p className="text-sm font-semibold text-foreground">
                                        {covenant.deadline ? format(new Date(covenant.deadline), 'MMM d, yyyy') : 'No Date'}
                                    </p>
                                </div>
                                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                                    <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                                        <Clock className="w-4 h-4" />
                                        <span className="text-xs font-medium">Time</span>
                                    </div>
                                    <p className="text-sm font-semibold text-foreground">
                                        {covenant.deadline_time || '23:59'}
                                    </p>
                                </div>
                            </div>

                            {/* Kaffarah */}
                            <div className="p-4 rounded-lg bg-secondary/5 border border-secondary/20">
                                <div className="flex items-center gap-2 mb-2 text-secondary">
                                    <AlertTriangle className="w-4 h-4" />
                                    <span className="text-sm font-bold">{t('covenant.kaffarah_label')}</span>
                                </div>
                                <p className="text-foreground font-medium">
                                    {(() => {
                                        switch (covenant.kaffarah_type) {
                                            case 'custom':
                                                return covenant.kaffarah_amount;
                                            case 'charity':
                                                return `Give ${covenant.kaffarah_amount} in charity`;
                                            case 'fasting':
                                                return t('covenant.penalty_types.fasting');
                                            case 'prayer':
                                                return t('covenant.penalty_types.feeding'); // 'prayer' maps to feeding in creation
                                            case 'quran':
                                                return 'Read Quran';
                                            default:
                                                return covenant.kaffarah_amount || covenant.kaffarah_type;
                                        }
                                    })()}
                                </p>
                            </div>

                            {/* Signature */}
                            <div className="pt-4 border-t border-border">
                                <div className="flex items-center justify-end gap-2 opacity-80">
                                    <PenTool className="w-4 h-4 text-muted-foreground" />
                                    <span className="font-serif italic text-lg text-foreground">
                                        {covenant.signature || 'Anonymous'}
                                    </span>
                                </div>
                            </div>

                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
