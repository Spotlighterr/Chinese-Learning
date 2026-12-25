// Files are named after the word or numbered syllable, e.g. hsk/cmn-谢谢, syllabs/cmn-ma1.
export const recordingUrl = (file: string) => `/audio/${file.split('/').map(encodeURIComponent).join('/')}.mp3`
export const wordFile = (hanzi: string) => `hsk/cmn-${hanzi}`

// The tone examples are not all in the word set, so they use the numbered syllables.
const toneExamples: Record<string, string> = { 妈: 'ma1', 麻: 'ma2', 马: 'ma3', 骂: 'ma4' }
let playing: HTMLAudioElement | null = null

function synthesize(text: string): boolean {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return false
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'zh-CN'
  utterance.rate = 0.85
  const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith('zh'))
  if (voice) utterance.voice = voice
  window.speechSynthesis.speak(utterance)
  return true
}

/** Plays a human recording when one exists, otherwise the browser voice. False when neither can start. */
export function speakChinese(text: string, file?: string): boolean {
  playing?.pause()
  window.speechSynthesis?.cancel()
  const target = file ?? (toneExamples[text] ? `syllabs/cmn-${toneExamples[text]}` : /^\p{Script=Han}{1,6}$/u.test(text) ? wordFile(text) : null)
  if (!target || !('Audio' in window)) return synthesize(text)
  const audio = new Audio(recordingUrl(target))
  playing = audio
  audio.play().catch((error: Error) => { if (error.name !== 'AbortError' && playing === audio) synthesize(text) })
  return true
}
