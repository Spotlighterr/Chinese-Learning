export type HskReading = { pinyin: string; vi: string; en: string }
export type HskWord = HskReading & { hanzi: string; hanViet?: string; other: HskReading[] }
export type HskExample = { id: number; level: number; hanzi: string; pinyin: string; vi: string }

export const hskLevels = [1, 2, 3, 4, 5, 6] as const
export const hskSizes = [150, 147, 298, 598, 1298, 2500]
export const hskTestSize = 20
export const hskPassMark = 16

export const hskId = (level: number, hanzi: string) => `h${level}:${hanzi}`
export function parseHskId(id: string): { level: number; hanzi: string } | null {
  const match = /^h([1-6]):(.+)$/.exec(id)
  return match ? { level: Number(match[1]), hanzi: match[2] } : null
}

// One chunk per level, fetched only when the learner opens it.
const loaders = [
  () => import('./hsk/level-1.json'), () => import('./hsk/level-2.json'), () => import('./hsk/level-3.json'),
  () => import('./hsk/level-4.json'), () => import('./hsk/level-5.json'), () => import('./hsk/level-6.json'),
]
export const loadLevel = async (level: number): Promise<HskWord[]> => (await loaders[level - 1]()).default as HskWord[]
export const loadExamples = async (): Promise<HskExample[]> => (await import('./hsk/examples.json')).default as HskExample[]

/** Longest-match split into listed words; anything else stays one character at a time. */
export function splitWords(text: string, lexicon: Map<string, HskWord>): string[] {
  const chars = [...text], parts: string[] = []
  for (let index = 0; index < chars.length;) {
    let length = Math.min(4, chars.length - index)
    while (length > 1 && !lexicon.has(chars.slice(index, index + length).join(''))) length--
    parts.push(chars.slice(index, index + length).join(''))
    index += length
  }
  return parts
}
