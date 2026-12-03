
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react'

import {
  translations,
  type Language,
  type TranslationKey,
} from './translations'

interface LanguageContextType {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: TranslationKey) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const savedLanguage = localStorage.getItem('chemgenuis-language')

    if (
      savedLanguage === 'en' ||
      savedLanguage === 'si' ||
      savedLanguage === 'ta'
    ) {
      return savedLanguage
    }

    return 'en'
  })

  function setLanguage(newLanguage: Language) {
    setLanguageState(newLanguage)
    localStorage.setItem('chemgenuis-language', newLanguage)
  }

  function t(key: TranslationKey) {
    return translations[language][key]
  }

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error(
      'useLanguage must be used inside LanguageProvider'
    )
  }

  return context
}
