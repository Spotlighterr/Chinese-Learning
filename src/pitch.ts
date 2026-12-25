// Pitch-contour comparison. It measures the melody of speech only, not consonants or vowels.
const targetRate = 11025

/** Fundamental frequency per 10 ms frame in semitones, voiced frames only. */
export function pitchContour(samples: Float32Array, sampleRate: number): number[] {
  const step = Math.max(1, Math.round(sampleRate / targetRate))
  const rate = sampleRate / step
  const signal = new Float32Array(Math.floor(samples.length / step))
  for (let i = 0; i < signal.length; i++) {
    let sum = 0
    for (let j = 0; j < step; j++) sum += samples[i * step + j]
    signal[i] = sum / step
  }
  const size = Math.round(rate * 0.04), hop = Math.round(rate * 0.01)
  const minLag = Math.floor(rate / 450), maxLag = Math.ceil(rate / 70)
  const frames: number[] = []
  for (let start = 0; start + size + maxLag < signal.length; start += hop) frames.push(start)
  const loudness = frames.map((start) => {
    let energy = 0
    for (let i = start; i < start + size; i++) energy += signal[i] * signal[i]
    return Math.sqrt(energy / size)
  })
  const floor = Math.max(0.005, loudness.reduce((max, value) => Math.max(max, value), 0) * 0.12)

  const pitch = frames.map((start, index) => {
    if (loudness[index] < floor) return null
    const correlation = new Array<number>(maxLag + 1).fill(0)
    let best = 0
    for (let lag = minLag; lag <= maxLag; lag++) {
      let cross = 0, left = 0, right = 0
      for (let i = start; i < start + size; i++) {
        cross += signal[i] * signal[i + lag]
        left += signal[i] * signal[i]
        right += signal[i + lag] * signal[i + lag]
      }
      correlation[lag] = cross / Math.sqrt(left * right || 1)
      best = Math.max(best, correlation[lag])
    }
    if (best < 0.6) return null
    // The first strong peak is the period; later ones are its multiples (octave errors).
    for (let lag = minLag + 1; lag < maxLag; lag++) {
      if (correlation[lag] >= best * 0.9 && correlation[lag] >= correlation[lag - 1] && correlation[lag] >= correlation[lag + 1]) return 12 * Math.log2(rate / lag)
    }
    return null
  }).filter((value): value is number => value !== null)

  // Median of five removes isolated jumps.
  return pitch.map((_, index) => median(pitch.slice(Math.max(0, index - 2), index + 3)))
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

/** Fixed-length contour centred on the speaker's own median, so voices of any register compare. */
export function normalizeContour(contour: number[], points = 50): number[] | null {
  if (contour.length < 8) return null
  const centre = median(contour)
  return Array.from({ length: points }, (_, index) => {
    const at = index * (contour.length - 1) / (points - 1), low = Math.floor(at), high = Math.ceil(at)
    return contour[low] + (contour[high] - contour[low]) * (at - low) - centre
  })
}

/** Mean semitone distance along the best time alignment, within a narrow warping window. */
export function contourDistance(a: number[], b: number[], window = 6): number {
  let previous = new Array<[number, number]>(b.length).fill([Infinity, 0])
  for (let i = 0; i < a.length; i++) {
    const current = new Array<[number, number]>(b.length).fill([Infinity, 0])
    for (let j = Math.max(0, i - window); j <= Math.min(b.length - 1, i + window); j++) {
      const before = i === 0 && j === 0 ? [[0, 0] as [number, number]] : [previous[j], previous[j - 1], current[j - 1]].filter(Boolean)
      const [cost, length] = before.reduce((best, item) => item[0] < best[0] ? item : best, [Infinity, 0] as [number, number])
      current[j] = [cost + Math.abs(a[i] - b[j]), length + 1]
    }
    previous = current
  }
  const [cost, length] = previous[b.length - 1]
  return cost / length
}

/** 0–100; null when either side has too little voiced sound to compare. */
export function pitchMatch(reference: number[], attempt: number[]): number | null {
  const a = normalizeContour(reference), b = normalizeContour(attempt)
  if (!a || !b) return null
  return Math.round(Math.max(0, Math.min(100, 100 - (contourDistance(a, b) - 0.6) * 40)))
}
