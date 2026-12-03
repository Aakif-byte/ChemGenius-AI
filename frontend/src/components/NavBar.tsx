
import { useState } from 'react'
import { Atom, ChevronDown } from 'lucide-react'

import { useLanguage } from '../i18n/LanguageContext'
import type { Language } from '../i18n/translations'

const navItems = [
  { key: 'home', id: 'home' },
  { key: 'periodicTable', id: 'periodic-table' },
  { key: 'periodicTrends', id: 'trends' },
  { key: 'comparison', id: 'comparison' },
  { key: 'molecularStudio', id: 'molecular-studio' },
  { key: 'vseprExplorer', id: 'vsepr-explorer' },
  { key: 'calculators', id: 'calculators' },
] as const

export default function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)

  const { language, setLanguage, t } = useLanguage()

  const languages: {
    code: Language
    label: string
    flag: string
  }[] = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'si', label: 'සිංහල', flag: '🇱🇰' },
    { code: 'ta', label: 'தமிழ்', flag: '🇱🇰' },
  ]

  const currentLanguage = languages.find(
    (item) => item.code === language
  )!

  function navigateTo(id: string) {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })

    setMenuOpen(false)
  }

  function handleLanguageChange(value: Language) {
    setLanguage(value)
    setLanguageOpen(false)
    setMenuOpen(false)
  }

  return (
    <header className="chem-navbar">
      <div className="chem-navbar-inner">

        {/* Logo */}
        <button
          className="chem-brand"
          onClick={() => navigateTo('home')}
          aria-label="ChemGenius AI home"
        >
          <span className="chem-logo">
            <Atom size={25} />
          </span>

          <span className="chem-brand-text">
            <strong>ChemGenius</strong>
            <small>AI CHEMISTRY LAB</small>
          </span>
        </button>

        {/* Desktop Navigation */}
        <nav className="chem-nav-links">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigateTo(item.id)}
              className="chem-nav-link"
            >
              {t(item.key)}
            </button>
          ))}
        </nav>

        {/* Right Side */}
        <div className="chem-nav-right">

          {/* Language Selector */}
          <div className="language-dropdown">
            <button
              className="language-trigger"
              onClick={() => setLanguageOpen(!languageOpen)}
              aria-label={t('language')}
              aria-expanded={languageOpen}
            >
              <span>{currentLanguage.flag}</span>
              <span>{currentLanguage.label}</span>
              <ChevronDown
                size={15}
                className={languageOpen ? 'rotated' : ''}
              />
            </button>

            {languageOpen && (
              <div className="language-options">
                {languages.map((item) => (
                  <button
                    key={item.code}
                    className={
                      language === item.code
                        ? 'language-option active'
                        : 'language-option'
                    }
                    onClick={() => handleLanguageChange(item.code)}
                  >
                    <span>{item.flag}</span>
                    {item.label}

                    {language === item.code && (
                      <span className="language-check">✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Learning Status */}
          <span className="chem-status">
            <span />
            {t('learningLab')}
          </span>

          {/* Mobile Menu Button */}
          <button
            className="chem-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav className="chem-mobile-menu">

          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigateTo(item.id)}
            >
              {t(item.key)}
              <span>→</span>
            </button>
          ))}

          <div className="mobile-language-section">
            <p>{t('language')}</p>

            {languages.map((item) => (
              <button
                key={item.code}
                className={
                  language === item.code
                    ? 'mobile-language active'
                    : 'mobile-language'
                }
                onClick={() => handleLanguageChange(item.code)}
              >
                {item.flag} {item.label}
                {language === item.code && <span>✓</span>}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
