import { useState } from 'react'
import { sentenceHanzi, sentences, type Locale } from '../data/curriculum'
import { grammarPatterns } from '../data/grammar'
import { levelPatterns } from '../data/grammar-hsk'
import { sandhiRules, soundGroups, tones, type SoundRow } from '../data/phonetics'
import { t } from '../i18n'
import { speakChinese, wordFile } from '../speech'
import { loadLevel, type HskWord } from '../data/hsk'
import { Shadow } from './Shadow'

const syllables = ['ma', 'ba', 'shi', 'ji', 'qi', 'xi', 'zhi', 'chi', 'li', 'yi', 'wu', 'yu', 'da', 'ta', 'fu', 'ge', 'he', 'guo', 'xue', 'mai']

function Trainer({ locale }: { locale: Locale }) {
  const [source, setSource] = useState(0)
  const [syllable, setSyllable] = useState('ma1')
  const [word, setWord] = useState<HskWord | null>(null)

  async function pickWord(level: number) {
    const list = await loadLevel(level)
    setWord(list[Math.floor(Math.random() * list.length)])
  }
  function choose(value: number) {
    setSource(value); setWord(null)
    if (value) void pickWord(value)
  }

  return <article><h2>{t(locale, 'trainerTitle')}</h2>
    <div className="pattern-examples">{[0, 1, 2, 3, 4, 5, 6].map((item) => <button key={item} type="button" aria-pressed={source === item} onClick={() => choose(item)}>{item ? `HSK ${item}` : t(locale, 'syllable')}</button>)}</div>
    {source === 0 ? <>
      <p><select aria-label={t(locale, 'syllable')} value={syllable.slice(0, -1)} onChange={(event) => setSyllable(event.target.value + syllable.slice(-1))}>{syllables.map((item) => <option key={item}>{item}</option>)}</select>
        {' '}{[1, 2, 3, 4].map((tone) => <button key={tone} type="button" aria-pressed={syllable.endsWith(String(tone))} onClick={() => setSyllable(syllable.slice(0, -1) + tone)}>{tone}</button>)}</p>
      <Shadow key={syllable} file={`syllabs/cmn-${syllable}`} text={syllable} locale={locale} />
    </> : word && <>
      <p><strong lang="zh-Hans" className="hsk-big">{word.hanzi}</strong> {word.pinyin} · {locale === 'vi-VN' ? word.vi : word.en}</p>
      <Shadow key={word.hanzi} file={wordFile(word.hanzi)} text={word.hanzi} locale={locale} />
      <button type="button" onClick={() => void pickWord(source)}>{t(locale, 'anotherWord')}</button>
    </>}
  </article>
}

export function SoundsView({ locale }: { locale: Locale }) {
  const [silent, setSilent] = useState(false)
  const say = (text: string) => { if (!speakChinese(text)) setSilent(true) }
  const table = (rows: SoundRow[]) => <ul className="sound-rows">{rows.map((row) => <li key={row.symbol}>
    <strong>{row.symbol}</strong>
    <button type="button" onClick={() => say(row.example)} aria-label={`${t(locale, 'play')} ${row.pinyin}`}><span lang="zh-Hans">{row.example}</span> {row.pinyin} 🔊</button>
    <p>{row.tip[locale]}</p>
  </li>)}</ul>
  return <section className="reference">
    <h1>{t(locale, 'soundsTitle')}</h1>
    <p>{t(locale, 'soundsLead')}</p>
    {silent && <p role="alert">{t(locale, 'noVoice')}</p>}
    <Trainer locale={locale} />
    <article><h2>{t(locale, 'tonesTitle')}</h2>{table(tones)}</article>
    <article><h2>{t(locale, 'sandhiTitle')}</h2><ul className="sound-rows">{sandhiRules.map((rule) => <li key={rule.id}>
      <button type="button" onClick={() => say(rule.example)}><span lang="zh-Hans">{rule.example}</span> 🔊</button>
      <p>{rule.rule[locale]} <em>{rule.pinyin}</em></p>
    </li>)}</ul></article>
    {soundGroups.map((group) => <article key={group.id}><h2>{group.title[locale]}</h2><p>{group.note[locale]}</p>{table(group.rows)}</article>)}
  </section>
}

export function GrammarView({ locale, onOpenSentence }: { locale: Locale; onOpenSentence: (id: string) => void }) {
  const [level, setLevel] = useState(1)
  return <section className="reference">
    <h1>{t(locale, 'grammarTitle')}</h1>
    <p>{t(locale, 'grammarLead')}</p>
    <div className="pattern-examples">{[1, 2, 3, 4, 5, 6].map((item) => <button key={item} type="button" aria-pressed={level === item} onClick={() => setLevel(item)}>HSK {item}</button>)}</div>
    {levelPatterns.filter((item) => item.level === level).map((item) => <article key={item.pattern}>
      <h2 lang="zh-Hans">{item.pattern}</h2>
      <p>{locale === 'vi-VN' ? item.vi : item.en}</p>
      <p><button type="button" lang="zh-Hans" onClick={() => speakChinese(item.example)}>{item.example} 🔊</button></p>
      <p>{item.pinyin}</p>
      {locale === 'vi-VN' && <p>{item.translation}</p>}
    </article>)}
    {level === 1 && grammarPatterns.map((pattern) => <article key={pattern.id}>
      <h2><span lang="zh-Hans">{pattern.pattern}</span> <small>{pattern.title[locale]}</small></h2>
      <p>{pattern.explain[locale]}</p>
      <p><strong>{t(locale, 'compare')}:</strong> {pattern.compare[locale]}</p>
      <div className="pattern-examples">{pattern.sentenceIds.map((id) => <button key={id} type="button" lang="zh-Hans" onClick={() => onOpenSentence(id)}>{sentenceHanzi(sentences.find((sentence) => sentence.id === id)!)}</button>)}</div>
    </article>)}
  </section>
}
