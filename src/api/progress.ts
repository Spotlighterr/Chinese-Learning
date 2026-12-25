export type LearningProfile = {
  level: 'new' | 'basic' | 'intermediate'
  targetHsk: number
  targetDate: string
  dailyMinutes: number
  handwriting: boolean
  explanationLocale: 'vi-VN' | 'en-US'
}

export type Progress = {
  completedSentenceIds: string[]
  savedWordIds: string[]
  attemptsCount: number
  bestBySentence: Record<string, { correct: number; extra: number; total: number }>
  profile: LearningProfile | null
  completedLessonIds: string[]
  passedExerciseIdsByLesson: Record<string, string[]>
  exerciseAttemptsCount: number
  dueReviewCount: number
}

export type SegmentationResult = {
  correct: number
  extra: number
  missing: number
  total: number
  perfect: boolean
  expected: number[]
}

async function request<T>(url: string, method: 'GET' | 'POST' = 'GET', body?: object): Promise<T> {
  const response = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) throw new Error(`API ${response.status}`)
  return response.json() as Promise<T>
}

export const progressApi = {
  hskTest: (level: number, answers: { hanzi: string; answer: string }[]) =>
    request<{ score: number; passed: boolean; progress: Progress }>('/api/hsk-test', 'POST', { level, answers }),
  get: () => request<Progress>('/api/progress'),
  saveProfile: (profile: LearningProfile) => request<Progress>('/api/profile', 'POST', profile),
  answerExercise: (lessonId: string, exerciseId: string, answer: number | string[] | string) =>
    request<{ correct: boolean; progress: Progress }>('/api/exercises', 'POST', { lessonId, exerciseId, answer }),
  dueReviews: () => request<{ wordIds: string[] }>('/api/reviews/due'),
  rateReview: (wordId: string, rating: 'again' | 'good') =>
    request<{ wordIds: string[]; progress: Progress }>('/api/reviews', 'POST', { wordId, rating }),
  saveWord: (wordId: string, saved: boolean) => request<Progress>('/api/progress/words', 'POST', { wordId, saved }),
  completeSentence: (sentenceId: string) => request<Progress>('/api/progress/sentences', 'POST', { sentenceId }),
  checkSegmentation: (sentenceId: string, positions: number[]) =>
    request<{ result: SegmentationResult; progress: Progress }>('/api/progress/segmentation', 'POST', { sentenceId, positions }),
}

export const accountApi = {
  me: () => request<{ email: string | null; origin?: string }>('/api/account/me'),
  login: (email: string, password: string) => request<{ email: string }>('/api/account/login', 'POST', { email, password }),
  register: (email: string, password: string, inviteCode: string) => request<{ email: string }>('/api/account/register', 'POST', { email, password, inviteCode }),
  logout: () => request<{ ok: boolean }>('/api/account/logout', 'POST', {}),
  logoutAll: () => request<{ ok: boolean }>('/api/account/logout-all', 'POST', {}),
  changePassword: (currentPassword: string, newPassword: string) => request<{ ok: boolean }>('/api/account/password', 'POST', { currentPassword, newPassword }),
  resetPassword: (code: string, password: string) => request<{ ok: boolean }>('/api/account/reset', 'POST', { code, password }),
  deleteAccount: (password: string) => request<{ ok: boolean }>('/api/account/delete', 'POST', { password }),
  transferCode: () => request<{ code: string }>('/api/account/transfer-code', 'POST', {}),
  claim: (code: string) => request<{ ok: boolean }>('/api/account/claim', 'POST', { code }),
}
