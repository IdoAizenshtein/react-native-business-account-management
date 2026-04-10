import i18next from 'i18next';
import en from './en';
import he from './he';
import {initReactI18next} from 'react-i18next';

// Configure i18next to use top-level keys in en/he JSON as namespaces
// so calls like t('login:loginTitle') work.
i18next.use(initReactI18next).init({
    compatibilityJSON: 'v3',
    fallbackLng: 'en',
    lng: 'he',
    debug: false,
    resources: {
        en, // namespaces: common, login, mainMenu, etc.
        he,
    },
    defaultNS: 'common',
    fallbackNS: ['common'],
    interpolation: {
        escapeValue: false,
    },
    react: {
        useSuspense: false,
    },
});

export default i18next;


