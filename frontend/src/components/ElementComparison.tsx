
import { useState } from 'react'
import { ArrowLeftRight, GitCompareArrows } from 'lucide-react'

import type { Element } from '../data/elements'
import { useLanguage } from '../i18n/LanguageContext'

interface Props {
  elements: Element[]
}

const translations = {
  en: {
    eyebrow: 'ANALYSE THE ELEMENTS',
    title: 'Element Comparison',
    subtitle: 'Compare the properties of two chemical elements.',
    firstElement: 'First Element',
    secondElement: 'Second Element',
    swap: 'Swap elements',
    property: 'Property',
    atomicNumber: 'Atomic Number',
    atomicMass: 'Atomic Mass',
    protons: 'Protons',
    electrons: 'Electrons (neutral atom)',
    neutrons: 'Estimated Neutrons',
    group: 'Group',
    period: 'Period',
    category: 'Category',
    state: 'State at Room Temperature',
    configuration: 'Electron Configuration',
    atomicRadius: 'Atomic Radius',
    electronegativity: 'Electronegativity',
    ionizationEnergy: 'Ionization Energy',
    electronAffinity: 'Electron Affinity',
    notAvailable: 'Not available',
    note: 'Note',
    noteText:
      'Neutron counts are estimates calculated using the rounded atomic mass. Actual neutron counts depend on the isotope. Trend values and their units depend on the supplied dataset.',
    unavailable: 'Element data is not available.',
    categories: {
      'alkali-metal': 'Alkali metal',
      'alkaline-earth': 'Alkaline earth metal',
      'transition-metal': 'Transition metal',
      'post-transition': 'Post-transition metal',
      metalloid: 'Metalloid',
      nonmetal: 'Nonmetal',
      halogen: 'Halogen',
      'noble-gas': 'Noble gas',
      lanthanide: 'Lanthanide',
      actinide: 'Actinide',
    },
    phases: {
      solid: 'Solid',
      liquid: 'Liquid',
      gas: 'Gas',
      unknown: 'Unknown',
    },
  },

  si: {
    eyebrow: 'මූලද්‍රව්‍ය විශ්ලේෂණය',
    title: 'මූලද්‍රව්‍ය සැසඳීම',
    subtitle: 'රසායනික මූලද්‍රව්‍ය දෙකක ගුණාංග සසඳන්න.',
    firstElement: 'පළමු මූලද්‍රව්‍යය',
    secondElement: 'දෙවන මූලද්‍රව්‍යය',
    swap: 'මූලද්‍රව්‍ය මාරු කරන්න',
    property: 'ගුණය',
    atomicNumber: 'පරමාණුක අංකය',
    atomicMass: 'පරමාණුක ස්කන්ධය',
    protons: 'ප්‍රෝටෝන',
    electrons: 'ඉලෙක්ට්‍රෝන (උදාසීන පරමාණුව)',
    neutrons: 'ඇස්තමේන්තුගත නියුට්‍රෝන',
    group: 'කාණ්ඩය',
    period: 'ආවර්තය',
    category: 'කාණ්ඩ වර්ගය',
    state: 'කාමර උෂ්ණත්වයේ පවතින තත්ත්වය',
    configuration: 'ඉලෙක්ට්‍රෝන වින්‍යාසය',
    atomicRadius: 'පරමාණුක අරය',
    electronegativity: 'විද්‍යුත් ඍණතාව',
    ionizationEnergy: 'අයනීකරණ ශක්තිය',
    electronAffinity: 'ඉලෙක්ට්‍රෝන සහුලතාව',
    notAvailable: 'ලබා ගත නොහැක',
    note: 'සටහන',
    noteText:
      'නියුට්‍රෝන ගණන ආසන්නතම පූර්ණ සංඛ්‍යාවට වට කළ පරමාණුක ස්කන්ධය භාවිතයෙන් ගණනය කරන ඇස්තමේන්තුවකි. සැබෑ නියුට්‍රෝන ගණන සමස්ථානිකය අනුව වෙනස් වේ. ප්‍රවණතා අගයන් සහ ඒවායේ ඒකක සපයා ඇති දත්ත කට්ටලය මත රඳා පවතී.',
    unavailable: 'මූලද්‍රව්‍ය දත්ත ලබා ගත නොහැක.',
    categories: {
      'alkali-metal': 'ක්ෂාර ලෝහ',
      'alkaline-earth': 'ක්ෂාරීය පෘථිවි ලෝහ',
      'transition-metal': 'සංක්‍රාන්ති ලෝහ',
      'post-transition': 'පශ්චාත් සංක්‍රාන්ති ලෝහ',
      metalloid: 'අර්ධ ලෝහ',
      nonmetal: 'අලෝහ',
      halogen: 'හැලජන',
      'noble-gas': 'උච්ච වායු',
      lanthanide: 'ලැන්තනයිඩ්',
      actinide: 'ඇක්ටිනයිඩ්',
    },
    phases: {
      solid: 'ඝන',
      liquid: 'ද්‍රව',
      gas: 'වායු',
      unknown: 'නොදනී',
    },
  },

  ta: {
    eyebrow: 'தனிமங்களைப் பகுப்பாய்வு செய்யுங்கள்',
    title: 'தனிம ஒப்பீடு',
    subtitle: 'இரண்டு இரசாயனத் தனிமங்களின் பண்புகளை ஒப்பிடுங்கள்.',
    firstElement: 'முதல் தனிமம்',
    secondElement: 'இரண்டாவது தனிமம்',
    swap: 'தனிமங்களை மாற்றவும்',
    property: 'பண்பு',
    atomicNumber: 'அணு எண்',
    atomicMass: 'அணுத் திணிவு',
    protons: 'புரோட்டான்கள்',
    electrons: 'எலக்ட்ரான்கள் (நடுநிலை அணு)',
    neutrons: 'மதிப்பிடப்பட்ட நியூட்ரான்கள்',
    group: 'தொகுதி',
    period: 'தொடர்',
    category: 'வகை',
    state: 'அறை வெப்பநிலையில் உள்ள நிலை',
    configuration: 'எலக்ட்ரான் அமைப்பு',
    atomicRadius: 'அணு ஆரம்',
    electronegativity: 'எதிர்மின்னற்பற்று',
    ionizationEnergy: 'அயனாக்கல் ஆற்றல்',
    electronAffinity: 'எலக்ட்ரான் நாட்டம்',
    notAvailable: 'கிடைக்கவில்லை',
    note: 'குறிப்பு',
    noteText:
      'நியூட்ரான்களின் எண்ணிக்கை வட்டமிடப்பட்ட அணுத் திணிவைப் பயன்படுத்திக் கணக்கிடப்பட்ட மதிப்பீடாகும். உண்மையான நியூட்ரான் எண்ணிக்கை ஐசோடோப்பைப் பொறுத்து மாறுபடும். போக்கு மதிப்புகளும் அவற்றின் அலகுகளும் வழங்கப்பட்ட தரவுத்தொகுப்பைப் பொறுத்தது.',
    unavailable: 'தனிமத் தரவு கிடைக்கவில்லை.',
    categories: {
      'alkali-metal': 'கார உலோகம்',
      'alkaline-earth': 'கார மண் உலோகம்',
      'transition-metal': 'இடைநிலை உலோகம்',
      'post-transition': 'பிந்தைய இடைநிலை உலோகம்',
      metalloid: 'உலோகப்போலி',
      nonmetal: 'அலோகம்',
      halogen: 'ஆலசன்',
      'noble-gas': 'மந்த வாயு',
      lanthanide: 'லாந்தனைடு',
      actinide: 'ஆக்டினைடு',
    },
    phases: {
      solid: 'திண்மம்',
      liquid: 'திரவம்',
      gas: 'வாயு',
      unknown: 'தெரியவில்லை',
    },
  },
}

function ElementComparison({ elements }: Props) {
  const { language } = useLanguage()
  const text = translations[language]

  const [firstNumber, setFirstNumber] = useState(6)
  const [secondNumber, setSecondNumber] = useState(8)

  const firstElement =
    elements.find((element) => element.number === firstNumber) ?? elements[0]

  const secondElement =
    elements.find((element) => element.number === secondNumber) ?? elements[1]

  if (!firstElement || !secondElement) {
    return <p>{text.unavailable}</p>
  }

  const getNeutrons = (element: Element) =>
    Math.round(Number(element.mass)) - element.number

  const formatValue = (value: number | null) =>
    value === null ? text.notAvailable : value

  const getCategory = (category: string) =>
    text.categories[category as keyof typeof text.categories] ?? category

  const getPhase = (phase: string) =>
    text.phases[phase.toLowerCase() as keyof typeof text.phases] ?? phase

  const comparisonRows = [
    {
      label: text.atomicNumber,
      first: firstElement.number,
      second: secondElement.number,
    },
    {
      label: text.atomicMass,
      first: `${firstElement.mass} u`,
      second: `${secondElement.mass} u`,
    },
    {
      label: text.protons,
      first: firstElement.number,
      second: secondElement.number,
    },
    {
      label: text.electrons,
      first: firstElement.number,
      second: secondElement.number,
    },
    {
      label: text.neutrons,
      first: getNeutrons(firstElement),
      second: getNeutrons(secondElement),
    },
    {
      label: text.group,
      first: firstElement.group,
      second: secondElement.group,
    },
    {
      label: text.period,
      first: firstElement.period,
      second: secondElement.period,
    },
    {
      label: text.category,
      first: getCategory(firstElement.category),
      second: getCategory(secondElement.category),
    },
    {
      label: text.state,
      first: getPhase(firstElement.phase),
      second: getPhase(secondElement.phase),
    },
    {
      label: text.configuration,
      first: firstElement.configuration,
      second: secondElement.configuration,
    },
    {
      label: text.atomicRadius,
      first: formatValue(firstElement.atomicRadius),
      second: formatValue(secondElement.atomicRadius),
    },
    {
      label: text.electronegativity,
      first: formatValue(firstElement.electronegativity),
      second: formatValue(secondElement.electronegativity),
    },
    {
      label: text.ionizationEnergy,
      first: formatValue(firstElement.ionizationEnergy),
      second: formatValue(secondElement.ionizationEnergy),
    },
    {
      label: text.electronAffinity,
      first: formatValue(firstElement.electronAffinity),
      second: formatValue(secondElement.electronAffinity),
    },
  ]

  const swapElements = () => {
    setFirstNumber(secondNumber)
    setSecondNumber(firstNumber)
  }

  return (
    <section className="comparison-section">

      {/* Header */}
      <div className="comparison-heading">
        <div>
          <p className="eyebrow">{text.eyebrow}</p>
          <h2>{text.title}</h2>
          <p>{text.subtitle}</p>
        </div>

        <GitCompareArrows size={38} />
      </div>

      {/* Element Selectors */}
      <div className="comparison-selectors">

        <div className="comparison-selector">
          <label>{text.firstElement}</label>

          <select
            value={firstNumber}
            onChange={(event) =>
              setFirstNumber(Number(event.target.value))
            }
          >
            {elements.map((element) => (
              <option key={element.number} value={element.number}>
                {element.number}. {element.name} ({element.symbol})
              </option>
            ))}
          </select>
        </div>

        <button
          className="swap-button"
          onClick={swapElements}
          title={text.swap}
          aria-label={text.swap}
        >
          <ArrowLeftRight size={20} />
        </button>

        <div className="comparison-selector">
          <label>{text.secondElement}</label>

          <select
            value={secondNumber}
            onChange={(event) =>
              setSecondNumber(Number(event.target.value))
            }
          >
            {elements.map((element) => (
              <option key={element.number} value={element.number}>
                {element.number}. {element.name} ({element.symbol})
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* Selected Elements */}
      <div className="comparison-elements">
        {[firstElement, secondElement].map((element) => (
          <div
            key={element.number}
            className={`comparison-element ${element.category}`}
          >
            <span>{element.number}</span>
            <strong>{element.symbol}</strong>
            <h3>{element.name}</h3>
            <p>{getCategory(element.category)}</p>
          </div>
        ))}
      </div>

      {/* Comparison Table */}
      <div className="comparison-table-wrapper">
        <table className="comparison-table">

          <thead>
            <tr>
              <th>{text.property}</th>
              <th>{firstElement.symbol}</th>
              <th>{secondElement.symbol}</th>
            </tr>
          </thead>

          <tbody>
            {comparisonRows.map((row) => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <td>{row.first}</td>
                <td>{row.second}</td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

      {/* Note */}
      <p className="comparison-note">
        <strong>{text.note}:</strong> {text.noteText}
      </p>

    </section>
  )
}

export default ElementComparison
