
import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { useLanguage } from '../i18n/LanguageContext'
import type { Language } from '../i18n/translations'
import type { Element } from '../data/elements'

type TrendKey =
  | 'atomicRadius'
  | 'ionizationEnergy'
  | 'electronegativity'
  | 'electronAffinity'

type Direction = 'period' | 'group'

interface TrendInfo {
  label: string
  unit: string
  description: string
  across: string
  down: string
}

const trendTranslations: Record<
  Language,
  Record<TrendKey, TrendInfo>
> = {
  en: {
    atomicRadius: {
      label: 'Atomic Radius',
      unit: 'pm',
      description: 'A measure of the size of an atom.',
      across:
        'Generally decreases from left to right because the effective nuclear charge increases.',
      down:
        'Generally increases down a group because additional electron shells are occupied.',
    },
    ionizationEnergy: {
      label: 'First Ionization Energy',
      unit: 'kJ/mol',
      description:
        'Energy required to remove the first electron from a gaseous atom.',
      across:
        'Generally increases across a period because the attraction between the nucleus and outer electrons increases.',
      down:
        'Generally decreases down a group because the outer electron is farther from the nucleus and more shielded.',
    },
    electronegativity: {
      label: 'Electronegativity',
      unit: 'Pauling scale',
      description:
        'The ability of an atom to attract shared electrons in a chemical bond.',
      across:
        'Generally increases from left to right across a period.',
      down:
        'Generally decreases down a group.',
    },
    electronAffinity: {
      label: 'Electron Affinity',
      unit: 'kJ/mol',
      description:
        'The energy change when a gaseous atom gains an electron.',
      across:
        'Often becomes more exothermic across a period, but there are important exceptions.',
      down:
        'The pattern is less regular down a group and depends on electron configuration.',
    },
  },

  si: {
    atomicRadius: {
      label: 'පරමාණුක අරය',
      unit: 'pm',
      description: 'පරමාණුවක ප්‍රමාණය මනින මිනුමකි.',
      across:
        'න්‍යෂ්ටියේ ඵලදායී ආකර්ෂණය වැඩි වන බැවින් සාමාන්‍යයෙන් වමේ සිට දකුණට යන විට පරමාණුක අරය අඩු වේ.',
      down:
        'අමතර ඉලෙක්ට්‍රෝන කවච එකතු වන බැවින් සාමාන්‍යයෙන් කාණ්ඩයක් පහළට යන විට පරමාණුක අරය වැඩි වේ.',
    },
    ionizationEnergy: {
      label: 'පළමු අයනීකරණ ශක්තිය',
      unit: 'kJ/mol',
      description:
        'වායුමය පරමාණුවකින් පළමු ඉලෙක්ට්‍රෝනය ඉවත් කිරීමට අවශ්‍ය ශක්තියයි.',
      across:
        'න්‍යෂ්ටිය සහ බාහිර ඉලෙක්ට්‍රෝන අතර ආකර්ෂණය වැඩි වන බැවින් සාමාන්‍යයෙන් ආවර්තයක් හරහා වැඩි වේ.',
      down:
        'බාහිර ඉලෙක්ට්‍රෝනය න්‍යෂ්ටියෙන් ඈත් වන අතර ආවරණ බලපෑම වැඩි වන බැවින් සාමාන්‍යයෙන් අඩු වේ.',
    },
    electronegativity: {
      label: 'විද්‍යුත් ඍණතාව',
      unit: 'Pauling පරිමාණය',
      description:
        'රසායනික බන්ධනයක හවුල් ඉලෙක්ට්‍රෝන තමන් වෙත ආකර්ෂණය කර ගැනීමේ පරමාණුවක හැකියාවයි.',
      across:
        'සාමාන්‍යයෙන් ආවර්තයක් හරහා වමේ සිට දකුණට වැඩි වේ.',
      down:
        'සාමාන්‍යයෙන් කාණ්ඩයක් පහළට යන විට අඩු වේ.',
    },
    electronAffinity: {
      label: 'ඉලෙක්ට්‍රෝන සහුලතාව',
      unit: 'kJ/mol',
      description:
        'වායුමය පරමාණුවක් ඉලෙක්ට්‍රෝනයක් ලබා ගන්නා විට සිදුවන ශක්ති වෙනසයි.',
      across:
        'වැදගත් ව්‍යතිරේක තිබුණද, සාමාන්‍යයෙන් ආවර්තයක් හරහා වැඩි තාපදායක ස්වභාවයක් පෙන්වයි.',
      down:
        'කාණ්ඩයක් පහළට යන විට රටාව අඩු නියතතාවක් පෙන්වන අතර ඉලෙක්ට්‍රෝන වින්‍යාසය මත රඳා පවතී.',
    },
  },

  ta: {
    atomicRadius: {
      label: 'அணு ஆரம்',
      unit: 'pm',
      description: 'ஒரு அணுவின் அளவைக் குறிக்கும் அளவீடு.',
      across:
        'அணுக்கருவின் பயனுள்ள ஈர்ப்பு அதிகரிப்பதால் பொதுவாக ஒரு தொடரில் இடமிருந்து வலமாகச் செல்லும்போது அணு ஆரம் குறைகிறது.',
      down:
        'கூடுதல் எலக்ட்ரான் கூட்டுகள் சேர்வதால் பொதுவாக ஒரு தொகுதியில் கீழே செல்லும்போது அணு ஆரம் அதிகரிக்கிறது.',
    },
    ionizationEnergy: {
      label: 'முதலாம் அயனாக்கல் ஆற்றல்',
      unit: 'kJ/mol',
      description:
        'வாயு நிலையில் உள்ள ஓர் அணுவிலிருந்து முதல் எலக்ட்ரானை அகற்றத் தேவையான ஆற்றல்.',
      across:
        'அணுக்கருவுக்கும் வெளிப்புற எலக்ட்ரான்களுக்கும் இடையிலான ஈர்ப்பு அதிகரிப்பதால் பொதுவாக ஒரு தொடரில் அதிகரிக்கிறது.',
      down:
        'வெளிப்புற எலக்ட்ரான் அணுக்கருவிலிருந்து தொலைவில் இருப்பதாலும் மறைப்புத் தாக்கம் அதிகரிப்பதாலும் பொதுவாகக் குறைகிறது.',
    },
    electronegativity: {
      label: 'எதிர்மின்னற்பற்று',
      unit: 'Pauling அளவுகோல்',
      description:
        'ஒரு வேதிப் பிணைப்பில் பகிரப்பட்ட எலக்ட்ரான்களைத் தன்னை நோக்கி ஈர்க்கும் அணுவின் திறன்.',
      across:
        'பொதுவாக ஒரு தொடரில் இடமிருந்து வலமாக அதிகரிக்கிறது.',
      down:
        'பொதுவாக ஒரு தொகுதியில் கீழே செல்லும்போது குறைகிறது.',
    },
    electronAffinity: {
      label: 'எலக்ட்ரான் நாட்டம்',
      unit: 'kJ/mol',
      description:
        'வாயு நிலையில் உள்ள ஓர் அணு எலக்ட்ரானைப் பெறும்போது ஏற்படும் ஆற்றல் மாற்றம்.',
      across:
        'சில முக்கிய விதிவிலக்குகள் இருந்தாலும், பொதுவாக ஒரு தொடரில் அதிக வெப்பம் வெளியிடும் தன்மையை நோக்கி மாறுகிறது.',
      down:
        'ஒரு தொகுதியில் கீழே செல்லும்போது இந்தப் போக்கு சீரானதல்ல; எலக்ட்ரான் அமைப்பைப் பொறுத்தது.',
    },
  },
}

const uiTranslations = {
  en: {
    eyebrow: 'CHEMISTRY LEARNING TOOL',
    title: 'Periodic Trends Explorer',
    subtitle:
      'Understand how chemical properties change across periods and down groups.',
    selectProperty: 'Select a property',
    direction: 'Trend direction',
    acrossPeriod: 'Across a period',
    downGroup: 'Down a group',
    selectPeriod: 'Select period',
    selectGroup: 'Select group',
    period: 'Period',
    group: 'Group',
    measurementUnit: 'Measurement unit',
    chemicalElements: 'Chemical elements',
    elementsAvailable: 'Elements available',
    firstElement: 'First element',
    lastElement: 'Last element',
    numericalChange: 'Numerical change',
    acrossHeading: 'Across a Period →',
    downHeading: 'Down a Group ↓',
    warning:
      'These are general periodic trends, not absolute rules. Individual elements can show exceptions. The chart displays the available dataset values.',
    measurements: 'Element Measurements',
    noMeasurements: 'No measurements available',
    noMeasurementsDescription:
      'No source measurements are available for this property in the selected period or group.',
    na: 'N/A',
  },

  si: {
    eyebrow: 'රසායන විද්‍යා ඉගෙනුම් මෙවලම',
    title: 'ආවර්තිතා ප්‍රවණතා ගවේෂකය',
    subtitle:
      'ආවර්ත හරහා සහ කාණ්ඩ පහළට යන විට රසායනික ගුණ වෙනස් වන ආකාරය අවබෝධ කර ගන්න.',
    selectProperty: 'ගුණය තෝරන්න',
    direction: 'ප්‍රවණතාවයේ දිශාව',
    acrossPeriod: 'ආවර්තයක් හරහා',
    downGroup: 'කාණ්ඩයක් පහළට',
    selectPeriod: 'ආවර්තය තෝරන්න',
    selectGroup: 'කාණ්ඩය තෝරන්න',
    period: 'ආවර්තය',
    group: 'කාණ්ඩය',
    measurementUnit: 'මිනුම් ඒකකය',
    chemicalElements: 'රසායනික මූලද්‍රව්‍ය',
    elementsAvailable: 'ලබා ගත හැකි මූලද්‍රව්‍ය ගණන',
    firstElement: 'පළමු මූලද්‍රව්‍යය',
    lastElement: 'අවසාන මූලද්‍රව්‍යය',
    numericalChange: 'සංඛ්‍යාත්මක වෙනස',
    acrossHeading: 'ආවර්තයක් හරහා →',
    downHeading: 'කාණ්ඩයක් පහළට ↓',
    warning:
      'මේවා සාමාන්‍ය ආවර්තිතා ප්‍රවණතා මිස නිරපේක්ෂ නීති නොවේ. ඇතැම් මූලද්‍රව්‍ය ව්‍යතිරේක පෙන්විය හැක. ප්‍රස්ථාරයේ දත්ත කට්ටලයේ පවතින අගයන් පෙන්වයි.',
    measurements: 'මූලද්‍රව්‍ය මිනුම්',
    noMeasurements: 'මිනුම් ලබා ගත නොහැක',
    noMeasurementsDescription:
      'තෝරාගත් ආවර්තය හෝ කාණ්ඩය සඳහා මෙම ගුණයට අදාළ මූලාශ්‍ර දත්ත නොමැත.',
    na: 'අදාළ නොවේ',
  },

  ta: {
    eyebrow: 'இரசாயனவியல் கற்றல் கருவி',
    title: 'தனிம வரிசைப் போக்குகள் ஆராய்வி',
    subtitle:
      'தொடர்களிலும் தொகுதிகளிலும் இரசாயனப் பண்புகள் எவ்வாறு மாறுகின்றன என்பதைப் புரிந்துகொள்ளுங்கள்.',
    selectProperty: 'பண்பைத் தேர்ந்தெடுக்கவும்',
    direction: 'போக்கின் திசை',
    acrossPeriod: 'ஒரு தொடரில்',
    downGroup: 'ஒரு தொகுதியில் கீழே',
    selectPeriod: 'தொடரைத் தேர்ந்தெடுக்கவும்',
    selectGroup: 'தொகுதியைத் தேர்ந்தெடுக்கவும்',
    period: 'தொடர்',
    group: 'தொகுதி',
    measurementUnit: 'அளவீட்டு அலகு',
    chemicalElements: 'இரசாயனத் தனிமங்கள்',
    elementsAvailable: 'கிடைக்கும் தனிமங்கள்',
    firstElement: 'முதல் தனிமம்',
    lastElement: 'கடைசி தனிமம்',
    numericalChange: 'எண்ணியல் மாற்றம்',
    acrossHeading: 'ஒரு தொடரில் →',
    downHeading: 'ஒரு தொகுதியில் கீழே ↓',
    warning:
      'இவை பொதுவான தனிம வரிசைப் போக்குகளே தவிர முழுமையான விதிகள் அல்ல. சில தனிமங்கள் விதிவிலக்குகளைக் காட்டலாம். வரைபடம் கிடைக்கக்கூடிய தரவுத்தொகுப்பு மதிப்புகளைக் காட்டுகிறது.',
    measurements: 'தனிம அளவீடுகள்',
    noMeasurements: 'அளவீடுகள் கிடைக்கவில்லை',
    noMeasurementsDescription:
      'தேர்ந்தெடுக்கப்பட்ட தொடர் அல்லது தொகுதியில் இந்தப் பண்புக்கான மூல அளவீடுகள் கிடைக்கவில்லை.',
    na: 'பொருந்தாது',
  },
}

interface Props {
  elements: Element[]
}

export default function TrendsExplorer({ elements }: Props) {
  const { language } = useLanguage()

  const text = uiTranslations[language]
  const localizedTrends = trendTranslations[language]

  const [trend, setTrend] = useState<TrendKey>('atomicRadius')
  const [direction, setDirection] = useState<Direction>('period')
  const [position, setPosition] = useState('2')

  const selectedTrend = localizedTrends[trend]

  const chartData = useMemo(() => {
    return elements
      .filter((element) => {
        if (direction === 'period') {
          return element.period === Number(position)
        }

        return element.group === Number(position)
      })
      .filter((element) => {
        const value = element[trend]

        return (
          typeof value === 'number' &&
          Number.isFinite(value)
        )
      })
      .sort((a, b) => a.number - b.number)
      .map((element) => ({
        symbol: element.symbol,
        name: element.name,
        number: element.number,
        value: element[trend] as number,
      }))
  }, [elements, trend, direction, position])

  const firstValue = chartData[0]
  const lastValue = chartData[chartData.length - 1]

  const change =
    firstValue && lastValue
      ? lastValue.value - firstValue.value
      : null

  return (
    <section className="trends-card">

      {/* Header */}
      <div className="trends-header">
        <div>
          <p className="eyebrow">{text.eyebrow}</p>

          <h2>{text.title}</h2>

          <p>{text.subtitle}</p>
        </div>

        <span className="trends-icon">↗</span>
      </div>

      {/* Controls */}
      <div className="trend-controls">

        {/* Select property */}
        <label>
          <span>{text.selectProperty}</span>

          <select
            value={trend}
            onChange={(event) =>
              setTrend(event.target.value as TrendKey)
            }
          >
            {(Object.keys(localizedTrends) as TrendKey[]).map((key) => (
              <option key={key} value={key}>
                {localizedTrends[key].label}
              </option>
            ))}
          </select>
        </label>

        {/* Trend direction */}
        <label>
          <span>{text.direction}</span>

          <select
            value={direction}
            onChange={(event) => {
              const value = event.target.value as Direction

              setDirection(value)
              setPosition(value === 'period' ? '2' : '1')
            }}
          >
            <option value="period">{text.acrossPeriod}</option>
            <option value="group">{text.downGroup}</option>
          </select>
        </label>

        {/* Select period or group */}
        <label>
          <span>
            {direction === 'period'
              ? text.selectPeriod
              : text.selectGroup}
          </span>

          <select
            value={position}
            onChange={(event) => setPosition(event.target.value)}
          >
            {direction === 'period'
              ? [1, 2, 3, 4, 5, 6, 7].map((number) => (
                  <option key={number} value={number}>
                    {text.period} {number}
                  </option>
                ))
              : Array.from({ length: 18 }, (_, i) => i + 1).map(
                  (number) => (
                    <option key={number} value={number}>
                      {text.group} {number}
                    </option>
                  )
                )}
          </select>
        </label>

      </div>

      {/* Description */}
      <div className="trend-description">
        <strong>{selectedTrend.label}</strong>

        <p>{selectedTrend.description}</p>

        <span>
          {text.measurementUnit}: {selectedTrend.unit}
        </span>
      </div>

      {/* Chart */}
      {chartData.length > 0 ? (
        <>
          <div className="trend-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{
                  top: 15,
                  right: 20,
                  left: 5,
                  bottom: 10,
                }}
              >
                <CartesianGrid
                  stroke="#26364b"
                  strokeDasharray="4 4"
                />

                <XAxis
                  dataKey="symbol"
                  stroke="#94a3b8"
                  tick={{ fontSize: 11 }}
                  label={{
                    value: text.chemicalElements,
                    position: 'insideBottom',
                    offset: -5,
                    fill: '#94a3b8',
                    fontSize: 11,
                  }}
                />

                <YAxis
                  stroke="#94a3b8"
                  tick={{ fontSize: 11 }}
                  width={65}
                  label={{
                    value: selectedTrend.unit,
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#94a3b8',
                    fontSize: 11,
                  }}
                />

                <Tooltip
                  contentStyle={{
                    background: '#101c30',
                    border: '1px solid #334155',
                    borderRadius: '9px',
                    color: '#fff',
                  }}
                  formatter={(value) => [
                    `${value} ${selectedTrend.unit}`,
                    selectedTrend.label,
                  ]}
                  labelFormatter={(label, payload) =>
                    payload?.[0]?.payload?.name ?? label
                  }
                />

                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                  dot={{
                    fill: '#22d3ee',
                    stroke: '#a5f3fc',
                    strokeWidth: 1,
                    r: 5,
                  }}
                  activeDot={{ r: 8 }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Data summary */}
          <div className="trend-summary">

            <div>
              <span>{text.elementsAvailable}</span>
              <strong>{chartData.length}</strong>
            </div>

            <div>
              <span>{text.firstElement}</span>
              <strong>{firstValue?.symbol}</strong>
            </div>

            <div>
              <span>{text.lastElement}</span>
              <strong>{lastValue?.symbol}</strong>
            </div>

            <div>
              <span>{text.numericalChange}</span>

              <strong>
                {change === null
                  ? text.na
                  : `${change > 0 ? '+' : ''}${change.toFixed(3)}`}
              </strong>
            </div>

          </div>

          {/* Chemistry explanation */}
          <div className="trend-insight">

            <h3>
              {direction === 'period'
                ? text.acrossHeading
                : text.downHeading}
            </h3>

            <p>
              {direction === 'period'
                ? selectedTrend.across
                : selectedTrend.down}
            </p>

            <p className="trend-warning">
              {text.warning}
            </p>

          </div>

          {/* Element data */}
          <div className="trend-data-table">

            <h3>{text.measurements}</h3>

            <div className="trend-data-grid">
              {chartData.map((item) => (
                <div key={item.number}>
                  <strong>{item.symbol}</strong>
                  <span>{item.name}</span>
                  <b>{item.value}</b>
                </div>
              ))}
            </div>

          </div>
        </>
      ) : (
        <div className="trend-empty">
          <strong>{text.noMeasurements}</strong>

          <p>{text.noMeasurementsDescription}</p>
        </div>
      )}

    </section>
  )
}
