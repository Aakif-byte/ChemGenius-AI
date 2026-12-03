
import { useState } from 'react'
import { Search, Atom, FlaskConical, BookOpen } from 'lucide-react'

import { elements, type Element } from './data/elements'

import AtomicVisualizer from './components/AtomicVisualizer'
import TrendsExplorer from './components/TrendsExplorer'
import ElementComparison from './components/ElementComparison'
import IonicCompoundBuilder from './components/IonicCompoundBuilder'
import EquationBalancer from './components/EquationBalancer'
import MolarMassCalculator from './components/MolarMassCalculator'
import MoleConceptCalculator from './components/MoleConceptCalculator'
import MolecularStudio from './components/MolecularStudio'
import MoleculeBuilder from './components/MoleculeBuilder'
import VSEPRExplorer from './components/VSEPRExplorer'
import NavBar from './components/NavBar'

import { LanguageProvider, useLanguage } from './i18n/LanguageContext'
import type { TranslationKey } from './i18n/translations'

import './App.css'

// Category translation keys
const categoryTranslations: Record<string, TranslationKey> = {
  'alkali-metal': 'alkaliMetal',
  'alkaline-earth': 'alkalineEarth',
  'transition-metal': 'transitionMetal',
  'post-transition': 'postTransition',
  metalloid: 'metalloid',
  nonmetal: 'nonmetal',
  halogen: 'halogen',
  'noble-gas': 'nobleGas',
  lanthanide: 'lanthanide',
  actinide: 'actinide',
}

const categories = [
  'alkali-metal',
  'alkaline-earth',
  'transition-metal',
  'post-transition',
  'metalloid',
  'nonmetal',
  'halogen',
  'noble-gas',
  'lanthanide',
  'actinide',
]

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  )
}

function AppContent() {
  const { t } = useLanguage()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [selected, setSelected] = useState<Element>(elements[0])

  // Filter elements
  const filteredElements = elements.filter((element) => {
    const matchesSearch =
      element.name.toLowerCase().includes(search.toLowerCase()) ||
      element.symbol.toLowerCase().includes(search.toLowerCase()) ||
      String(element.number).includes(search)

    const matchesCategory =
      category === 'all' || element.category === category

    return matchesSearch && matchesCategory
  })

  return (
    <main className="app">

      {/* Navigation Bar */}
      <NavBar />

      {/* Header */}
      <header className="topbar" id="home">
        <div className="brand">
          <Atom size={30} />

          <div>
            <h1>{t('appName')}</h1>
            <p>{t('tagline')}</p>
          </div>
        </div>

        <div className="header-tag">
          {t('alChemistry')}
        </div>
      </header>

      {/* Welcome Section */}
      <section className="welcome">
        <div>
          <p className="eyebrow">
            {t('exploreElements')}
          </p>

          <h2>
            {t('welcomeTitle')}
          </h2>

          <p>
            {t('welcomeDescription')}
          </p>
        </div>

        <Atom className="hero-atom" size={100} />
      </section>

      {/* Periodic Table */}
      <section className="content" id="periodic-table">

        <div className="table-section">

          {/* Section Heading */}
          <div className="section-heading">

            <div>
              <h2>{t('periodicTable')}</h2>

              <p>
                {filteredElements.length} {t('elementsDisplayed')}
              </p>
            </div>

            {/* Search and Category Filters */}
            <div className="table-controls">

              <div className="search-box">
                <Search size={18} />

                <input
                  placeholder={t('searchPlaceholder')}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="all">
                  {t('allCategories')}
                </option>

                {categories.map((categoryKey) => (
                  <option key={categoryKey} value={categoryKey}>
                    {t(categoryTranslations[categoryKey])}
                  </option>
                ))}
              </select>

            </div>
          </div>

          {/* Periodic Table Grid */}
          <div className="table-scroll">
            <div className="periodic-grid">

              {filteredElements.map((element) => (
                <button
                  key={element.number}
                  className={`element ${element.category} ${
                    selected.number === element.number ? 'selected' : ''
                  }`}
                  style={{
                    gridColumn: element.column,
                    gridRow: element.row,
                  }}
                  onClick={() => setSelected(element)}
                  title={`${element.name} (${element.symbol})`}
                >
                  <span className="atomic-number">
                    {element.number}
                  </span>

                  <strong>{element.symbol}</strong>

                  <span className="element-name">
                    {element.name}
                  </span>
                </button>
              ))}

            </div>
          </div>

          {/* Periodic Table Legend */}
          <div className="legend">

            {categories.map((categoryKey) => (
              <span key={categoryKey} className="legend-item">
                <i className={categoryKey} />

                {t(categoryTranslations[categoryKey])}
              </span>
            ))}

          </div>

          {/* Dataset Credit */}
          <p className="dataset-credit">
            Element data: Periodic-Table-JSON / staticdata.dev · CC BY-SA 3.0
          </p>

        </div>

        {/* Element Details */}
        <aside className="detail-panel">

          <div className="detail-top">
            <span>{t('elementDetails')}</span>
            <FlaskConical size={20} />
          </div>

          {/* Selected Element */}
          <div className={`large-element ${selected.category}`}>
            <span>{selected.number}</span>
            <strong>{selected.symbol}</strong>
            <p>{selected.name}</p>
          </div>

          <h2>{selected.name}</h2>

          <p className="detail-description">
            {t(categoryTranslations[selected.category])}
          </p>

          {/* Element Properties */}
          <div className="property">
            <span>{t('atomicNumber')}</span>
            <strong>{selected.number}</strong>
          </div>

          <div className="property">
            <span>{t('atomicMass')}</span>
            <strong>{selected.mass} u</strong>
          </div>

          <div className="property">
            <span>{t('group')}</span>
            <strong>{selected.group}</strong>
          </div>

          <div className="property">
            <span>{t('period')}</span>
            <strong>{selected.period}</strong>
          </div>

          <div className="property">
            <span>{t('state')}</span>
            <strong>{selected.phase}</strong>
          </div>

          <div className="configuration">
            <span>{t('electronConfiguration')}</span>
            <strong>{selected.configuration}</strong>
          </div>

          {/* Atomic Visualizer */}
          <AtomicVisualizer
            atomicNumber={selected.number}
            atomicMass={selected.mass}
            elementName={selected.name}
          />

          {/* Explore Chemistry Button */}
          <button className="learn-button">
            <BookOpen size={17} />
            {t('exploreChemistry')}
          </button>

        </aside>

      </section>

      {/* Periodic Trends */}
      <section id="trends">
        <TrendsExplorer elements={elements} />
      </section>

      {/* Element Comparison */}
      <section id="comparison">
        <ElementComparison elements={elements} />
      </section>

      {/* Ionic Compound Builder */}
      <section id="ionic-builder">
        <IonicCompoundBuilder />
      </section>

      {/* Chemical Equation Balancer */}
      <section id="equation-balancer">
        <EquationBalancer />
      </section>

      {/* Chemistry Calculators */}
      <section id="calculators">

        <MolarMassCalculator />

        <MoleConceptCalculator />

      </section>

      {/* Molecular Studio */}
      <section id="molecular-studio">
        <MolecularStudio />

        <MoleculeBuilder />
      </section>

      {/* VSEPR Explorer */}
      <section id="vsepr-explorer">
        <VSEPRExplorer />
      </section>

      {/* Footer */}
      <footer>
        <p>{t('footer')}</p>
      </footer>

    </main>
  )
}

export default App
