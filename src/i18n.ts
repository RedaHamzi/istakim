import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import Backend from 'i18next-http-backend';

// Get saved language from localStorage or default to 'en'
const savedLanguage = typeof window !== 'undefined'
    ? localStorage.getItem('istakim-language') || 'en'
    : 'en';

// Helper to determine if language is RTL
export const isRTL = (lng: string) => lng === 'ar';

i18n
    .use(Backend)
    .use(initReactI18next)
    .init({
        fallbackLng: 'en',
        lng: savedLanguage,
        interpolation: {
            escapeValue: false,
        },
        backend: {
            loadPath: '/locales/{{lng}}/translation.json',
        },
    });

// Persist language changes and update document direction
i18n.on('languageChanged', (lng) => {
    localStorage.setItem('istakim-language', lng);

    // Update document direction for RTL languages
    const html = document.documentElement;
    if (isRTL(lng)) {
        html.setAttribute('dir', 'rtl');
        html.classList.add('ar');
    } else {
        html.setAttribute('dir', 'ltr');
        html.classList.remove('ar');
    }
});

// Apply initial direction on load
if (typeof window !== 'undefined') {
    const html = document.documentElement;
    if (isRTL(savedLanguage)) {
        html.setAttribute('dir', 'rtl');
        html.classList.add('ar');
    }
}

export default i18n;
