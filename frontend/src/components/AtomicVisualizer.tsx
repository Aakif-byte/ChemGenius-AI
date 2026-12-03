
import { useLanguage } from '../i18n/LanguageContext'

interface AtomicVisualizerProps {
  atomicNumber: number
  atomicMass: string
  elementName: string
}

const translations = {
  en: {
    title: 'Atomic Structure',
    electronModel: 'Electron shell model',
    badge: '3D INSPIRED',
    protons: 'Protons',
    electrons: 'Electrons*',
    neutrons: 'Neutrons*',
    distribution: 'Electron Distribution',
    shell: 'Shell',
    note: '*Assumes a neutral atom. Neutron count is estimated using the rounded atomic mass. The shell diagram is a simplified model, not a scale representation of an atom.',
    ariaLabel: 'Atomic structure of',
  },
  si: {
    title: 'පරමාණුක ව්‍යුහය',
    electronModel: 'ඉලෙක්ට්‍රෝන කවච ආකෘතිය',
    badge: '3D ආභාසය සහිතයි',
    protons: 'ප්‍රෝටෝන',
    electrons: 'ඉලෙක්ට්‍රෝන*',
    neutrons: 'නියුට්‍රෝන*',
    distribution: 'ඉලෙක්ට්‍රෝන ව්‍යාප්තිය',
    shell: 'කවචය',
    note: '*මෙහිදී උදාසීන පරමාණුවක් ලෙස සලකනු ලැබේ. වටකළ පරමාණුක ස්කන්ධය භාවිතයෙන් නියුට්‍රෝන ගණන ඇස්තමේන්තු කර ඇත. මෙම කවච රූප සටහන සරල කළ ආකෘතියක් වන අතර පරමාණුවේ සැබෑ පරිමාණය නිරූපණය නොකරයි.',
    ariaLabel: 'පරමාණුක ව්‍යුහය:',
  },
  ta: {
    title: 'அணுக் கட்டமைப்பு',
    electronModel: 'எலக்ட்ரான் கூடு மாதிரி',
    badge: '3D ஈர்ப்புடன்',
    protons: 'புரோட்டான்கள்',
    electrons: 'எலக்ட்ரான்கள்*',
    neutrons: 'நியூட்ரான்கள்*',
    distribution: 'எலக்ட்ரான் பரம்பல்',
    shell: 'கூடு',
    note: '*இங்கு நடுநிலை அணு எனக் கருதப்படுகிறது. வட்டமிடப்பட்ட அணுநிறையைப் பயன்படுத்தி நியூட்ரான்களின் எண்ணிக்கை மதிப்பிடப்படுகிறது. இந்தக் கூடு வரைபடம் எளிமைப்படுத்தப்பட்ட மாதிரியாகும்; இது அணுவின் உண்மையான அளவுவிகிதத்தைக் காட்டாது.',
    ariaLabel: 'அணுக் கட்டமைப்பு:',
  },
}

const orbitals: [number, number][] = [
  [1, 0], [2, 0], [2, 1], [3, 0], [3, 1],
  [4, 0], [3, 2], [4, 1], [5, 0], [4, 2],
  [5, 1], [6, 0], [4, 3], [5, 2], [6, 1],
  [7, 0], [5, 3], [6, 2], [7, 1],
]

function getShells(atomicNumber: number): number[] {
  const shells = Array(7).fill(0)
  let remaining = atomicNumber

  for (const [n, l] of orbitals) {
    const capacity = 2 * (2 * l + 1)
    const electrons = Math.min(remaining, capacity)

    shells[n - 1] += electrons
    remaining -= electrons

    if (remaining <= 0) break
  }

  return shells.filter((count) => count > 0)
}

export default function AtomicVisualizer({
  atomicNumber,
  atomicMass,
  elementName,
}: AtomicVisualizerProps) {
  const { language } = useLanguage()
  const t = translations[language]

  const shells = getShells(atomicNumber)

  const neutrons = Math.max(
    0,
    Math.round(Number(atomicMass)) - atomicNumber
  )

  const center = 160
  const radii = shells.map((_, index) => 35 + index * 19)

  return (
    <div className="atomic-card">
      <div className="atomic-heading">
        <div>
          <h3>{t.title}</h3>
          <p>{elementName} · {t.electronModel}</p>
        </div>
        <span className="atom-badge">{t.badge}</span>
      </div>

      <div className="atom-stage">
        <svg
          viewBox="0 0 320 320"
          role="img"
          aria-label={`${t.ariaLabel} ${elementName}`}
        >
          <defs>
            <radialGradient id="nucleusGradient">
              <stop offset="0%" stopColor="#f9a8d4" />
              <stop offset="100%" stopColor="#be185d" />
            </radialGradient>
          </defs>

          {radii.map((radius, shellIndex) => (
            <circle
              key={`orbit-${shellIndex}`}
              cx={center}
              cy={center}
              r={radius}
              className="electron-orbit"
            />
          ))}

          {shells.map((count, shellIndex) => {
            const radius = radii[shellIndex]

            return Array.from({ length: count }, (_, electronIndex) => {
              const angle =
                (2 * Math.PI * electronIndex) / count -
                Math.PI / 2 +
                shellIndex * 0.25

              const x = center + radius * Math.cos(angle)
              const y = center + radius * Math.sin(angle)

              return (
                <circle
                  key={`electron-${shellIndex}-${electronIndex}`}
                  cx={x}
                  cy={y}
                  r="4.5"
                  className="electron-dot"
                />
              )
            })
          })}

          <circle
            cx={center}
            cy={center}
            r="25"
            fill="url(#nucleusGradient)"
            className="nucleus"
          />

          <text
            x={center}
            y={center + 4}
            textAnchor="middle"
            className="nucleus-label"
          >
            {atomicNumber}
          </text>
        </svg>
      </div>

      <div className="atomic-counts">
        <div>
          <strong>{atomicNumber}</strong>
          <span>{t.protons}</span>
        </div>
        <div>
          <strong>{atomicNumber}</strong>
          <span>{t.electrons}</span>
        </div>
        <div>
          <strong>{neutrons}</strong>
          <span>{t.neutrons}</span>
        </div>
      </div>

      <div className="shell-list">
        <h4>{t.distribution}</h4>
        <div>
          {shells.map((count, index) => (
            <span key={index} className="shell-chip">
              {t.shell} {index + 1}: <strong>{count}</strong>
            </span>
          ))}
        </div>
      </div>

      <p className="atomic-note">
        {t.note}
      </p>
    </div>
  )
}
