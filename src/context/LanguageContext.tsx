import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, SUPPORTED_LANGUAGES, TRANSLATIONS, TranslationEntry } from '../types/language';

interface LanguageContextType {
  currentLanguage: Language;
  supportedLanguages: Language[];
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
  addLanguage: (language: Language) => void;
  removeLanguage: (languageCode: string) => void;
  updateLanguage: (oldCode: string, newLanguage: Language) => void;
  getTranslations: () => TranslationEntry[];
  updateTranslation: (key: string, languageCode: string, value: string) => void;
  addTranslationKey: (key: string, defaultValue: string) => void;
  removeTranslationKey: (key: string) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState<Language>(SUPPORTED_LANGUAGES[0]);
  const [supportedLanguages, setSupportedLanguages] = useState<Language[]>(SUPPORTED_LANGUAGES);
  const [translations, setTranslations] = useState(TRANSLATIONS);

  useEffect(() => {
    // Load saved languages
    const savedLanguages = localStorage.getItem('supportedLanguages');
    if (savedLanguages) {
      setSupportedLanguages(JSON.parse(savedLanguages));
    }

    // Load saved translations
    const savedTranslations = localStorage.getItem('translations');
    if (savedTranslations) {
      setTranslations(JSON.parse(savedTranslations));
    }

    // Load current language
    const savedLanguage = localStorage.getItem('selectedLanguage');
    if (savedLanguage) {
      const language = supportedLanguages.find(lang => lang.code === savedLanguage);
      if (language) {
        setCurrentLanguage(language);
      }
    }
  }, [supportedLanguages]);

  const setLanguage = (language: Language) => {
    setCurrentLanguage(language);
    localStorage.setItem('selectedLanguage', language.code);
  };

  const addLanguage = (language: Language) => {
    const newLanguages = [...supportedLanguages, language];
    setSupportedLanguages(newLanguages);
    localStorage.setItem('supportedLanguages', JSON.stringify(newLanguages));

    // Add empty translations for new language
    const newTranslations = { ...translations };
    Object.keys(newTranslations).forEach(key => {
      newTranslations[key][language.code] = '';
    });
    setTranslations(newTranslations);
    localStorage.setItem('translations', JSON.stringify(newTranslations));
  };

  const removeLanguage = (languageCode: string) => {
    const newLanguages = supportedLanguages.filter(lang => lang.code !== languageCode);
    setSupportedLanguages(newLanguages);
    localStorage.setItem('supportedLanguages', JSON.stringify(newLanguages));

    // Remove translations for deleted language
    const newTranslations = { ...translations };
    Object.keys(newTranslations).forEach(key => {
      delete newTranslations[key][languageCode];
    });
    setTranslations(newTranslations);
    localStorage.setItem('translations', JSON.stringify(newTranslations));

    // Change current language if deleted
    if (currentLanguage.code === languageCode) {
      setLanguage(newLanguages[0] || SUPPORTED_LANGUAGES[0]);
    }
  };

  const updateLanguage = (oldCode: string, newLanguage: Language) => {
    const newLanguages = supportedLanguages.map(lang => 
      lang.code === oldCode ? newLanguage : lang
    );
    setSupportedLanguages(newLanguages);
    localStorage.setItem('supportedLanguages', JSON.stringify(newLanguages));

    // Update translation keys
    if (oldCode !== newLanguage.code) {
      const newTranslations = { ...translations };
      Object.keys(newTranslations).forEach(key => {
        if (newTranslations[key][oldCode]) {
          newTranslations[key][newLanguage.code] = newTranslations[key][oldCode];
          delete newTranslations[key][oldCode];
        }
      });
      setTranslations(newTranslations);
      localStorage.setItem('translations', JSON.stringify(newTranslations));
    }

    // Update current language if it was changed
    if (currentLanguage.code === oldCode) {
      setCurrentLanguage(newLanguage);
      localStorage.setItem('selectedLanguage', newLanguage.code);
    }
  };

  const getTranslations = (): TranslationEntry[] => {
    return Object.keys(translations).map(key => ({
      key,
      translations: translations[key]
    }));
  };

  const updateTranslation = (key: string, languageCode: string, value: string) => {
    const newTranslations = {
      ...translations,
      [key]: {
        ...translations[key],
        [languageCode]: value
      }
    };
    setTranslations(newTranslations);
    localStorage.setItem('translations', JSON.stringify(newTranslations));
  };

  const addTranslationKey = (key: string, defaultValue: string) => {
    const newTranslations = {
      ...translations,
      [key]: supportedLanguages.reduce((acc, lang) => {
        acc[lang.code] = lang.code === 'tr' ? defaultValue : '';
        return acc;
      }, {} as { [key: string]: string })
    };
    setTranslations(newTranslations);
    localStorage.setItem('translations', JSON.stringify(newTranslations));
  };

  const removeTranslationKey = (key: string) => {
    const newTranslations = { ...translations };
    delete newTranslations[key];
    setTranslations(newTranslations);
    localStorage.setItem('translations', JSON.stringify(newTranslations));
  };

  const t = (key: string): string => {
    const translation = translations[key];
    if (!translation) {
      console.warn(`Translation key "${key}" not found`);
      return key;
    }
    return translation[currentLanguage.code] || translation['tr'] || key;
  };

  const value: LanguageContextType = {
    currentLanguage,
    supportedLanguages,
    setLanguage,
    t,
    addLanguage,
    removeLanguage,
    updateLanguage,
    getTranslations,
    updateTranslation,
    addTranslationKey,
    removeTranslationKey,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};