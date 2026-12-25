import level1 from '../src/data/hsk/level-1.json' with { type: 'json' }
import level2 from '../src/data/hsk/level-2.json' with { type: 'json' }
import level3 from '../src/data/hsk/level-3.json' with { type: 'json' }
import level4 from '../src/data/hsk/level-4.json' with { type: 'json' }
import level5 from '../src/data/hsk/level-5.json' with { type: 'json' }
import level6 from '../src/data/hsk/level-6.json' with { type: 'json' }

const levels = [level1, level2, level3, level4, level5, level6].map((words) => new Set(words.map((word) => word.hanzi)))

export const hasHskWord = (level: number, hanzi: string) => levels[level - 1]?.has(hanzi) ?? false
