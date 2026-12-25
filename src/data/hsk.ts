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

export type PracticeQuestion =
  | { kind: 'listen'; example: HskExample; answer: string; options: string[] }
  | { kind: 'cloze'; example: HskExample; answer: string; options: string[] }
  | { kind: 'order'; example: HskExample; answer: string; options: string[] }

/**
 * Sentence practice from attested examples: hear a sentence and pick its meaning, or fill in the
 * word removed from it. Cloze blanks a word of this level, so other levels' words are never tested.
 * From HSK 3, where the exam has a writing section, some sentences are rebuilt from shuffled words.
 */
export function buildPractice(examples: HskExample[], lexicon: Map<string, HskWord>, levelWords: HskWord[], listening: boolean, count = 10, random = Math.random, ordering = false): PracticeQuestion[] {
  const shuffle = <T>(items: T[]) => items.map((item) => [random(), item] as const).sort((a, b) => a[0] - b[0]).map(([, item]) => item)
  const inLevel = new Set(levelWords.map((word) => word.hanzi))
  const questions: PracticeQuestion[] = []
  for (const example of shuffle(examples)) {
    if (questions.length === count) break
    if (ordering && questions.length % 3 === 2) {
      // One clause only, so punctuation cannot give away or block the order.
      const body = example.hanzi.replace(/\p{P}+$/u, '')
      const parts = /\p{P}/u.test(body) ? [] : splitWords(body, lexicon)
      if (parts.length >= 4 && parts.length <= 8) {
        const mixed = shuffle(parts)
        questions.push({ kind: 'order', example, answer: body, options: mixed.join('') === body ? mixed.reverse() : mixed })
        continue
      }
    }
    if (listening && questions.length % (ordering ? 3 : 2) === 0) {
      const others = shuffle([...new Set(examples.map((item) => item.vi))].filter((vi) => vi !== example.vi)).slice(0, 3)
      if (others.length === 3) questions.push({ kind: 'listen', example, answer: example.vi, options: shuffle([example.vi, ...others]) })
      continue
    }
    const target = shuffle(splitWords(example.hanzi, lexicon).filter((part) => inLevel.has(part)))[0]
    if (!target) continue
    // Distractors share the target's length and do not already appear in the sentence.
    const others = shuffle(levelWords.filter((word) => word.hanzi !== target && word.hanzi.length === target.length && !example.hanzi.includes(word.hanzi))).slice(0, 3)
    if (others.length === 3) questions.push({ kind: 'cloze', example, answer: target, options: shuffle([target, ...others.map((word) => word.hanzi)]) })
  }
  return questions
}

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
