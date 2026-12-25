// Builds src/data/hsk/*.json from open datasets. See src/data/hsk/SOURCES.md.
// Usage: node scripts/build-hsk.mjs <folder containing hsk/ cvdict/ hanviet/ tatoeba/>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const sources = process.argv[2]
if (!sources) throw new Error('Usage: node scripts/build-hsk.mjs <sources-folder>')
const read = (path) => readFileSync(join(sources, path), 'utf8')
const lines = (path) => read(path).split(/\r?\n/).filter(Boolean)
const out = new URL('../src/data/hsk/', import.meta.url)
mkdirSync(out, { recursive: true })

const key = (hanzi, numeric) => `${hanzi}|${numeric.toLowerCase().replace(/u:|ü/g, 'v').replace(/[\s·,]/g, '')}`

const vietnamese = new Map()
for (const line of lines('cvdict/CVDICT.u8')) {
  const match = /^\S+ (\S+) \[([^\]]+)\] \/(.+)\/\s*$/.exec(line)
  if (!match) continue
  const id = key(match[1], match[2])
  vietnamese.set(id, [...vietnamese.get(id) ?? [], ...match[3].split('/')])
}

const hanViet = new Map()
for (const line of lines('hanviet/hanviet.csv').slice(1)) {
  const match = /^(.),\[(.*)\],(.*)$/u.exec(line)
  if (!match) continue
  const reading = match[2].split(',')[0].trim().replace(/^'|'$/g, '')
  if (reading) hanViet.set(key(match[1], match[3]), reading)
}
function hanVietOf(traditional, numeric) {
  const chars = [...traditional], syllables = numeric.split(/\s+/)
  if (chars.length !== syllables.length) return undefined
  const readings = chars.map((char, index) => hanViet.get(key(char, syllables[index])) ?? hanViet.get(`${char}|*`)
    // Neutral tones are not listed; use the reading only when every tone agrees.
    ?? (() => { const all = new Set([1, 2, 3, 4].map((tone) => hanViet.get(key(char, syllables[index].replace(/\d$/, String(tone))))).filter(Boolean)); return all.size === 1 ? [...all][0] : undefined })())
  return readings.every(Boolean) ? readings.join(' ') : undefined
}

// Words whose everyday reading is not the one with the most dictionary senses.
const primaryReading = { 了: 'le5', 的: 'de5', 地: 'de5', 得: 'de5', 着: 'zhe5', 过: 'guo4', 还: 'hai2', 长: 'chang2', 都: 'dou1', 和: 'he2', 只: 'zhi3', 为: 'wei4', 要: 'yao4', 大: 'da4', 没: 'mei2', 吧: 'ba5', 吗: 'ma5', 呢: 'ne5', 啊: 'a5', 个: 'ge4', 给: 'gei3', 好: 'hao3', 看: 'kan4', 行: 'xing2', 觉得: 'jue2de5', 教: 'jiao1', 种: 'zhong3', 重: 'zhong4', 中: 'zhong1', 会: 'hui4', 发: 'fa1', 分: 'fen1', 干: 'gan4', 几: 'ji3', 空: 'kong4', 难: 'nan2', 少: 'shao3', 数: 'shu4', 同: 'tong2', 为了: 'wei4le5', 因为: 'yin1wei4', 应: 'ying1', 当: 'dang1', 倒: 'dao4', 相: 'xiang1', 便宜: 'pian2yi5', 朝: 'chao2', 答应: 'da1ying5', 地道: 'di4dao5', 东西: 'dong1xi5', 喝: 'he1', 乐: 'le4', 假: 'jia4', 看来: 'kan4lai2', 量: 'liang4', 落: 'luo4', 强: 'qiang2', 曲: 'qu3', 似的: 'shi4de5', 弹: 'tan2', 挑: 'tiao1', 通: 'tong1', 吐: 'tu3', 吓: 'xia4', 咽: 'yan4', 扎: 'zha1', 占: 'zhan4', 正: 'zheng4', 转: 'zhuan3' }

// CVDICT has no entry under these spellings; glosses written for this app.
const fallbackVi = { 打篮球: 'chơi bóng rổ', 嘱咐: 'dặn dò', 系领带: 'thắt cà vạt', 致力于: 'dốc sức vào', 吩咐: 'dặn bảo', 公婆: 'bố mẹ chồng', 纽扣儿: 'cúc áo' }

// Dictionary markup is noise for learners: classifier notes, traditional variants and bracketed numeric Pinyin.
const tidy = (meaning) => meaning.replace(/[\u3400-\u9fff]+\|/gu, '').replace(/\s*\[[a-zü:]+[1-5](?:\s*[a-zü:]+[1-5])*\]/gi, '').trim()
// Syllables are written together, with an apostrophe before a, o and e.
const joinPinyin = (value) => value.split(/\s+/).reduce((word, syllable) => word + (word && /^[aāáǎàoōóǒòeēéěè]/i.test(syllable) ? "'" : '') + syllable, '')

const complete = JSON.parse(read('hsk/complete.json'))
const missing = []
const levels = [1, 2, 3, 4, 5, 6].map((level) => complete.filter((word) => word.level.includes(`old-${level}`))
  .sort((a, b) => a.frequency - b.frequency || a.simplified.localeCompare(b.simplified, 'zh'))
  .map((word) => {
    const forms = word.forms.map((form) => ({
      traditional: form.traditional, numeric: form.transcriptions.numeric, pinyin: form.transcriptions.pinyin,
      en: form.meanings, vi: [...new Set(vietnamese.get(key(word.simplified, form.transcriptions.numeric)) ?? [])],
    }))
    const wanted = primaryReading[word.simplified]
    const score = (form) => (wanted && key('', form.numeric) === key('', wanted) ? 1000 : 0)
      + (/^\p{Lu}/u.test(form.pinyin) ? 0 : 100)
      + (/^(surname|variant of|old variant)/.test(form.en[0]) ? 0 : 50) + Math.min(form.en.length, 40)
    forms.sort((a, b) => score(b) - score(a))
    const main = forms.find((form) => form.vi.length) ?? forms[0]
    if (!main.vi.length && !fallbackVi[word.simplified]) missing.push(word.simplified)
    const clean = (list) => [...new Set(list.filter((meaning) => !/^(CL:|LT:|Lượng từ:|surname |họ )/i.test(meaning)).map(tidy).filter(Boolean))].slice(0, 4)
    const vi = fallbackVi[word.simplified] ? [fallbackVi[word.simplified]] : clean(main.vi), en = clean(main.en)
    return {
      hanzi: word.simplified, pinyin: joinPinyin(main.pinyin),
      vi: (vi.length ? vi : main.vi.map(tidy)).join('; '), en: (en.length ? en : main.en).join('; '),
      hanViet: hanVietOf(main.traditional, main.numeric),
      other: forms.filter((form) => form !== main && form.vi.length && form.pinyin.toLowerCase() !== main.pinyin.toLowerCase()).slice(0, 2).map((form) => ({ pinyin: joinPinyin(form.pinyin), vi: clean(form.vi).join('; '), en: clean(form.en).join('; ') })).filter((form) => form.vi),
    }
  }))

levels.forEach((words, index) => writeFileSync(new URL(`level-${index + 1}.json`, out), JSON.stringify(words) + '\n'))

// Example sentences: Tatoeba Mandarin–Vietnamese pairs, simplified script, built only from HSK words.
const table = (path) => new Map(lines(path).map((line) => line.split('\t')).map((row) => [row[0], row]))
const cmn = table('tatoeba/cmn_sentences.tsv'), vie = table('tatoeba/vie_sentences.tsv')
const transcription = new Map(lines('tatoeba/cmn_transcriptions.tsv').map((line) => line.split('\t')).filter((row) => row[2] === 'Latn').map((row) => [row[0], row[4]]))
const levelOfWord = new Map()
levels.forEach((words, index) => words.forEach((word) => levelOfWord.set(word.hanzi, index + 1)))
const charLevel = new Map()
for (const [hanzi, level] of levelOfWord) for (const char of hanzi) charLevel.set(char, Math.min(level, charLevel.get(char) ?? 9))
const traditionalOnly = new Set()
for (const word of complete) for (const form of word.forms) [...form.traditional].forEach((char, i) => { if (char !== [...word.simplified][i]) traditionalOnly.add(char) })
for (const word of complete) for (const char of word.simplified) traditionalOnly.delete(char)

function sentenceLevel(text) {
  const chars = [...text]
  let index = 0, level = 1
  while (index < chars.length) {
    if (!/\p{Script=Han}/u.test(chars[index])) { index++; continue }
    let length = Math.min(4, chars.length - index)
    while (length && !levelOfWord.has(chars.slice(index, index + length).join(''))) length--
    // A compound outside the list still counts when each of its characters is taught.
    const found = length ? levelOfWord.get(chars.slice(index, index + length).join('')) : charLevel.get(chars[index])
    if (!found) return null
    level = Math.max(level, found)
    index += length || 1
  }
  return level
}

const tonePinyin = (numbered) => numbered.replace(/([a-zü:]+)([1-5])/gi, (_, syllable, tone) => {
  const base = syllable.replace(/u:|v/g, 'ü')
  if (tone === '5') return base
  const lower = base.toLowerCase()
  const at = lower.includes('a') ? lower.indexOf('a') : lower.includes('e') ? lower.indexOf('e') : lower.includes('ou') ? lower.indexOf('o') : Math.max(...[...'iouü'].map((vowel) => lower.lastIndexOf(vowel)))
  return at < 0 ? base : (base.slice(0, at + 1) + ['\u0304', '\u0301', '\u030c', '\u0300'][tone - 1] + base.slice(at + 1)).normalize('NFC')
}).replace(/\s+([.,?!。？！，])/g, '$1')

const examples = []
const seen = new Set()
for (const [from, to] of lines('tatoeba/cmn-vie_links.tsv').map((line) => line.split('\t'))) {
  const text = cmn.get(from)?.[2], meaning = vie.get(to)?.[2]
  if (!text || !meaning || seen.has(text) || text.length > 30 || [...text].some((char) => traditionalOnly.has(char))) continue
  const level = sentenceLevel(text), pinyin = transcription.get(from)
  if (!level || !pinyin) continue
  seen.add(text)
  examples.push({ id: Number(from), level, hanzi: text, pinyin: tonePinyin(pinyin), vi: meaning })
}
examples.sort((a, b) => a.level - b.level || a.hanzi.length - b.hanzi.length || a.id - b.id)
writeFileSync(new URL('examples.json', out), JSON.stringify(examples) + '\n')

console.log('words', levels.map((words) => words.length), 'total', levels.flat().length)
console.log('missing Vietnamese', missing.length, missing.slice(0, 60).join(' '))
console.log('with Han-Viet', levels.flat().filter((word) => word.hanViet).length)
console.log('examples by level', [1, 2, 3, 4, 5, 6].map((level) => examples.filter((item) => item.level === level).length))
