
import rawElements from './elements.json'
import rawTrends from './trends.json'

interface RawElement {
  number: number
  symbol: string
  name: string
  atomicMass: number
  category: string
  group: number
  period: number
  phase: string
  electronConfiguration: string
}

interface RawTrend {
  atomicNumber: number
  atomicRadius: number | string | null
  electronegativity: number | string | null
  ionizationEnergy: number | string | null
  electronAffinity: number | string | null
}

export interface Element {
  number: number
  symbol: string
  name: string
  mass: string
  category: string
  group: number
  period: number
  configuration: string
  phase: string
  row: number
  column: number

  atomicRadius: number | null
  electronegativity: number | null
  ionizationEnergy: number | null
  electronAffinity: number | null
}

function getCategory(category: string): string {
  const value = category.toLowerCase()

  if (value.includes('alkali metal')) return 'alkali-metal'
  if (value.includes('alkaline earth')) return 'alkaline-earth'
  if (value.includes('transition metal')) return 'transition-metal'
  if (value.includes('post-transition')) return 'post-transition'
  if (value.includes('metalloid')) return 'metalloid'
  if (value.includes('halogen')) return 'halogen'
  if (value.includes('noble gas')) return 'noble-gas'
  if (value.includes('lanthanide')) return 'lanthanide'
  if (value.includes('actinide')) return 'actinide'
  if (value.includes('nonmetal')) return 'nonmetal'

  return 'unknown'
}

function toNumber(
  value: number | string | null | undefined
): number | null {
  if (value === null || value === undefined || value === '') {
    return null
  }

  const result = Number(value)

  return Number.isFinite(result) ? result : null
}

const raw = rawElements as RawElement[]
const trendData = rawTrends as RawTrend[]

// Match trend measurements using atomic number
const trendMap = new Map(
  trendData.map((item) => [item.atomicNumber, item])
)

export const elements: Element[] = raw.map((element) => {
  const category = getCategory(element.category)

  const trend = trendMap.get(element.number)

  const isLanthanide = category === 'lanthanide'
  const isActinide = category === 'actinide'

  return {
    number: element.number,
    symbol: element.symbol,
    name: element.name,
    mass: String(element.atomicMass),
    category,
    group: element.group,
    period: element.period,
    configuration: element.electronConfiguration,
    phase: element.phase,

    row: isLanthanide ? 8 : isActinide ? 9 : element.period,

    column: isLanthanide
      ? element.number - 54
      : isActinide
        ? element.number - 86
        : element.group,

    atomicRadius: toNumber(trend?.atomicRadius),
    electronegativity: toNumber(trend?.electronegativity),
    ionizationEnergy: toNumber(trend?.ionizationEnergy),
    electronAffinity: toNumber(trend?.electronAffinity),
  }
})

export function getElementByNumber(number: number) {
  return elements.find((element) => element.number === number)
}

export function getElementBySymbol(symbol: string) {
  return elements.find(
    (element) =>
      element.symbol.toLowerCase() === symbol.toLowerCase()
  )
}
