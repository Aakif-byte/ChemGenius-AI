
import { useState } from 'react'
import {
  Calculator,
  RotateCcw,
  Atom,
  FlaskConical,
} from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

type CalculationMode =
  | 'mass-to-moles'
  | 'moles-to-mass'
  | 'moles-to-particles'
  | 'particles-to-moles'
  | 'moles-to-volume'
  | 'volume-to-moles'

const AVOGADRO = 6.02214076e23

const translations = {
  en: {
    eyebrow: 'A/L CHEMISTRY',
    title: 'Mole Concept Calculator',
    description: 'Calculate mass, moles, particles and gas volume.',
    modes: {
      'mass-to-moles': 'Mass → Moles',
      'moles-to-mass': 'Moles → Mass',
      'moles-to-particles': 'Moles → Particles',
      'particles-to-moles': 'Particles → Moles',
      'moles-to-volume': 'Moles → Gas Volume',
      'volume-to-moles': 'Gas Volume → Moles',
    },
    inputs: {
      'mass-to-moles': 'Mass (g)',
      'moles-to-mass': 'Moles (mol)',
      'moles-to-particles': 'Moles (mol)',
      'particles-to-moles': 'Number of particles',
      'moles-to-volume': 'Moles (mol)',
      'volume-to-moles': 'Gas volume (dm³)',
    },
    amountPlaceholder: 'Enter a value',
    molarMass: 'Molar Mass (g/mol)',
    molarMassPlaceholder: 'Example: 18.015',
    gasCondition: 'Gas Condition',
    stp: 'STP – 22.4 dm³/mol (273.15 K, 1 atm)',
    rtp: 'RTP – Approx. 24.0 dm³/mol',
    calculate: 'Calculate',
    reset: 'Reset',
    result: 'Calculation Result',
    finalAnswer: 'Final Answer',
    steps: 'Calculation Steps',
    reference: 'Reference Constants',
    avogadro: 'Avogadro constant',
    stpVolume: 'Molar gas volume at STP used here',
    rtpVolume: 'Approximate molar gas volume at RTP',
    invalidAmount: 'Please enter a valid non-negative value.',
    invalidMass: 'Please enter a valid molar mass greater than zero.',
    outOfRange: 'The result is outside the supported calculation range.',
  },
  si: {
    eyebrow: 'උසස් පෙළ රසායන විද්‍යාව',
    title: 'මවුල සංකල්ප ගණකය',
    description: 'ස්කන්ධය, මවුල, අංශු සහ වායු පරිමාව ගණනය කරන්න.',
    modes: {
      'mass-to-moles': 'ස්කන්ධය → මවුල',
      'moles-to-mass': 'මවුල → ස්කන්ධය',
      'moles-to-particles': 'මවුල → අංශු',
      'particles-to-moles': 'අංශු → මවුල',
      'moles-to-volume': 'මවුල → වායු පරිමාව',
      'volume-to-moles': 'වායු පරිමාව → මවුල',
    },
    inputs: {
      'mass-to-moles': 'ස්කන්ධය (g)',
      'moles-to-mass': 'මවුල (mol)',
      'moles-to-particles': 'මවුල (mol)',
      'particles-to-moles': 'අංශු ගණන',
      'moles-to-volume': 'මවුල (mol)',
      'volume-to-moles': 'වායු පරිමාව (dm³)',
    },
    amountPlaceholder: 'අගයක් ඇතුළත් කරන්න',
    molarMass: 'මවුලික ස්කන්ධය (g/mol)',
    molarMassPlaceholder: 'උදාහරණය: 18.015',
    gasCondition: 'වායු තත්ත්වය',
    stp: 'STP – 22.4 dm³/mol (273.15 K, 1 atm)',
    rtp: 'RTP – ආසන්න වශයෙන් 24.0 dm³/mol',
    calculate: 'ගණනය කරන්න',
    reset: 'යළි සකසන්න',
    result: 'ගණනය කිරීමේ ප්‍රතිඵලය',
    finalAnswer: 'අවසාන පිළිතුර',
    steps: 'ගණනය කිරීමේ පියවර',
    reference: 'යොමු නියතයන්',
    avogadro: 'ඇවගාඩ්‍රෝ නියතය',
    stpVolume: 'මෙහි භාවිතා කරන STP හි මවුලික වායු පරිමාව',
    rtpVolume: 'RTP හි ආසන්න මවුලික වායු පරිමාව',
    invalidAmount: 'වලංගු ශූන්‍ය හෝ ධන අගයක් ඇතුළත් කරන්න.',
    invalidMass: 'ශූන්‍යයට වඩා වැඩි වලංගු මවුලික ස්කන්ධයක් ඇතුළත් කරන්න.',
    outOfRange: 'ප්‍රතිඵලය සහාය දක්වන ගණනය කිරීමේ පරාසයෙන් පිටත වේ.',
  },
  ta: {
    eyebrow: 'உயர்தர வேதியியல்',
    title: 'மோல் கருத்துக் கணிப்பான்',
    description: 'நிறை, மோல்கள், துகள்கள் மற்றும் வாயு கனவளவைக் கணக்கிடுங்கள்.',
    modes: {
      'mass-to-moles': 'நிறை → மோல்கள்',
      'moles-to-mass': 'மோல்கள் → நிறை',
      'moles-to-particles': 'மோல்கள் → துகள்கள்',
      'particles-to-moles': 'துகள்கள் → மோல்கள்',
      'moles-to-volume': 'மோல்கள் → வாயுக் கனவளவு',
      'volume-to-moles': 'வாயுக் கனவளவு → மோல்கள்',
    },
    inputs: {
      'mass-to-moles': 'நிறை (g)',
      'moles-to-mass': 'மோல்கள் (mol)',
      'moles-to-particles': 'மோல்கள் (mol)',
      'particles-to-moles': 'துகள்களின் எண்ணிக்கை',
      'moles-to-volume': 'மோல்கள் (mol)',
      'volume-to-moles': 'வாயுக் கனவளவு (dm³)',
    },
    amountPlaceholder: 'ஒரு பெறுமதியை உள்ளிடுங்கள்',
    molarMass: 'மோலார் நிறை (g/mol)',
    molarMassPlaceholder: 'உதாரணம்: 18.015',
    gasCondition: 'வாயு நிலை',
    stp: 'STP – 22.4 dm³/mol (273.15 K, 1 atm)',
    rtp: 'RTP – தோராயமாக 24.0 dm³/mol',
    calculate: 'கணக்கிடு',
    reset: 'மீட்டமை',
    result: 'கணக்கீட்டு முடிவு',
    finalAnswer: 'இறுதி விடை',
    steps: 'கணக்கீட்டுப் படிகள்',
    reference: 'குறிப்பு மாறிலிகள்',
    avogadro: 'அவகாட்ரோ மாறிலி',
    stpVolume: 'இங்கு பயன்படுத்தப்படும் STP இல் மோலார் வாயுக் கனவளவு',
    rtpVolume: 'RTP இல் தோராயமான மோலார் வாயுக் கனவளவு',
    invalidAmount: 'செல்லுபடியாகும் பூஜ்ஜியம் அல்லது நேர்மறை பெறுமதியை உள்ளிடுங்கள்.',
    invalidMass: 'பூஜ்ஜியத்தை விட அதிகமான செல்லுபடியாகும் மோலார் நிறையை உள்ளிடுங்கள்.',
    outOfRange: 'முடிவு ஆதரிக்கப்படும் கணக்கீட்டு வரம்பிற்கு வெளியே உள்ளது.',
  },
}

function MoleConceptCalculator() {
  const { language } = useLanguage()
  const t = translations[language]

  const [mode, setMode] = useState<CalculationMode>('mass-to-moles')
  const [amount, setAmount] = useState('18')
  const [molarMass, setMolarMass] = useState('18')
  const [gasCondition, setGasCondition] = useState('stp')

  const [result, setResult] = useState<number | null>(null)
  const [explanation, setExplanation] = useState('')
  const [error, setError] = useState('')

  const gasVolume = gasCondition === 'stp' ? 22.4 : 24.0

  const calculate = () => {
    const value = Number(amount)
    const molarMassValue = Number(molarMass)

    if (!amount.trim() || !Number.isFinite(value) || value < 0) {
      setError(t.invalidAmount)
      setResult(null)
      return
    }

    if (
      ['mass-to-moles', 'moles-to-mass'].includes(mode) &&
      (!molarMass.trim() ||
        !Number.isFinite(molarMassValue) ||
        molarMassValue <= 0)
    ) {
      setError(t.invalidMass)
      setResult(null)
      return
    }

    let answer = 0
    let steps = ''

    switch (mode) {
      case 'mass-to-moles':
        answer = value / molarMassValue
        steps = `n = m / M = ${value} / ${molarMassValue} = ${answer.toFixed(6)} mol`
        break

      case 'moles-to-mass':
        answer = value * molarMassValue
        steps = `m = n × M = ${value} × ${molarMassValue} = ${answer.toFixed(6)} g`
        break

      case 'moles-to-particles':
        answer = value * AVOGADRO
        steps = `N = n × NA = ${value} × 6.022 × 10²³`
        break

      case 'particles-to-moles':
        answer = value / AVOGADRO
        steps = `n = N / NA = ${value} / 6.022 × 10²³`
        break

      case 'moles-to-volume':
        answer = value * gasVolume
        steps = `V = n × Vm = ${value} × ${gasVolume} = ${answer.toFixed(6)} dm³`
        break

      case 'volume-to-moles':
        answer = value / gasVolume
        steps = `n = V / Vm = ${value} / ${gasVolume} = ${answer.toFixed(6)} mol`
        break
    }

    if (!Number.isFinite(answer)) {
      setError(t.outOfRange)
      setResult(null)
      return
    }

    setResult(answer)
    setExplanation(steps)
    setError('')
  }

  const reset = () => {
    setAmount('')
    setMolarMass('18')
    setResult(null)
    setExplanation('')
    setError('')
  }

  return (
    <section className="mole-calculator">
      <div className="mole-heading">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
          <p>{t.description}</p>
        </div>
        <Atom size={40} />
      </div>

      <div className="mole-mode-grid">
        {(Object.keys(t.modes) as CalculationMode[]).map((key) => (
          <button
            key={key}
            className={`mole-mode ${mode === key ? 'active' : ''}`}
            onClick={() => {
              setMode(key)
              setResult(null)
              setError('')
              setExplanation('')
            }}
          >
            {t.modes[key]}
          </button>
        ))}
      </div>

      <div className="mole-input-area">
        <label htmlFor="mole-amount">{t.inputs[mode]}</label>

        <input
          id="mole-amount"
          type="number"
          min="0"
          step="any"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value)
            setResult(null)
            setError('')
          }}
          placeholder={t.amountPlaceholder}
        />

        {['mass-to-moles', 'moles-to-mass'].includes(mode) && (
          <>
            <label htmlFor="molar-mass-input">{t.molarMass}</label>
            <input
              id="molar-mass-input"
              type="number"
              min="0"
              step="any"
              value={molarMass}
              onChange={(event) => {
                setMolarMass(event.target.value)
                setResult(null)
                setError('')
              }}
              placeholder={t.molarMassPlaceholder}
            />
          </>
        )}

        {['moles-to-volume', 'volume-to-moles'].includes(mode) && (
          <>
            <label htmlFor="gas-condition">{t.gasCondition}</label>
            <select
              id="gas-condition"
              value={gasCondition}
              onChange={(event) => {
                setGasCondition(event.target.value)
                setResult(null)
              }}
            >
              <option value="stp">{t.stp}</option>
              <option value="rtp">{t.rtp}</option>
            </select>
          </>
        )}
      </div>

      <div className="mole-actions">
        <button className="mole-calculate" onClick={calculate}>
          <Calculator size={18} />
          {t.calculate}
        </button>

        <button className="mole-reset" onClick={reset}>
          <RotateCcw size={17} />
          {t.reset}
        </button>
      </div>

      {error && <div className="mole-error">{error}</div>}

      {result !== null && (
        <div className="mole-result">
          <div className="mole-result-heading">
            <FlaskConical size={21} />
            {t.result}
          </div>

          <span>{t.finalAnswer}</span>
          <h3>
            {result.toExponential(5)}{' '}
            {mode === 'mass-to-moles' || mode === 'particles-to-moles' ||
            mode === 'volume-to-moles'
              ? 'mol'
              : mode === 'moles-to-mass'
                ? 'g'
                : mode === 'moles-to-particles'
                  ? 'particles'
                  : 'dm³'}
          </h3>

          <div className="mole-steps">
            <h4>{t.steps}</h4>
            <p>{explanation}</p>
          </div>
        </div>
      )}

      <div className="mole-reference">
        <h3>{t.reference}</h3>
        <div>
          <span>{t.avogadro}</span>
          <strong>6.02214076 × 10²³ mol⁻¹</strong>
        </div>
        <div>
          <span>{t.stpVolume}</span>
          <strong>22.4 dm³ mol⁻¹</strong>
        </div>
        <div>
          <span>{t.rtpVolume}</span>
          <strong>24.0 dm³ mol⁻¹</strong>
        </div>
      </div>
    </section>
  )
}

export default MoleConceptCalculator
