import { useEffect, useRef, useState } from 'react'
import type { Locale } from '../data/curriculum'
import { normalizeContour, pitchContour, pitchMatch } from '../pitch'
import { recordingUrl, speakChinese } from '../speech'

const copy = {
  'vi-VN': { listen: 'Nghe người bản ngữ', record: 'Ghi âm giọng mình', stop: 'Dừng và so', model: 'Mẫu', you: 'Bạn', match: 'Độ khớp đường cao độ', good: 'Khớp', near: 'Gần đúng', off: 'Lệch', short: 'Âm thu được quá ngắn hoặc quá nhỏ. Hãy đọc to và rõ hơn.', missing: 'Chưa có bản thu người thật cho từ này.', microphone: 'Cần micro và kết nối HTTPS để ghi âm.', note: 'Chỉ so độ lên xuống của giọng với một người đọc mẫu. Không kiểm tra phụ âm, nguyên âm, và khó phân biệt thanh cao bằng với thanh thấp bằng.', graph: 'Đường cao độ của mẫu và của bạn' },
  'en-US': { listen: 'Hear a native speaker', record: 'Record yourself', stop: 'Stop and compare', model: 'Model', you: 'You', match: 'Pitch-contour match', good: 'Matches', near: 'Close', off: 'Off', short: 'Too little voice was captured. Speak louder and more clearly.', missing: 'No human recording for this word yet.', microphone: 'Recording needs a microphone and HTTPS.', note: 'Compares only the rise and fall of your voice with one model speaker. It does not check consonants or vowels, and struggles to tell high-level from low-level tones.', graph: 'Pitch of the model and of your recording' },
}

async function contourOf(data: ArrayBuffer): Promise<number[]> {
  const context = new AudioContext()
  try {
    const buffer = await context.decodeAudioData(data)
    return pitchContour(buffer.getChannelData(0), buffer.sampleRate)
  } finally { await context.close() }
}

const line = (values: number[]) => values.map((value, index) => `${index * 300 / (values.length - 1)},${60 - Math.max(-12, Math.min(12, value)) * 4.5}`).join(' ')

type Result = { score: number; model: number[]; own: number[] } | 'short' | 'missing' | 'microphone'

/** Shadow one recorded word or syllable and compare pitch contours. Render with a key per target. */
export function Shadow({ file, text, locale }: { file: string; text: string; locale: Locale }) {
  const c = copy[locale]
  const [recording, setRecording] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [own, setOwn] = useState<string | null>(null)
  const recorder = useRef<MediaRecorder | null>(null)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; if (recorder.current?.state === 'recording') recorder.current.stop() }
  }, [])
  useEffect(() => () => { if (own) URL.revokeObjectURL(own) }, [own])

  async function compare(blob: Blob) {
    const response = await fetch(recordingUrl(file))
    if (!response.ok) return setResult('missing')
    try {
      const [model, attempt] = await Promise.all([response.arrayBuffer().then(contourOf), blob.arrayBuffer().then(contourOf)])
      const score = pitchMatch(model, attempt)
      if (alive.current) setResult(score === null ? 'short' : { score, model: normalizeContour(model)!, own: normalizeContour(attempt)! })
    } catch { if (alive.current) setResult('short') }
  }

  async function toggle() {
    if (recording) return recorder.current?.stop()
    setResult(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const chunks: BlobPart[] = []
      const media = new MediaRecorder(stream)
      media.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data) }
      media.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        if (!alive.current) return
        setRecording(false)
        const blob = new Blob(chunks, { type: media.mimeType })
        setOwn(URL.createObjectURL(blob))
        void compare(blob)
      }
      recorder.current = media
      media.start()
      setRecording(true)
    } catch { setResult('microphone') }
  }

  return <div className="shadow">
    <div className="exercise-actions">
      <button type="button" onClick={() => speakChinese(text, file)}>🔊 {c.listen}</button>
      <button type="button" aria-pressed={recording} onClick={toggle}>{recording ? c.stop : `🎙 ${c.record}`}</button>
      {own && !recording && <audio controls src={own} />}
    </div>
    {typeof result === 'string' && <p role="alert">{c[result]}</p>}
    {result && typeof result === 'object' && <>
      <p role="status"><strong>{c.match}: {result.score}/100</strong> · {c[result.score >= 80 ? 'good' : result.score >= 50 ? 'near' : 'off']}</p>
      <svg className="contour" viewBox="0 0 300 120" role="img" aria-label={c.graph}><polyline className="model" points={line(result.model)} /><polyline className="own" points={line(result.own)} /></svg>
      <small><span className="key model">{c.model}</span> <span className="key own">{c.you}</span></small>
    </>}
    <small>{c.note}</small>
  </div>
}
