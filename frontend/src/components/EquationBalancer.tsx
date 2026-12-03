
import { useState } from 'react'
import { CheckCircle2, FlaskConical, RotateCcw } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

interface ParsedEquation {
  reactants: string[]
  products: string[]
}

interface AtomCounts {
  [element: string]: number
}

function parseFormula(formula: string): AtomCounts {
  const tokens = formula.match(/[A-Z][a-z]?|\d+|[()]/g)

  if (!tokens || tokens.join('') !== formula) {
    throw new Error(`Invalid chemical formula: ${formula}`)
  }

  const stack: AtomCounts[] = [{}]

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]

    if (token === '(') {
      stack.push({})
    } else if (token === ')') {
      const group = stack.pop()

      if (!group || stack.length === 0) {
        throw new Error('Invalid brackets in formula.')
      }

      const multiplier =
        /^\d+$/.test(tokens[i + 1] ?? '') ? Number(tokens[++i]) : 1

      for (const [element, count] of Object.entries(group)) {
        stack[stack.length - 1][element] =
          (stack[stack.length - 1][element] || 0) +
          count * multiplier
      }
    } else if (/^[A-Z][a-z]?$/.test(token)) {
      const multiplier =
        /^\d+$/.test(tokens[i + 1] ?? '') ? Number(tokens[++i]) : 1

      stack[stack.length - 1][token] =
        (stack[stack.length - 1][token] || 0) + multiplier
    } else {
      throw new Error('Unexpected number in formula.')
    }
  }

  if (stack.length !== 1) {
    throw new Error('Unclosed bracket in formula.')
  }

  return stack[0]
}

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b)
}

function determinant(matrix: number[][]): number {
  const n = matrix.length

  if (n === 1) return matrix[0][0]

  let result = 0

  for (let column = 0; column < n; column++) {
    const minor = matrix.slice(1).map((row) =>
      row.filter((_, index) => index !== column)
    )

    result +=
      (column % 2 === 0 ? 1 : -1) *
      matrix[0][column] *
      determinant(minor)
  }

  return result
}

function solveSystem(matrix: number[][], rhs: number[]): number[] | null {
  const det = determinant(matrix)

  if (det === 0) return null

  return matrix.map((_, column) => {
    const replaced = matrix.map((row, rowIndex) =>
      row.map((value, index) =>
        index === column ? rhs[rowIndex] : value
      )
    )

    return determinant(replaced) / det
  })
}

function balanceEquation(equation: string) {
  const normalized = equation
    .replace(/→|=/g, '->')
    .replace(/⇌|↔/g, '->')

  const sides = normalized.split('->')

  if (sides.length !== 2) {
    throw new Error('Use one reaction arrow, for example H2 + O2 -> H2O.')
  }

  const reactants = sides[0].split('+').map((item) => item.trim())
  const products = sides[1].split('+').map((item) => item.trim())

  if (
    reactants.length === 0 ||
    products.length === 0 ||
    [...reactants, ...products].some((item) => !item)
  ) {
    throw new Error('Please enter valid reactants and products.')
  }

  const formulas = [...reactants, ...products]

  if (formulas.length < 2 || formulas.length > 10) {
    throw new Error('Please enter between 2 and 10 chemical formulas.')
  }

  const atomMaps = formulas.map(parseFormula)
  const elementSet = [...new Set(atomMaps.flatMap(Object.keys))]

  const columnCount = formulas.length
  const rowCount = elementSet.length

  if (columnCount - 1 < rowCount) {
    throw new Error(
      'This equation needs a more advanced balancing method.'
    )
  }

  const matrix = elementSet.map((element) =>
    formulas.map((_, index) => {
      const count = atomMaps[index][element] || 0
      return index < reactants.length ? count : -count
    })
  )

  let solution: number[] | null = null

  for (let fixed = 0; fixed < columnCount; fixed++) {
    const remaining = Array.from(
      { length: columnCount },
      (_, index) => index
    ).filter((index) => index !== fixed)

    const reduced = matrix.map((row) =>
      remaining.map((index) => row[index])
    )

    const candidate = solveSystem(
      reduced,
      matrix.map((row) => -row[fixed])
    )

    if (candidate) {
      const full = Array(columnCount).fill(0)
      full[fixed] = 1

      remaining.forEach((index, position) => {
        full[index] = candidate[position]
      })

      if (full.every((value) => value > 0)) {
        solution = full
        break
      }
    }
  }

  if (!solution) {
    throw new Error(
      'Could not find a simple positive coefficient solution. Try another equation.'
    )
  }

  const scale = 1000000
  const integers = solution.map((value) => Math.round(value * scale))
  const divisor = integers.reduce(gcd)
  const coefficients = integers.map((value) => value / divisor)

  const balancedReactants = reactants.map(
    (formula, index) =>
      `${coefficients[index] === 1 ? '' : coefficients[index]}${formula}`
  )

  const balancedProducts = products.map((formula, index) => {
    const coefficient = coefficients[reactants.length + index]
    return `${coefficient === 1 ? '' : coefficient}${formula}`
  })

  return {
    reactants,
    products,
    coefficients,
    balancedEquation:
      balancedReactants.join(' + ') + ' → ' + balancedProducts.join(' + '),
    atomMaps,
    elementSet,
  }
}

const translations = {
  en: {
    eyebrow: 'CHEMICAL REACTIONS',
    title: 'Chemical Equation Balancer',
    description: 'Balance chemical equations using the conservation of atoms.',
    enterEquation: 'Enter your equation',
    placeholder: 'Example: H2 + O2 -> H2O',
    help: 'Use + between compounds and -> or → between the two sides. Use ordinary numbers for subscripts, e.g. H2O.',
    balance: 'Balance Equation',
    reset: 'Reset',
    success: 'Equation balanced',
    balancedEquation: 'Balanced Equation',
    verification: 'Atom Count Verification',
    element: 'Element',
    reactants: 'Reactants',
    products: 'Products',
    status: 'Status',
    balanced: '✓ Balanced',
    invalidFormula: 'Invalid chemical formula.',
    invalidBrackets: 'Invalid brackets in formula.',
    unexpectedNumber: 'Unexpected number in formula.',
    unclosedBracket: 'Unclosed bracket in formula.',
    useArrow: 'Use one reaction arrow, for example H2 + O2 -> H2O.',
    validSides: 'Please enter valid reactants and products.',
    formulaLimit: 'Please enter between 2 and 10 chemical formulas.',
    advanced: 'This equation needs a more advanced balancing method.',
    noSolution: 'Could not find a simple positive coefficient solution. Try another equation.',
    unable: 'Unable to balance equation.',
  },
  si: {
    eyebrow: 'රසායනික ප්‍රතික්‍රියා',
    title: 'රසායනික සමීකරණ තුලනය',
    description: 'පරමාණු සංරක්ෂණ මූලධර්මය භාවිතයෙන් රසායනික සමීකරණ තුලනය කරන්න.',
    enterEquation: 'ඔබගේ සමීකරණය ඇතුළත් කරන්න',
    placeholder: 'උදාහරණය: H2 + O2 -> H2O',
    help: 'සංයෝග අතර + භාවිතා කරන්න. දෙපස වෙන් කිරීමට -> හෝ → භාවිතා කරන්න. H2O වැනි සාමාන්‍ය සංඛ්‍යා භාවිතා කරන්න.',
    balance: 'සමීකරණය තුලනය කරන්න',
    reset: 'යළි සකසන්න',
    success: 'සමීකරණය තුලනය කර ඇත',
    balancedEquation: 'තුලනය කළ සමීකරණය',
    verification: 'පරමාණු ගණන තහවුරු කිරීම',
    element: 'මූලද්‍රව්‍යය',
    reactants: 'ප්‍රතික්‍රියක',
    products: 'නිෂ්පාදන',
    status: 'තත්ත්වය',
    balanced: '✓ තුලනය වී ඇත',
    invalidFormula: 'වලංගු නොවන රසායනික සූත්‍රයකි.',
    invalidBrackets: 'සූත්‍රයේ වරහන් වැරදිය.',
    unexpectedNumber: 'සූත්‍රයේ අනපේක්ෂිත සංඛ්‍යාවකි.',
    unclosedBracket: 'සූත්‍රයේ වරහනක් වසා නොමැත.',
    useArrow: 'එක් ප්‍රතික්‍රියා ඊතලයක් භාවිතා කරන්න. උදාහරණය: H2 + O2 -> H2O.',
    validSides: 'වලංගු ප්‍රතික්‍රියක සහ නිෂ්පාදන ඇතුළත් කරන්න.',
    formulaLimit: 'රසායනික සූත්‍ර 2ත් 10ත් අතර ප්‍රමාණයක් ඇතුළත් කරන්න.',
    advanced: 'මෙම සමීකරණය තුලනය කිරීමට වඩාත් උසස් ක්‍රමයක් අවශ්‍ය වේ.',
    noSolution: 'සරල ධන සංගුණක විසඳුමක් සොයාගත නොහැක. වෙනත් සමීකරණයක් උත්සාහ කරන්න.',
    unable: 'සමීකරණය තුලනය කළ නොහැක.',
  },
  ta: {
    eyebrow: 'வேதியியல் வினைகள்',
    title: 'வேதியியல் சமன்பாட்டுச் சமநிலையாக்கி',
    description: 'அணுக்களின் அழிவின்மை விதியைப் பயன்படுத்தி வேதியியல் சமன்பாடுகளைச் சமநிலையாக்குங்கள்.',
    enterEquation: 'உங்கள் சமன்பாட்டை உள்ளிடுங்கள்',
    placeholder: 'உதாரணம்: H2 + O2 -> H2O',
    help: 'சேர்மங்களுக்கு இடையில் + பயன்படுத்தவும். இரு பக்கங்களையும் பிரிக்க -> அல்லது → பயன்படுத்தவும். H2O போன்ற சாதாரண எண்களைப் பயன்படுத்தவும்.',
    balance: 'சமன்பாட்டைச் சமநிலையாக்கு',
    reset: 'மீட்டமை',
    success: 'சமன்பாடு சமநிலையாக்கப்பட்டது',
    balancedEquation: 'சமநிலையாக்கப்பட்ட சமன்பாடு',
    verification: 'அணுக்களின் எண்ணிக்கை சரிபார்ப்பு',
    element: 'தனிமம்',
    reactants: 'வினைபடு பொருட்கள்',
    products: 'வினைவிளை பொருட்கள்',
    status: 'நிலை',
    balanced: '✓ சமநிலையில் உள்ளது',
    invalidFormula: 'தவறான வேதியியல் வாய்ப்பாடு.',
    invalidBrackets: 'வாய்ப்பாட்டில் அடைப்புக்குறிகள் தவறாக உள்ளன.',
    unexpectedNumber: 'வாய்ப்பாட்டில் எதிர்பாராத எண் உள்ளது.',
    unclosedBracket: 'வாய்ப்பாட்டில் மூடப்படாத அடைப்புக்குறி உள்ளது.',
    useArrow: 'ஒரு வினை அம்புக்குறியைப் பயன்படுத்தவும். உதாரணம்: H2 + O2 -> H2O.',
    validSides: 'சரியான வினைபடு மற்றும் வினைவிளை பொருட்களை உள்ளிடுங்கள்.',
    formulaLimit: '2 முதல் 10 வரை வேதியியல் வாய்ப்பாடுகளை உள்ளிடுங்கள்.',
    advanced: 'இந்தச் சமன்பாட்டைச் சமநிலையாக்க மேம்பட்ட முறை தேவை.',
    noSolution: 'எளிய நேர்மறை குணகத் தீர்வைக் கண்டறிய முடியவில்லை. வேறு சமன்பாட்டை முயற்சிக்கவும்.',
    unable: 'சமன்பாட்டைச் சமநிலையாக்க முடியவில்லை.',
  },
}

function EquationBalancer() {
  const { language } = useLanguage()
  const t = translations[language]

  const [equation, setEquation] = useState('H2 + O2 -> H2O')
  const [result, setResult] = useState<ReturnType<typeof balanceEquation> | null>(null)
  const [error, setError] = useState('')

  const translateError = (message: string) => {
    const errorMap: Record<string, string> = {
      'Invalid brackets in formula.': t.invalidBrackets,
      'Unexpected number in formula.': t.unexpectedNumber,
      'Unclosed bracket in formula.': t.unclosedBracket,
      'Please enter valid reactants and products.': t.validSides,
      'This equation needs a more advanced balancing method.': t.advanced,
      'Could not find a simple positive coefficient solution. Try another equation.': t.noSolution,
      'Unable to balance equation.': t.unable,
    }

    if (message.startsWith('Invalid chemical formula:')) {
      return `${t.invalidFormula} ${message.split(': ')[1] || ''}`
    }

    if (message.startsWith('Use one reaction arrow')) return t.useArrow
    if (message.startsWith('Please enter between 2 and 10')) return t.formulaLimit

    return errorMap[message] || message
  }

  const handleBalance = () => {
    try {
      const balanced = balanceEquation(equation)
      setResult(balanced)
      setError('')
    } catch (err) {
      setResult(null)
      setError(
        translateError(
          err instanceof Error ? err.message : 'Unable to balance equation.'
        )
      )
    }
  }

  const reset = () => {
    setEquation('')
    setResult(null)
    setError('')
  }

  return (
    <section className="equation-balancer">
      <div className="equation-heading">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
          <p>{t.description}</p>
        </div>
        <FlaskConical size={38} />
      </div>

      <label htmlFor="chemical-equation">{t.enterEquation}</label>

      <input
        id="chemical-equation"
        value={equation}
        onChange={(event) => setEquation(event.target.value)}
        placeholder={t.placeholder}
      />

      <p className="equation-help">{t.help}</p>

      <div className="equation-actions">
        <button onClick={handleBalance}>
          {t.balance}
        </button>

        <button className="equation-reset" onClick={reset}>
          <RotateCcw size={16} />
          {t.reset}
        </button>
      </div>

      {error && (
        <div className="equation-error">
          {error}
        </div>
      )}

      {result && (
        <div className="equation-result">
          <div className="equation-success">
            <CheckCircle2 size={20} />
            {t.success}
          </div>

          <h3>{t.balancedEquation}</h3>
          <div className="balanced-equation">
            {result.balancedEquation}
          </div>

          <h3>{t.verification}</h3>

          <div className="atom-count-wrapper">
            <table className="atom-count-table">
              <thead>
                <tr>
                  <th>{t.element}</th>
                  <th>{t.reactants}</th>
                  <th>{t.products}</th>
                  <th>{t.status}</th>
                </tr>
              </thead>
              <tbody>
                {result.elementSet.map((element) => {
                  const reactantCount = result.atomMaps
                    .slice(0, result.reactants.length)
                    .reduce(
                      (total, map, index) =>
                        total + (map[element] || 0) * result.coefficients[index],
                      0
                    )

                  const productCount = result.atomMaps
                    .slice(result.reactants.length)
                    .reduce(
                      (total, map, index) =>
                        total +
                        (map[element] || 0) *
                          result.coefficients[result.reactants.length + index],
                      0
                    )

                  return (
                    <tr key={element}>
                      <td>{element}</td>
                      <td>{reactantCount}</td>
                      <td>{productCount}</td>
                      <td>
                        {reactantCount === productCount ? t.balanced : '✗'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}

export default EquationBalancer
