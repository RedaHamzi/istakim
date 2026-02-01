import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface DatePickerProps {
    value: string; // YYYY-MM-DD format
    onChange: (value: string) => void;
    min?: string;
    placeholder?: string;
    className?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
    value,
    onChange,
    min,
    placeholder = 'Select date',
    className = ''
}) => {
    const { i18n } = useTranslation();
    const isRTL = i18n.language === 'ar';
    const [isOpen, setIsOpen] = useState(false);
    const [viewDate, setViewDate] = useState(() => {
        return value ? new Date(value) : new Date();
    });
    const containerRef = useRef<HTMLDivElement>(null);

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

    // Sync viewDate when value changes
    useEffect(() => {
        if (value) {
            setViewDate(new Date(value));
        }
    }, [value]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const minDate = min ? new Date(min) : null;
    if (minDate) minDate.setHours(0, 0, 0, 0);

    const selectedDate = value ? new Date(value) : null;
    if (selectedDate) selectedDate.setHours(0, 0, 0, 0);

    // Get days of month
    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDay = firstDay.getDay();

        const days: (Date | null)[] = [];

        // Add empty slots for days before the 1st
        for (let i = 0; i < startingDay; i++) {
            days.push(null);
        }

        // Add days of the month
        for (let i = 1; i <= daysInMonth; i++) {
            days.push(new Date(year, month, i));
        }

        return days;
    };

    const days = getDaysInMonth(viewDate);

    const weekDays = isRTL
        ? ['س', 'ج', 'خ', 'أ', 'ث', 'إ', 'ح'] // Arabic: Sat to Sun (RTL order)
        : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    const monthNames = isRTL
        ? ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
        : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const goToPrevMonth = () => {
        setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
    };

    const goToNextMonth = () => {
        setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
    };

    const selectDate = (date: Date) => {
        const formatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        onChange(formatted);
        setIsOpen(false);
    };

    const isDisabled = (date: Date) => {
        if (!minDate) return false;
        return date < minDate;
    };

    const isToday = (date: Date) => {
        return date.toDateString() === today.toDateString();
    };

    const isSelected = (date: Date) => {
        return selectedDate && date.toDateString() === selectedDate.toDateString();
    };

    const formatDisplayDate = () => {
        if (!value) return placeholder;
        const date = new Date(value);
        if (isRTL) {
            return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
        }
        return `${monthNames[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
    };

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            {/* Input Display */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-muted border border-border text-foreground hover:border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
            >
                <Calendar className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <span className={`flex-1 text-start ${!value ? 'text-muted-foreground/50' : ''}`}>
                    {formatDisplayDate()}
                </span>
            </button>

            {/* Calendar Dropdown */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full mt-2 start-0 z-50 w-72 bg-card rounded-arch shadow-lg border border-border overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-3 bg-primary/5 border-b border-border">
                            <button
                                type="button"
                                onClick={isRTL ? goToNextMonth : goToPrevMonth}
                                className="p-1.5 rounded-lg hover:bg-primary/10 text-foreground transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <span className="font-serif font-semibold text-foreground">
                                {monthNames[viewDate.getMonth()]} {viewDate.getFullYear()}
                            </span>
                            <button
                                type="button"
                                onClick={isRTL ? goToPrevMonth : goToNextMonth}
                                className="p-1.5 rounded-lg hover:bg-primary/10 text-foreground transition-colors"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Weekday Headers */}
                        <div className={`grid grid-cols-7 gap-1 p-2 text-center ${isRTL ? 'direction-rtl' : ''}`}>
                            {weekDays.map((day, i) => (
                                <div key={i} className="text-xs font-medium text-muted-foreground py-1">
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Days Grid */}
                        <div className={`grid grid-cols-7 gap-1 p-2 pt-0 ${isRTL ? 'direction-rtl' : ''}`}>
                            {days.map((date, i) => (
                                <div key={i} className="aspect-square">
                                    {date ? (
                                        <button
                                            type="button"
                                            disabled={isDisabled(date)}
                                            onClick={() => selectDate(date)}
                                            className={`w-full h-full flex items-center justify-center rounded-lg text-sm font-medium transition-all
                        ${isSelected(date)
                                                    ? 'bg-primary text-primary-foreground shadow-md'
                                                    : isToday(date)
                                                        ? 'bg-secondary/20 text-secondary border-2 border-secondary'
                                                        : isDisabled(date)
                                                            ? 'text-muted-foreground/30 cursor-not-allowed'
                                                            : 'text-foreground hover:bg-primary/10'
                                                }`}
                                        >
                                            {date.getDate()}
                                        </button>
                                    ) : null}
                                </div>
                            ))}
                        </div>

                        {/* Today Button */}
                        <div className="p-2 border-t border-border">
                            <button
                                type="button"
                                onClick={() => {
                                    setViewDate(today);
                                    if (!minDate || today >= minDate) {
                                        selectDate(today);
                                    }
                                }}
                                className="w-full py-2 text-sm font-medium text-primary hover:bg-primary/5 rounded-lg transition-colors"
                            >
                                {isRTL ? 'اليوم' : 'Today'}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
