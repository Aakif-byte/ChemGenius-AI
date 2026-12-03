
import { useMemo, useState } from 'react'
import { ArrowRight, Atom, FlaskConical } from 'lucide-react'
import { elements } from '../data/elements'
import { useLanguage } from '../i18n/LanguageContext'

interface IonInfo {
  symbol: string
  charge: number
}

// Common fixed-charge ions
const metalCharges: Record<string, number> = {
  Li: 1,
  Na: 1,
  K: 1,
  Mg: 2,
  Ca: 2,
  Ba: 2,
  Al: 3,
}

const nonmetalCharges: Record<string, number> = {
  F: -1,
  Cl: -1,
  Br: -1,
  I: -1,
  O: -2,
  S: -2,
  N: -3,
  P: -3,
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

function createFormula(
  metal: IonInfo,
  nonmetal: IonInfo
): string {
  const divisor = gcd(
    Math.abs(metal.charge),
    Math.abs(nonmetal.charge)
  )

  const metalCount = Math.abs(nonmetal.charge) / divisor
  const nonmetalCount = Math.abs(metal.charge) / divisor

  const metalPart =
    metal.symbol + (metalCount > 1 ? metalCount : '')

  const nonmetalPart =
    nonmetal.symbol + (nonmetalCount > 1 ? nonmetalCount : '')

  return metalPart + nonmetalPart
}

const translations = {
  en: {
    eyebrow: 'CHEMICAL BONDING',
    title: 'Ionic Compound Builder',
    subtitle:
      'Explore how electrons transfer between metals and non-metals to form ionic compounds.',
    selectMetal: 'Select a metal',
    selectNonmetal: 'Select a non-metal',
    metal: 'METAL',
    nonmetal: 'NON-METAL',
    ion: 'ion',
    loses: 'Loses',
    gains: 'Gains',
    electronsPerIon: 'electron(s) per ion',
    result: 'RESULTING IONIC COMPOUND',
    form: 'form',
    metalIons: 'Metal ions',
    nonmetalIons: 'Non-metal ions',
    overallCharge: 'Overall charge',
    formationTitle: 'How does the compound form?',
    explanation1: 'loses',
    explanation2: 'electron(s) in total.',
    explanation3:
      'gains',
    explanation4:
      'Positive and negative ions attract each other through electrostatic forces.',
    explanation5:
      'The ions combine in the simplest whole-number ratio, producing an electrically neutral ionic compound.',
    note:
      'This introductory version supports selected elements with common fixed ionic charges. It does not yet cover variable-charge metals, polyatomic ions or detailed electron-shell animations.',
    unavailable: 'Element information is unavailable.',
  },

  si: {
    eyebrow: 'රසායනික බන්ධන',
    title: 'අයනික සංයෝග නිර්මාණකය',
    subtitle:
      'අයනික සංයෝග සෑදීම සඳහා ලෝහ සහ අලෝහ අතර ඉලෙක්ට්‍රෝන හුවමාරු වන ආකාරය ගවේෂණය කරන්න.',
    selectMetal: 'ලෝහයක් තෝරන්න',
    selectNonmetal: 'අලෝහයක් තෝරන්න',
    metal: 'ලෝහය',
    nonmetal: 'අලෝහය',
    ion: 'අයනය',
    loses: 'අහිමි කරයි',
    gains: 'ලබා ගනී',
    electronsPerIon: 'ඉලෙක්ට්‍රෝන (එක් අයනයකට)',
    result: 'සෑදෙන අයනික සංයෝගය',
    form: 'සෑදේ',
    metalIons: 'ලෝහ අයන',
    nonmetalIons: 'අලෝහ අයන',
    overallCharge: 'සමස්ත ආරෝපණය',
    formationTitle: 'සංයෝගය සෑදෙන්නේ කෙසේද?',
    explanation1: 'අහිමි කරයි',
    explanation2: 'ඉලෙක්ට්‍රෝන (සමස්තයක් ලෙස).',
    explanation3: 'ලබා ගනී',
    explanation4:
      'ධන සහ ඍණ අයන අතර විද්‍යුත්ස්ථිතික ආකර්ෂණ බල ක්‍රියා කරයි.',
    explanation5:
      'විද්‍යුත් වශයෙන් උදාසීන අයනික සංයෝගයක් සෑදීමට අයන සරලම පූර්ණ සංඛ්‍යා අනුපාතයට එක් වේ.',
    note:
      'මෙම මූලික අනුවාදය සාමාන්‍ය ස්ථාවර අයනික ආරෝපණ සහිත තෝරාගත් මූලද්‍රව්‍ය සඳහා සහාය දක්වයි. විචල්‍ය ආරෝපණ සහිත ලෝහ, බහු පරමාණුක අයන හෝ සවිස්තරාත්මක ඉලෙක්ට්‍රෝන කවච සජීවිකරණ මෙහි ඇතුළත් නොවේ.',
    unavailable: 'මූලද්‍රව්‍ය පිළිබඳ තොරතුරු ලබා ගත නොහැක.',
  },

  ta: {
    eyebrow: 'இரசாயனப் பிணைப்பு',
    title: 'அயனிச் சேர்ம உருவாக்கி',
    subtitle:
      'அயனிச் சேர்மங்கள் உருவாக உலோகங்களுக்கும் அலோகங்களுக்கும் இடையில் எலக்ட்ரான்கள் எவ்வாறு பரிமாறப்படுகின்றன என்பதை ஆராயுங்கள்.',
    selectMetal: 'ஓர் உலோகத்தைத் தேர்ந்தெடுக்கவும்',
    selectNonmetal: 'ஓர் அலோகத்தைத் தேர்ந்தெடுக்கவும்',
    metal: 'உலோகம்',
    nonmetal: 'அலோகம்',
    ion: 'அயனி',
    loses: 'இழக்கிறது',
    gains: 'பெறுகிறது',
    electronsPerIon: 'எலக்ட்ரான்கள் (ஒவ்வோர் அயனிக்கும்)',
    result: 'உருவாகும் அயனிச் சேர்மம்',
    form: 'உருவாக்குகின்றன',
    metalIons: 'உலோக அயனிகள்',
    nonmetalIons: 'அலோக அயனிகள்',
    overallCharge: 'மொத்த மின்னூட்டம்',
    formationTitle: 'சேர்மம் எவ்வாறு உருவாகிறது?',
    explanation1: 'இழக்கிறது',
    explanation2: 'எலக்ட்ரான்கள் மொத்தமாக.',
    explanation3: 'பெறுகிறது',
    explanation4:
      'நேர்மறை மற்றும் எதிர்மறை அயனிகள் மின்னியல் ஈர்ப்பு விசைகளால் ஒன்றையொன்று ஈர்க்கின்றன.',
    explanation5:
      'மின்சார நடுநிலையான அயனிச் சேர்மத்தை உருவாக்க அயனிகள் மிக எளிய முழு எண் விகிதத்தில் இணைகின்றன.',
    note:
      'இந்த அறிமுகப் பதிப்பு பொதுவான நிலையான அயனிக் மின்னூட்டங்களைக் கொண்ட தேர்ந்தெடுக்கப்பட்ட தனிமங்களை ஆதரிக்கிறது. மாறுபடும் மின்னூட்டமுள்ள உலோகங்கள், பலஅணு அயனிகள் மற்றும் விரிவான எலக்ட்ரான் கூட்டுக் காட்சிகள் இதில் இன்னும் சேர்க்கப்படவில்லை.',
    unavailable: 'தனிமத் தகவல் கிடைக்கவில்லை.',
  },
}

function IonicCompoundBuilder() {
  const { language } = useLanguage()
  const text = translations[language]

  const availableMetals = useMemo(
    () => elements.filter((element) => metalCharges[element.symbol]),
    []
  )

  const availableNonmetals = useMemo(
    () => elements.filter((element) => nonmetalCharges[element.symbol]),
    []
  )

  const [metalNumber, setMetalNumber] = useState(11)
  const [nonmetalNumber, setNonmetalNumber] = useState(17)

  const metal = availableMetals.find(
    (element) => element.number === metalNumber
  )

  const nonmetal = availableNonmetals.find(
    (element) => element.number === nonmetalNumber
  )

  if (!metal || !nonmetal) {
    return <p>{text.unavailable}</p>
  }

  const metalCharge = metalCharges[metal.symbol]
  const nonmetalCharge = nonmetalCharges[nonmetal.symbol]

  const formula = createFormula(
    { symbol: metal.symbol, charge: metalCharge },
    { symbol: nonmetal.symbol, charge: nonmetalCharge }
  )

  const divisor = gcd(
    Math.abs(metalCharge),
    Math.abs(nonmetalCharge)
  )

  const metalCount = Math.abs(nonmetalCharge) / divisor
  const nonmetalCount = Math.abs(metalCharge) / divisor

  return (
    <section className="ionic-builder">

      {/* Header */}
      <div className="ionic-heading">
        <div>
          <p className="eyebrow">{text.eyebrow}</p>
          <h2>{text.title}</h2>
          <p>{text.subtitle}</p>
        </div>

        <FlaskConical size={38} />
      </div>

      {/* Element Selectors */}
      <div className="ionic-selectors">

        <div>
          <label htmlFor="metal-select">
            {text.selectMetal}
          </label>

          <select
            id="metal-select"
            value={metalNumber}
            onChange={(event) =>
              setMetalNumber(Number(event.target.value))
            }
          >
            {availableMetals.map((element) => (
              <option key={element.number} value={element.number}>
                {element.name} ({element.symbol})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="nonmetal-select">
            {text.selectNonmetal}
          </label>

          <select
            id="nonmetal-select"
            value={nonmetalNumber}
            onChange={(event) =>
              setNonmetalNumber(Number(event.target.value))
            }
          >
            {availableNonmetals.map((element) => (
              <option key={element.number} value={element.number}>
                {element.name} ({element.symbol})
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* Ionic Reaction */}
      <div className="ionic-reaction">

        <div className="ion-card metal-ion">
          <Atom size={25} />
          <span>{text.metal}</span>
          <strong>{metal.symbol}</strong>
          <p>{metal.name}</p>

          <b>
            {metalCharge > 0 ? `+${metalCharge}` : metalCharge} {text.ion}
          </b>

          <small>
            {text.loses} {Math.abs(metalCharge)} {text.electronsPerIon}
          </small>
        </div>

        <ArrowRight className="ionic-arrow" size={30} />

        <div className="ion-card nonmetal-ion">
          <Atom size={25} />
          <span>{text.nonmetal}</span>
          <strong>{nonmetal.symbol}</strong>
          <p>{nonmetal.name}</p>

          <b>
            {nonmetalCharge} {text.ion}
          </b>

          <small>
            {text.gains} {Math.abs(nonmetalCharge)} {text.electronsPerIon}
          </small>
        </div>

      </div>

      {/* Result */}
      <div className="ionic-result">
        <p className="eyebrow">{text.result}</p>

        <h3>{formula}</h3>

        <p>
          {metal.name} + {nonmetal.name} {text.form} {formula}.
        </p>

        <div className="formula-details">

          <div>
            <span>{text.metalIons}</span>
            <strong>{metalCount}</strong>
          </div>

          <div>
            <span>{text.nonmetalIons}</span>
            <strong>{nonmetalCount}</strong>
          </div>

          <div>
            <span>{text.overallCharge}</span>
            <strong>0</strong>
          </div>

        </div>
      </div>

      {/* Explanation */}
      <div className="ionic-explanation">
        <h3>{text.formationTitle}</h3>

        <ol>
          <li>
            {metal.name} {text.explanation1}{' '}
            {Math.abs(metalCharge) * metalCount}{' '}
            {text.explanation2}
          </li>

          <li>
            {nonmetal.name} {text.explanation3}{' '}
            {Math.abs(nonmetalCharge) * nonmetalCount}{' '}
            {text.explanation2}
          </li>

          <li>{text.explanation4}</li>

          <li>{text.explanation5}</li>
        </ol>
      </div>

      {/* Note */}
      <p className="ionic-note">
        {text.note}
      </p>

    </section>
  )
}

export default IonicCompoundBuilder
