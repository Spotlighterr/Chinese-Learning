import { useEffect, useMemo, useState } from 'react'
import { progressApi, type Progress } from '../api/progress'
import type { Locale } from '../data/curriculum'
import { buildPractice, type PracticeQuestion, hskId, hskLevels, hskPassMark, hskSizes, hskTestSize, loadExamples, loadLevel, parseHskId, splitWords, type HskExample, type HskWord } from '../data/hsk'
import { ht } from '../hsk-i18n'
import { speakChinese, wordFile } from '../speech'
import { Shadow } from './Shadow'

type Tab = 'learn' | 'words' | 'examples' | 'practice' | 'test'
type Props = { locale: Locale; progress: Progress; onProgress: (value: Progress) => void }
const gloss = (word: HskWord, locale: Locale) => locale === 'vi-VN' ? word.vi : word.en
const batchSize = 10
const pageSize = 50

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]] }
  return copy
}
// Three distractors whose meaning differs from the answer, plus the answer.
const choicesFor = (word: HskWord, pool: HskWord[], locale: Locale) =>
  shuffle([word, ...shuffle(pool.filter((item) => item.hanzi !== word.hanzi && gloss(item, locale) !== gloss(word, locale))).slice(0, 3)])

export function WordDetail({ word, locale }: { word: HskWord; locale: Locale }) {
  return <div className="hsk-detail">
    <button type="button" className="hsk-speak" onClick={() => speakChinese(word.hanzi)} aria-label={`${ht(locale, 'listen')} ${word.hanzi}`}><strong lang="zh-Hans">{word.hanzi}</strong> 🔊</button>
    <span className="hsk-pinyin">{word.pinyin}</span>
    <span>{gloss(word, locale)}</span>
    {word.hanViet && locale === 'vi-VN' && <small>{ht(locale, 'hanViet')}: {word.hanViet}</small>}
    {word.other.map((reading) => <small key={reading.pinyin}>{reading.pinyin}: {locale === 'vi-VN' ? reading.vi : reading.en}</small>)}
  </div>
}

export function HskView({ locale, progress, onProgress }: Props) {
  const [level, setLevel] = useState(1)
  const [tab, setTab] = useState<Tab>('learn')
  const [words, setWords] = useState<HskWord[] | null>(null)
  const learned = useMemo(() => {
    const counts = hskLevels.map(() => new Set<string>())
    for (const id of progress.savedWordIds) { const parsed = parseHskId(id); if (parsed) counts[parsed.level - 1].add(parsed.hanzi) }
    return counts
  }, [progress.savedWordIds])

  useEffect(() => {
    let current = true
    setWords(null)
    void loadLevel(level).then((value) => { if (current) setWords(value) })
    return () => { current = false }
  }, [level])

  return <section className="reference hsk">
    <h1>{ht(locale, 'title')}</h1>
    <p>{ht(locale, 'lead')}</p>
    <div className="hsk-levels">{hskLevels.map((item) => <button key={item} type="button" aria-pressed={level === item} onClick={() => setLevel(item)}>
      <strong>HSK {item}</strong><small>{learned[item - 1].size}/{hskSizes[item - 1]}{progress.passedExerciseIdsByLesson[`hsk-test-${item}`]?.length ? ' ✓' : ''}</small>
    </button>)}</div>
    <div className="hsk-tabs">{(['learn', 'words', 'examples', 'practice', 'test'] as const).map((item) => <button key={item} type="button" aria-current={tab === item ? 'page' : undefined} onClick={() => setTab(item)}>{ht(locale, item)}</button>)}</div>
    {!words ? <p>{ht(locale, 'loading')}</p>
      : tab === 'learn' ? <Learn key={level} level={level} words={words} learned={learned[level - 1]} locale={locale} onProgress={onProgress} />
      : tab === 'words' ? <WordList key={level} words={words} learned={learned[level - 1]} locale={locale} />
      : tab === 'examples' ? <Examples key={level} level={level} locale={locale} />
      : tab === 'practice' ? <Practice key={`${level}-${locale}`} level={level} words={words} locale={locale} />
      : <Test key={level} level={level} words={words} locale={locale} onProgress={onProgress} />}
    <p className="hsk-credit">{ht(locale, 'credit')}</p>
  </section>
}

function Learn({ level, words, learned, locale, onProgress }: { level: number; words: HskWord[]; learned: Set<string>; locale: Locale; onProgress: (value: Progress) => void }) {
  const [batch, setBatch] = useState<HskWord[]>([])
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<'study' | 'quiz'>('study')
  const [picked, setPicked] = useState<string | null>(null)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const word = batch[index]
  const options = useMemo(() => word ? choicesFor(word, words, locale) : [], [word, words, locale, phase])

  const start = () => { setBatch(words.filter((item) => !learned.has(item.hanzi)).slice(0, batchSize)); setIndex(0); setPhase('study'); setPicked(null) }

  // A correct answer adds the word to spaced review; a wrong one stays in the batch.
  async function answer(choice: HskWord) {
    setPicked(choice.hanzi)
    if (choice.hanzi !== word.hanzi) return
    setBusy(true); setError(false)
    try {
      const id = hskId(level, word.hanzi)
      await progressApi.saveWord(id, true)
      onProgress((await progressApi.rateReview(id, 'good')).progress)
    } catch { setError(true) } finally { setBusy(false) }
  }

  function next() {
    setPicked(null); setError(false)
    if (phase === 'study') { if (index + 1 < batch.length) setIndex(index + 1); else { setPhase('quiz'); setIndex(0); setBatch(shuffle(batch)) } }
    else if (picked !== word.hanzi) { setBatch([...batch.slice(0, index), ...batch.slice(index + 1), word]) }
    else setIndex(index + 1)
  }

  if (!word) return <div className="hsk-card">
    {batch.length > 0 && <p role="status">{ht(locale, 'batchDone')}</p>}
    {words.every((item) => learned.has(item.hanzi)) ? <p>{ht(locale, 'allLearned')}</p> : <button type="button" className="learning-primary" onClick={start}>{ht(locale, 'startBatch')}</button>}
  </div>
  return <div className="hsk-card">
    <span className="eyebrow">{ht(locale, phase === 'study' ? 'look' : 'recall')} · {index + 1}/{batch.length}</span>
    {phase === 'study' ? <><WordDetail word={word} locale={locale} /><Shadow key={word.hanzi} file={wordFile(word.hanzi)} text={word.hanzi} locale={locale} /><button type="button" className="learning-primary" onClick={next}>{ht(locale, 'next')}</button></> : <>
      <strong className="hsk-big" lang="zh-Hans">{word.hanzi}</strong>
      <div className="answer-options">{options.map((option) => <button key={option.hanzi} type="button" disabled={picked !== null} className={picked === option.hanzi ? 'active' : ''} onClick={() => answer(option)}>{gloss(option, locale)}</button>)}</div>
      {picked !== null && <><p role="status">{ht(locale, picked === word.hanzi ? 'right' : 'wrong')}</p><WordDetail word={word} locale={locale} />
        {error && <p role="alert">{ht(locale, 'saveError')}</p>}
        <button type="button" className="learning-primary" disabled={busy} onClick={error ? () => answer(word) : next}>{ht(locale, error ? 'retry' : 'next')}</button></>}
    </>}
  </div>
}

function WordList({ words, learned, locale }: { words: HskWord[]; learned: Set<string>; locale: Locale }) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  // Search ignores tone marks and Vietnamese diacritics so it works from any keyboard.
  const fold = (value: string) => value.normalize('NFD').replace(/\p{Mn}/gu, '').replace(/đ/g, 'd').toLowerCase().replace(/[\s']/g, '')
  const needle = fold(query)
  const found = needle ? words.filter((word) => [word.hanzi, word.pinyin, word.vi, word.en, word.hanViet ?? ''].some((value) => fold(value).includes(needle))) : words
  const pages = Math.max(1, Math.ceil(found.length / pageSize))
  return <div>
    <label className="hsk-search">{ht(locale, 'search')}<input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setPage(0) }} /></label>
    <ul className="hsk-list">{found.slice(page * pageSize, (page + 1) * pageSize).map((word) => <li key={word.hanzi}><WordDetail word={word} locale={locale} />{learned.has(word.hanzi) && <span aria-label={ht(locale, 'learned')}>✓</span>}</li>)}</ul>
    <div className="hsk-pager"><button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>←</button><span>{page + 1}/{pages}</span><button type="button" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>→</button></div>
  </div>
}

function Examples({ level, locale }: { level: number; locale: Locale }) {
  const [examples, setExamples] = useState<HskExample[]>([])
  const [lexicon, setLexicon] = useState(new Map<string, HskWord>())
  const [index, setIndex] = useState(0)
  const [showPinyin, setShowPinyin] = useState(false)
  const [showMeaning, setShowMeaning] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)

  useEffect(() => {
    let current = true
    void Promise.all([loadExamples(), ...hskLevels.filter((item) => item <= level).map(loadLevel)]).then(([all, ...lists]) => {
      if (!current) return
      setExamples((all as HskExample[]).filter((item) => item.level === level))
      setLexicon(new Map((lists as HskWord[][]).flat().map((word) => [word.hanzi, word])))
    })
    return () => { current = false }
  }, [level])

  const example = examples[index]
  if (!example) return <p>{ht(locale, 'loading')}</p>
  const go = (to: number) => { setIndex(to); setShowPinyin(false); setShowMeaning(false); setSelected(null) }
  const word = selected ? lexicon.get(selected) : undefined
  return <div className="hsk-card">
    <span className="eyebrow">{index + 1}/{examples.length}</span>
    <p className="hsk-sentence" lang="zh-Hans">{splitWords(example.hanzi, lexicon).map((part, i) => /\p{Script=Han}/u.test(part)
      ? <button key={i} type="button" aria-pressed={selected === part} onClick={() => setSelected(part)}>{part}</button> : <span key={i}>{part}</span>)}</p>
    <div className="exercise-actions">
      <button type="button" onClick={() => speakChinese(example.hanzi)}>🔊 {ht(locale, 'listen')}</button>
      <button type="button" aria-pressed={showPinyin} onClick={() => setShowPinyin(!showPinyin)}>Pinyin</button>
      <button type="button" aria-pressed={showMeaning} onClick={() => setShowMeaning(!showMeaning)}>{ht(locale, 'meaning')}</button>
    </div>
    {showPinyin && <p>{example.pinyin}</p>}
    {showMeaning && <p lang="vi">{example.vi}</p>}
    {selected && (word ? <WordDetail word={word} locale={locale} /> : <p>{ht(locale, 'unlisted')}</p>)}
    <div className="hsk-pager"><button type="button" disabled={index === 0} onClick={() => go(index - 1)}>←</button><button type="button" disabled={index + 1 >= examples.length} onClick={() => go(index + 1)}>→</button></div>
    <small>Tatoeba #{example.id}</small>
  </div>
}

function Practice({ level, words, locale }: { level: number; words: HskWord[]; locale: Locale }) {
  const [questions, setQuestions] = useState<PracticeQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [busy, setBusy] = useState(false)
  const [order, setOrder] = useState<number[]>([])
  const question = questions[index]

  async function start() {
    setBusy(true)
    const [examples, ...lists] = await Promise.all([loadExamples(), ...hskLevels.filter((item) => item <= level).map(loadLevel)])
    const lexicon = new Map((lists as HskWord[][]).flat().map((word) => [word.hanzi, word]))
    // Listening options are Vietnamese translations, so the English interface gets cloze only.
    setQuestions(buildPractice((examples as HskExample[]).filter((item) => item.level === level), lexicon, words, locale === 'vi-VN', 10, Math.random, level >= 3))
    setIndex(0); setPicked(null); setOrder([]); setScore(0); setBusy(false)
  }
  function pick(option: string) { setPicked(option); if (option === question.answer) setScore(score + 1) }

  if (!question) return <div className="hsk-card">
    {questions.length > 0 ? <p role="status"><strong>{score}/{questions.length}</strong></p> : <p>{ht(locale, 'practiceIntro')}</p>}
    <button type="button" className="learning-primary" disabled={busy} onClick={start}>{ht(locale, 'startTest')}</button>
  </div>
  return <div className="hsk-card">
    <span className="eyebrow">{index + 1}/{questions.length}</span>
    {question.kind === 'listen'
      ? <><p>{ht(locale, 'askSentence')}</p><button type="button" className="learning-primary" onClick={() => speakChinese(question.example.hanzi)}>🔊 {ht(locale, 'listen')}</button></>
      : question.kind === 'cloze' ? <><p>{ht(locale, 'askCloze')}</p><p className="hsk-sentence" lang="zh-Hans">{question.example.hanzi.replace(question.answer, '＿＿')}</p></>
      : <><p>{ht(locale, 'askOrder')}</p><p className="hsk-sentence" lang="zh-Hans">{order.map((i) => question.options[i]).join('') || '＿＿'}</p></>}
    {question.kind === 'order'
      ? <><div className="answer-options" lang="zh-Hans">{question.options.map((option, i) => <button key={`${index}-${i}`} type="button" disabled={picked !== null || order.includes(i)} onClick={() => setOrder([...order, i])}>{option}</button>)}</div>
        {picked === null && <div className="exercise-actions">
          <button type="button" disabled={!order.length} onClick={() => setOrder(order.slice(0, -1))}>{ht(locale, 'undo')}</button>
          <button type="button" disabled={order.length < question.options.length} onClick={() => pick(order.map((i) => question.options[i]).join(''))}>{ht(locale, 'check')}</button>
        </div>}</>
      : <div className="answer-options">{question.options.map((option) => <button key={`${index}-${option}`} type="button" disabled={picked !== null} className={picked === option ? 'active' : ''} onClick={() => pick(option)}>{option}</button>)}</div>}
    {picked !== null && <><p role="status">{picked === question.answer ? ht(locale, 'right') : `${ht(locale, 'answerIs')} ${question.answer}`}</p>
      <p lang="zh-Hans">{question.example.hanzi}</p><p>{question.example.pinyin}</p><p lang="vi">{question.example.vi}</p>
      <button type="button" className="learning-primary" onClick={() => { setIndex(index + 1); setPicked(null); setOrder([]) }}>{ht(locale, 'next')}</button></>}
  </div>
}

type Question = { word: HskWord; kind: 'meaning' | 'listen' | 'type'; options: HskWord[] }

function Test({ level, words, locale, onProgress }: { level: number; words: HskWord[]; locale: Locale; onProgress: (value: Progress) => void }) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<string[]>([])
  const [typed, setTyped] = useState('')
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null)
  const [error, setError] = useState(false)
  const question = questions[answers.length]

  const start = () => {
    setAnswers([]); setTyped(''); setResult(null); setError(false)
    setQuestions(shuffle(words).slice(0, hskTestSize).map((word, index) => ({ word, kind: (['meaning', 'listen', 'type'] as const)[index % 3], options: choicesFor(word, words, locale) })))
  }
  async function submit(all: string[]) {
    setError(false)
    try {
      const response = await progressApi.hskTest(level, questions.map((item, index) => ({ hanzi: item.word.hanzi, answer: all[index] })))
      setResult(response); onProgress(response.progress)
    } catch { setError(true) }
  }
  function record(value: string) {
    const all = [...answers, value]
    setAnswers(all); setTyped('')
    if (all.length === questions.length) void submit(all)
  }

  if (!questions.length) return <div className="hsk-card"><p>{ht(locale, 'testIntro')}</p><button type="button" className="learning-primary" onClick={start}>{ht(locale, 'startTest')}</button></div>
  if (!question) return <div className="hsk-card">
    {result ? <><p role="status"><strong>{result.score}/{hskTestSize}</strong> · {ht(locale, result.passed ? 'passed' : 'failed')} ({hskPassMark}/{hskTestSize})</p>
      <ul className="hsk-list">{questions.map((item, index) => answers[index].trim() !== item.word.hanzi && <li key={item.word.hanzi}><WordDetail word={item.word} locale={locale} /></li>)}</ul>
      <button type="button" className="learning-primary" onClick={start}>{ht(locale, 'startTest')}</button></>
      : error ? <><p role="alert">{ht(locale, 'saveError')}</p><button type="button" onClick={() => submit(answers)}>{ht(locale, 'retry')}</button></> : <p>{ht(locale, 'loading')}</p>}
  </div>
  return <div className="hsk-card">
    <span className="eyebrow">{answers.length + 1}/{questions.length}</span>
    {question.kind === 'meaning' && <><p>{ht(locale, 'askMeaning')}</p><strong className="hsk-big" lang="zh-Hans">{question.word.hanzi}</strong></>}
    {question.kind === 'listen' && <><p>{ht(locale, 'askListen')}</p><button type="button" className="learning-primary" onClick={() => speakChinese(question.word.hanzi)}>🔊 {ht(locale, 'listen')}</button></>}
    {question.kind === 'type'
      ? <form onSubmit={(event) => { event.preventDefault(); if (typed.trim()) record(typed) }}><p>{ht(locale, 'askType')}</p><p><strong>{question.word.pinyin}</strong> · {gloss(question.word, locale)}</p><input lang="zh-Hans" autoComplete="off" autoFocus value={typed} onChange={(event) => setTyped(event.target.value)} aria-label={ht(locale, 'askType')} /> <button type="submit" className="learning-primary">{ht(locale, 'next')}</button></form>
      : <div className="answer-options">{question.options.map((option) => <button key={`${answers.length}-${option.hanzi}`} type="button" onClick={() => record(option.hanzi)}>{gloss(option, locale)}</button>)}</div>}
  </div>
}
