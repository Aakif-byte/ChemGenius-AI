
import { useState } from 'react'
import { Calculator, RotateCcw, CheckCircle2 } from 'lucide-react'
import { elements } from '../data/elements'
import { useLanguage } from '../i18n/LanguageContext'

interface AtomCount {
  [symbol: string]: number
}

interface CalculationRow {
  symbol: string
  name: string
  count: number
  atomicMass: number
  totalMass: number
}

interface CalculationResult {
  rows: CalculationRow[]
  total: number
}

const subscriptMap: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
}

const translations = {
  en: {
    eyebrow: 'CHEMISTRY CALCULATIONS',
    title: 'Molar Mass Calculator',
    description: 'Calculate the molar mass of chemical compounds instantly.',
    enterFormula: 'Enter Chemical Formula',
    placeholder: 'Example: H2O, NaCl, Ca(OH)2',
    help: 'Supports ordinary numbers, Unicode subscripts, parentheses and hydrate notation.',
    reset: 'Reset',
    completed: 'Calculation completed',
    result: 'CALCULATION RESULT',
    totalMolarMass: 'Total Molar Mass',
    breakdown: 'Element Breakdown',
    element: 'Element',
    atomCount: 'Atom Count',
    atomicMass: 'Atomic Mass (u)',
    contribution: 'Contribution',
    total: 'Total',
    steps: 'Calculation Steps',
    enterFormulaError: 'Enter a chemical formula.',
    invalidHydrate: 'Invalid hydrate formula.',
    invalidFormula: 'Invalid chemical formula.',
    invalidMultiplier: 'Invalid hydrate multiplier or formula.',
    invalidSymbol: 'Invalid element symbol or chemical formula.',
    unexpectedBracket: 'Unexpected closing bracket.',
    emptyParentheses: 'Empty parentheses are not valid.',
    invalidAtomMultiplier: 'Invalid atom multiplier.',
    missingBracket: 'Missing closing bracket.',
    elementNotFound: 'Element was not found.',
    massUnavailable: 'Atomic mass unavailable for',
    failed: 'Calculation failed.',
  },

  si: {
    eyebrow: 'රසායනික ගණනය කිරීම්',
    title: 'මවුලික ස්කන්ධ ගණකය',
    description: 'රසායනික සංයෝගවල මවුලික ස්කන්ධය ක්ෂණිකව ගණනය කරන්න.',
    enterFormula: 'රසායනික සූත්‍රය ඇතුළත් කරන්න',
    placeholder: 'උදාහරණය: H2O, NaCl, Ca(OH)2',
    help: 'සාමාන්‍ය සංඛ්‍යා, Unicode උපලේඛන සංඛ්‍යා, වරහන් සහ හයිඩ්‍රේට් සටහන් සඳහා සහය දක්වයි.',
    reset: 'යළි සකසන්න',
    completed: 'ගණනය කිරීම සම්පූර්ණයි',
    result: 'ගණනය කිරීමේ ප්‍රතිඵලය',
    totalMolarMass: 'මුළු මවුලික ස්කන්ධය',
    breakdown: 'මූලද්‍රව්‍ය විස්තර',
    element: 'මූලද්‍රව්‍යය',
    atomCount: 'පරමාණු ගණන',
    atomicMass: 'පරමාණුක ස්කන්ධය (u)',
    contribution: 'ස්කන්ධ දායකත්වය',
    total: 'එකතුව',
    steps: 'ගණනය කිරීමේ පියවර',
    enterFormulaError: 'රසායනික සූත්‍රයක් ඇතුළත් කරන්න.',
    invalidHydrate: 'හයිඩ්‍රේට් සූත්‍රය වැරදිය.',
    invalidFormula: 'රසායනික සූත්‍රය වැරදිය.',
    invalidMultiplier: 'හයිඩ්‍රේට් ගුණකය හෝ සූත්‍රය වැරදිය.',
    invalidSymbol: 'මූලද්‍රව්‍ය සංකේතය හෝ රසායනික සූත්‍රය වැරදිය.',
    unexpectedBracket: 'අනපේක්ෂිත වසා ඇති වරහනකි.',
    emptyParentheses: 'හිස් වරහන් භාවිතා කළ නොහැක.',
    invalidAtomMultiplier: 'පරමාණු ගුණකය වැරදිය.',
    missingBracket: 'වසා දැමිය යුතු වරහනක් අස්ථානගත වී ඇත.',
    elementNotFound: 'මූලද්‍රව්‍යය සොයාගත නොහැකි විය.',
    massUnavailable: 'පරමාණුක ස්කන්ධය ලබාගත නොහැක:',
    failed: 'ගණනය කිරීම අසාර්ථක විය.',
  },

  ta: {
    eyebrow: 'வேதியியல் கணக்கீடுகள்',
    title: 'மோலார் நிறை கணிப்பான்',
    description: 'வேதியியல் சேர்மங்களின் மோலார் நிறையை உடனடியாகக் கணக்கிடுங்கள்.',
    enterFormula: 'வேதியியல் வாய்ப்பாட்டை உள்ளிடுங்கள்',
    placeholder: 'உதாரணம்: H2O, NaCl, Ca(OH)2',
    help: 'சாதாரண எண்கள், Unicode கீழ்க்குறி எண்கள், அடைப்புக்குறிகள் மற்றும் நீரேற்று குறியீடுகளுக்கு ஆதரவு உள்ளது.',
    reset: 'மீட்டமை',
    completed: 'கணக்கீடு நிறைவடைந்தது',
    result: 'கணக்கீட்டு முடிவு',
    totalMolarMass: 'மொத்த மோலார் நிறை',
    breakdown: 'தனிமங்களின் விவரம்',
    element: 'தனிமம்',
    atomCount: 'அணுக்களின் எண்ணிக்கை',
    atomicMass: 'அணுநிறை (u)',
    contribution: 'நிறைப் பங்களிப்பு',
    total: 'மொத்தம்',
    steps: 'கணக்கீட்டுப் படிகள்',
    enterFormulaError: 'ஒரு வேதியியல் வாய்ப்பாட்டை உள்ளிடுங்கள்.',
    invalidHydrate: 'தவறான நீரேற்று வாய்ப்பாடு.',
    invalidFormula: 'தவறான வேதியியல் வாய்ப்பாடு.',
    invalidMultiplier: 'தவறான நீரேற்று பெருக்கி அல்லது வாய்ப்பாடு.',
    invalidSymbol: 'தவறான தனிமக் குறியீடு அல்லது வேதியியல் வாய்ப்பாடு.',
    unexpectedBracket: 'எதிர்பாராத மூடும் அடைப்புக்குறி.',
    emptyParentheses: 'வெற்று அடைப்புக்குறிகளைப் பயன்படுத்த முடியாது.',
    invalidAtomMultiplier: 'தவறான அணுப் பெருக்கி.',
    missingBracket: 'மூடும் அடைப்புக்குறி இல்லை.',
    elementNotFound: 'தனிமத்தைக் கண்டறிய முடியவில்லை.',
    massUnavailable: 'அணுநிறை கிடைக்கவில்லை:',
    failed: 'கணக்கீடு தோல்வியடைந்தது.',
  },
}

function normalizeFormula(formula: string): string {
  return formula
    .replace(/\s/g, '')
    .replace(/[₀-₉]/g, (digit) => subscriptMap[digit] ?? digit)
    .replace(/⋅/g, '·')
}

function parseFormula(formula: string): AtomCount {
  const totalCounts: AtomCount = {}
  const components = formula.split(/[·.]/)

  if (components.some((component) => !component)) {
    throw new Error('Invalid hydrate formula.')
  }

  for (const component of components) {
    const match = component.match(/^(\d+)?(.*)$/)

    if (!match) {
      throw new Error('Invalid chemical formula.')
    }

    const componentMultiplier = Number(match[1] || 1)
    const componentFormula = match[2]

    if (
      !Number.isSafeInteger(componentMultiplier) ||
      componentMultiplier < 1 ||
      !componentFormula
    ) {
      throw new Error('Invalid hydrate multiplier or formula.')
    }

    const matchedTokens = componentFormula.match(/[A-Z][a-z]?|\d+|[()]/g)

	if (!matchedTokens || matchedTokens.join('') !== componentFormula) {
  	throw new Error('Invalid element symbol or chemical formula.')
	}	

const tokens: string[] = matchedTokens

    let position = 0

    function parseGroup(expectClosing = false): AtomCount {
      const counts: AtomCount = {}

      while (position < tokens.length) {
        const token = tokens[position]

        if (token === ')') {
          if (!expectClosing) {
            throw new Error('Unexpected closing bracket.')
          }

          position++
          return counts
        }

        if (token === '(') {
          position++

          const nested = parseGroup(true)

          if (Object.keys(nested).length === 0) {
            throw new Error('Empty parentheses are not valid.')
          }

          const multiplier =
            /^\d+$/.test(tokens[position] ?? '')
              ? Number(tokens[position++])
              : 1

          if (!Number.isSafeInteger(multiplier) || multiplier < 1) {
            throw new Error('Invalid atom multiplier.')
          }

          for (const [symbol, count] of Object.entries(nested)) {
            counts[symbol] =
              (counts[symbol] || 0) + count * multiplier
          }

          continue
        }

        if (/^[A-Z][a-z]?$/.test(token)) {
          position++

          const multiplier =
            /^\d+$/.test(tokens[position] ?? '')
              ? Number(tokens[position++])
              : 1

          if (!Number.isSafeInteger(multiplier) || multiplier < 1) {
            throw new Error('Invalid atom multiplier.')
          }

          counts[token] = (counts[token] || 0) + multiplier
          continue
        }

        throw new Error('Invalid chemical formula.')
      }

      if (expectClosing) {
        throw new Error('Missing closing bracket.')
      }

      return counts
    }

    const componentCounts = parseGroup()

    if (Object.keys(componentCounts).length === 0) {
      throw new Error('Invalid chemical formula.')
    }

    for (const [symbol, count] of Object.entries(componentCounts)) {
      totalCounts[symbol] =
        (totalCounts[symbol] || 0) + count * componentMultiplier
    }
  }

  return totalCounts
}

function calculateMolarMass(formula: string): CalculationResult {
  const cleanFormula = normalizeFormula(formula)

  if (!cleanFormula) {
    throw new Error('Enter a chemical formula.')
  }

  const atomCounts = parseFormula(cleanFormula)

  const rows: CalculationRow[] = Object.entries(atomCounts).map(
    ([symbol, count]) => {
      const element = elements.find(
        (item) => item.symbol === symbol
      )

      if (!element) {
        throw new Error(`Element "${symbol}" was not found.`)
      }

      const atomicMass = Number(element.mass)

      if (!Number.isFinite(atomicMass) || atomicMass <= 0) {
        throw new Error(`Atomic mass unavailable for ${symbol}.`)
      }

      return {
        symbol,
        name: element.name,
        count,
        atomicMass,
        totalMass: count * atomicMass,
      }
    }
  )

  const total = rows.reduce(
    (sum, row) => sum + row.totalMass,
    0
  )

  return { rows, total }
}

function MolarMassCalculator() {
  const { language } = useLanguage()
  const t = translations[language]

  const [formula, setFormula] = useState('H2O')

  const [result, setResult] = useState<CalculationResult | null>(() => {
    try {
      return calculateMolarMass('H2O')
    } catch {
      return null
    }
  })

  const [error, setError] = useState('')

  const translateError = (message: string) => {
    const errorMap: Record<string, string> = {
      'Enter a chemical formula.': t.enterFormulaError,
      'Invalid hydrate formula.': t.invalidHydrate,
      'Invalid chemical formula.': t.invalidFormula,
      'Invalid hydrate multiplier or formula.': t.invalidMultiplier,
      'Invalid element symbol or chemical formula.': t.invalidSymbol,
      'Unexpected closing bracket.': t.unexpectedBracket,
      'Empty parentheses are not valid.': t.emptyParentheses,
      'Invalid atom multiplier.': t.invalidAtomMultiplier,
      'Missing closing bracket.': t.missingBracket,
      'Calculation failed.': t.failed,
    }

    if (message.startsWith('Element "')) {
      const symbol = message.match(/"([^"]+)"/)?.[1] || ''
      return `${t.elementNotFound} (${symbol})`
    }

    if (message.startsWith('Atomic mass unavailable for')) {
      const symbol = message.split('for ')[1] || ''
      return `${t.massUnavailable} ${symbol}`
    }

    return errorMap[message] || message
  }

  const handleFormulaChange = (value: string) => {
    setFormula(value)

    if (!value.trim()) {
      setResult(null)
      setError('')
      return
    }

    try {
      const calculation = calculateMolarMass(value)
      setResult(calculation)
      setError('')
    } catch (err) {
      setResult(null)
      setError(
        translateError(
          err instanceof Error ? err.message : 'Calculation failed.'
        )
      )
    }
  }

  const reset = () => {
    setFormula('')
    setResult(null)
    setError('')
  }

  return (
    <section className="molar-calculator">
      <div className="molar-heading">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
          <p>{t.description}</p>
        </div>

        <Calculator size={38} />
      </div>

      <label htmlFor="molar-formula">
        {t.enterFormula}
      </label>

      <div className="molar-input-row">
        <input
          id="molar-formula"
          value={formula}
          onChange={(event) => handleFormulaChange(event.target.value)}
          placeholder={t.placeholder}
        />
      </div>

      <p className="molar-help">{t.help}</p>

      <div className="molar-actions">
        <button className="molar-reset" onClick={reset}>
          <RotateCcw size={16} />
          {t.reset}
        </button>
      </div>

      {error && (
        <div className="molar-error">
          {error}
        </div>
      )}

      {result && (
        <div className="molar-result">
          <div className="molar-success">
            <CheckCircle2 size={19} />
            {t.completed}
          </div>

          <p className="eyebrow">{t.result}</p>

          <h3>{formula}</h3>

          <div className="molar-total">
            <span>{t.totalMolarMass}</span>
            <strong>{result.total.toFixed(3)} g/mol</strong>
          </div>

          <h4>{t.breakdown}</h4>

          <div className="molar-table-wrapper">
            <table className="molar-table">
              <thead>
                <tr>
                  <th>{t.element}</th>
                  <th>{t.atomCount}</th>
                  <th>{t.atomicMass}</th>
                  <th>{t.contribution}</th>
                </tr>
              </thead>

              <tbody>
                {result.rows.map((row) => (
                  <tr key={row.symbol}>
                    <td>
                      <strong>{row.symbol}</strong> ({row.name})
                    </td>
                    <td>{row.count}</td>
                    <td>{row.atomicMass}</td>
                    <td>{row.totalMass.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>

              <tfoot>
                <tr>
                  <td colSpan={3}>{t.total}</td>
                  <td>{result.total.toFixed(3)} g/mol</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="molar-explanation">
            <h4>{t.steps}</h4>

            {result.rows.map((row) => (
              <p key={row.symbol}>
                {row.symbol}: {row.count} × {row.atomicMass} ={' '}
                {row.totalMass.toFixed(3)}
              </p>
            ))}

            <strong>
              {t.total} = {result.total.toFixed(3)} g/mol
            </strong>
          </div>
        </div>
      )}
    </section>
  )
}

export default MolarMassCalculator
