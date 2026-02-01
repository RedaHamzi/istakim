import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ChevronUp, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface TimePickerProps {
    value: string; // HH:MM format
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    use24Hour?: boolean;
}

export const TimePicker: React.FC<TimePickerProps> = ({
    value,
    onChange,
    placeholder = 'Select time',
    className = '',
    use24Hour = true
}) => {
    const { i18n } = useTranslation();
    const isRTL = i18n.language === 'ar';
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Parse current value
    const [hours, minutes] = value ? value.split(':').map(Number) : [12, 0];
    const [tempHours, setTempHours] = useState(hours);
    const [tempMinutes, setTempMinutes] = useState(minutes);
    const [isPM, setIsPM] = useState(hours >= 12);

    // Sync temp values when value changes
    useEffect(() => {
        if (value) {
            const [h, m] = value.split(':').map(Number);
            setTempHours(use24Hour ? h : (h % 12 || 12));
            setTempMinutes(m);
            setIsPM(h >= 12);
        }
    }, [value, use24Hour]);

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const incrementHours = () => {
        if (use24Hour) {
            setTempHours((h) => (h + 1) % 24);
        } else {
            setTempHours((h) => (h % 12) + 1);
        }
    };

    const decrementHours = () => {
        if (use24Hour) {
            setTempHours((h) => (h - 1 + 24) % 24);
        } else {
            setTempHours((h) => ((h - 2 + 12) % 12) + 1);
        }
    };

    const incrementMinutes = () => {
        setTempMinutes((m) => (m + 5) % 60);
    };

    const decrementMinutes = () => {
        setTempMinutes((m) => (m - 5 + 60) % 60);
    };

    const confirmTime = () => {
        let finalHours = tempHours;
        if (!use24Hour) {
            if (isPM && tempHours !== 12) {
                finalHours = tempHours + 12;
            } else if (!isPM && tempHours === 12) {
                finalHours = 0;
            }
        }
        const formatted = `${String(finalHours).padStart(2, '0')}:${String(tempMinutes).padStart(2, '0')}`;
        onChange(formatted);
        setIsOpen(false);
    };

    const formatDisplayTime = () => {
        if (!value) return placeholder;
        const [h, m] = value.split(':').map(Number);
        if (use24Hour) {
            return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        }
        const displayHour = h % 12 || 12;
        const period = h >= 12 ? (isRTL ? 'م' : 'PM') : (isRTL ? 'ص' : 'AM');
        return `${displayHour}:${String(m).padStart(2, '0')} ${period}`;
    };

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            {/* Input Display */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-muted border border-border text-foreground hover:border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
            >
                <Clock className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <span className={`flex-1 text-start ${!value ? 'text-muted-foreground/50' : ''}`}>
                    {formatDisplayTime()}
                </span>
            </button>

            {/* Time Picker Dropdown */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full mt-2 start-0 z-50 bg-card rounded-arch shadow-lg border border-border overflow-hidden"
                    >
                        <div className="p-4">
                            {/* Time Spinners */}
                            <div className={`flex items-center justify-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                                {/* Hours */}
                                <div className="flex flex-col items-center">
                                    <button
                                        type="button"
                                        onClick={incrementHours}
                                        className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
                                    >
                                        <ChevronUp className="w-5 h-5" />
                                    </button>
                                    <div className="w-14 h-14 flex items-center justify-center bg-primary/10 rounded-lg">
                                        <span className="text-2xl font-bold text-foreground tabular-nums">
                                            {String(tempHours).padStart(2, '0')}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={decrementHours}
                                        className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
                                    >
                                        <ChevronDown className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* Separator */}
                                <span className="text-2xl font-bold text-primary">:</span>

                                {/* Minutes */}
                                <div className="flex flex-col items-center">
                                    <button
                                        type="button"
                                        onClick={incrementMinutes}
                                        className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
                                    >
                                        <ChevronUp className="w-5 h-5" />
                                    </button>
                                    <div className="w-14 h-14 flex items-center justify-center bg-primary/10 rounded-lg">
                                        <span className="text-2xl font-bold text-foreground tabular-nums">
                                            {String(tempMinutes).padStart(2, '0')}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={decrementMinutes}
                                        className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
                                    >
                                        <ChevronDown className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* AM/PM Toggle (only for 12h mode) */}
                                {!use24Hour && (
                                    <div className="flex flex-col gap-1 ms-2">
                                        <button
                                            type="button"
                                            onClick={() => setIsPM(false)}
                                            className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${!isPM
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-muted text-muted-foreground hover:bg-primary/10'
                                                }`}
                                        >
                                            {isRTL ? 'ص' : 'AM'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setIsPM(true)}
                                            className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${isPM
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-muted text-muted-foreground hover:bg-primary/10'
                                                }`}
                                        >
                                            {isRTL ? 'م' : 'PM'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Button */}
                            <button
                                type="button"
                                onClick={confirmTime}
                                className="w-full mt-4 py-2.5 bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
                            >
                                {isRTL ? 'تأكيد' : 'Confirm'}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
