import type { LocalizedText } from './curriculum.ts'

export type CourseUnit = {
  id: string
  stage: 'foundation'
  title: LocalizedText
  summary: LocalizedText
  lessonIds: string[]
}

// A versioned teaching sequence. HSK level mappings are added only after
// checking each item against a named official syllabus revision.
export const courseVersion = 'foundation-2026-12'
export const courseUnits: CourseUnit[] = [
  {
    id: 'sounds', stage: 'foundation',
    title: { 'vi-VN': 'Âm và thanh điệu', 'en-US': 'Sounds and tones' },
    summary: { 'vi-VN': 'Nghe phân biệt trước khi học từ.', 'en-US': 'Train your ear before words.' },
    lessonIds: ['four-tones', 'aspiration', 'tongue-position'],
  },
  {
    id: 'first-conversation', stage: 'foundation',
    title: { 'vi-VN': 'Bắt đầu giao tiếp', 'en-US': 'Start communicating' },
    summary: { 'vi-VN': 'Lời chào, giới thiệu bản thân và nói về việc học.', 'en-US': 'Greetings, introducing yourself and talking about studying.' },
    lessonIds: ['first-greeting', 'introduce-self', 'study-chinese'],
  },
  {
    id: 'reuse-patterns', stage: 'foundation',
    title: { 'vi-VN': 'Dùng lại mẫu câu', 'en-US': 'Reuse sentence patterns' },
    summary: { 'vi-VN': 'Đổi người/vật, thêm thời gian và ý muốn để tạo câu mới.', 'en-US': 'Add time and intention to build new sentences from familiar words.' },
    lessonIds: ['drink-water', 'go-school', 'want-study'],
  },
  {
    id: 'everyday-talk', stage: 'foundation',
    title: { 'vi-VN': 'Giao tiếp hằng ngày', 'en-US': 'Everyday conversation' },
    summary: { 'vi-VN': 'Cảm ơn, hỏi tên và nói thứ trong tuần.', 'en-US': 'Thank someone, ask a name and say a weekday.' },
    lessonIds: ['thank-someone', 'ask-a-name', 'say-weekday'],
  },
  {
    id: 'decode-sentences', stage: 'foundation',
    title: { 'vi-VN': 'Giải mã câu', 'en-US': 'Decode sentences' },
    summary: { 'vi-VN': 'Từ ghép, trật tự từ và manh mối gợi nghĩa/gợi âm.', 'en-US': 'Compound words, word order and meaning/sound clues.' },
    lessonIds: ['see-words', 'sound-clues', 'weather-clues'],
  },
  {
    id: 'asking', stage: 'foundation',
    title: { 'vi-VN': 'Hỏi và đáp', 'en-US': 'Questions and answers' },
    summary: { 'vi-VN': 'Câu hỏi 吗, 呢 và cách trả lời.', 'en-US': 'Questions with 吗 and 呢.' },
    lessonIds: ['how-are-you', 'im-fine', 'you-too', 'glad-to-meet'],
  },
  {
    id: 'people', stage: 'foundation',
    title: { 'vi-VN': 'Con người và gia đình', 'en-US': 'People and family' },
    summary: { 'vi-VN': 'Giới thiệu, phủ định và sở hữu.', 'en-US': 'Introductions, negation and possession.' },
    lessonIds: ['he-teacher', 'we-students', 'not-teacher', 'from-vietnam', 'who-is-he', 'my-mother', 'have-brother', 'how-old', 'dad-and-mum'],
  },
  {
    id: 'places-time', stage: 'foundation',
    title: { 'vi-VN': 'Nơi chốn và thời gian', 'en-US': 'Places and time' },
    summary: { 'vi-VN': 'Hỏi ở đâu, mấy giờ, khi nào.', 'en-US': 'Where, what time and when.' },
    lessonIds: ['where-teacher', 'mother-hospital', 'how-many-people', 'what-time', 'tomorrow-shop', 'hot-today'],
  },
  {
    id: 'daily-life', stage: 'foundation',
    title: { 'vi-VN': 'Mua sắm và sinh hoạt', 'en-US': 'Shopping and daily life' },
    summary: { 'vi-VN': 'Giá tiền, sở thích, việc đã làm.', 'en-US': 'Prices, likes and completed actions.' },
    lessonIds: ['how-much', 'buy-apples', 'no-money', 'ate-rice', 'like-tea', 'speak-chinese', 'yesterday-book', 'listen-and-read'],
  },
  {
    id: 'inference', stage: 'foundation',
    title: { 'vi-VN': 'Tự suy luận', 'en-US': 'Infer for yourself' },
    summary: { 'vi-VN': 'Đoán từ và chữ chưa học.', 'en-US': 'Work out unseen words.' },
    lessonIds: ['guess-compounds', 'guess-characters'],
  },
]

export const courseLessonIds = courseUnits.flatMap((unit) => unit.lessonIds)

export function recommendedLessonId(completedLessonIds: readonly string[]): string | null {
  const completed = new Set(completedLessonIds)
  return courseLessonIds.find((id) => !completed.has(id)) ?? null
}
