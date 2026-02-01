import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, XCircle, FileText } from 'lucide-react';
import { Covenant } from '@/types';
import { useTranslation } from 'react-i18next';

interface ChecklistActionModalProps {
    isOpen: boolean;
    onClose: () => void;
    covenant: Covenant | null;
    onDone: () => void;
    onBreak: () => void;
    onSeeMore: () => void;
}

export const ChecklistActionModal: React.FC<ChecklistActionModalProps> = ({
    isOpen,
    onClose,
    covenant,
    onDone,
    onBreak,
    onSeeMore,
}) => {
    const { t } = useTranslation();

    if (!covenant) return null;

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
                        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: '10%' }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: '10%' }}
                        className="fixed inset-x-4 top-[20%] md:w-full md:max-w-md md:mx-auto z-50 bg-card rounded-arch shadow-xl border border-border p-6"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-serif font-semibold text-foreground">
                                {covenant.title}
                            </h3>
                            <button
                                onClick={onClose}
                                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
                            >
                                <X className="w-5 h-5 text-muted-foreground" />
                            </button>
                        </div>

                        <p className="text-sm text-muted-foreground mb-8">
                            {covenant.description || t('home.checklist.action_prompt')}
                        </p>

                        <div className="space-y-3">
                            <button
                                onClick={onDone}
                                className="w-full py-4 rounded-lg bg-success hover:bg-success/90 text-success-foreground font-semibold flex items-center justify-center gap-2 transition-colors"
                            >
                                <Check className="w-5 h-5" />
                                {t('home.checklist.mark_done')}
                            </button>

                            <button
                                onClick={onBreak}
                                className="w-full py-4 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive font-semibold flex items-center justify-center gap-2 transition-colors border border-destructive/20"
                            >
                                <XCircle className="w-5 h-5" />
                                {t('home.checklist.i_break_it')}
                            </button>

                            <button
                                onClick={onSeeMore}
                                className="w-full py-3 rounded-lg bg-muted/50 hover:bg-muted text-foreground flex items-center justify-center gap-2 transition-colors"
                            >
                                <FileText className="w-4 h-4" />
                                {t('home.checklist.see_details')}
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
