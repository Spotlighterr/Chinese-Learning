import type { Locale } from './data/curriculum'

const vi = {
  title: 'Từ vựng HSK 1–6', lead: 'Thang HSK 2.0, gần 5.000 từ. Học từng nhóm 10 từ; từ đã thuộc được đưa vào ôn tập giãn cách.',
  learn: 'Học từ mới', words: 'Danh sách từ', examples: 'Câu ví dụ', test: 'Kiểm tra cấp',
  loading: 'Đang tải…', listen: 'Nghe', hanViet: 'Hán-Việt', meaning: 'Nghĩa', next: 'Tiếp', retry: 'Thử lại', saveError: 'Không lưu được. Hãy thử lại.',
  startBatch: 'Học 10 từ', look: 'Xem', recall: 'Nhớ lại', right: 'Đúng.', wrong: 'Chưa đúng. Từ này sẽ quay lại.', batchDone: 'Xong một nhóm.', allLearned: 'Bạn đã học hết từ của cấp này.',
  search: 'Tìm theo chữ Hán, Pinyin hoặc nghĩa', learned: 'Đã học', unlisted: 'Từ này không nằm trong danh sách HSK.',
  testIntro: '20 câu gồm hiểu nghĩa, nghe và gõ chữ Hán. Đúng từ 16 câu là đạt. Đây là bài tự đánh giá từ vựng, không phải đề thi HSK.', startTest: 'Làm bài', passed: 'Đạt', failed: 'Chưa đạt',
  practice: 'Luyện nghe đọc', practiceIntro: '10 câu: nghe câu chọn nghĩa, điền từ còn thiếu, và từ HSK 3 có thêm sắp xếp câu. Không phải đề thi HSK.', askSentence: 'Nghe câu và chọn nghĩa.', askCloze: 'Chọn từ điền vào chỗ trống.', answerIs: 'Đáp án:', askOrder: 'Sắp xếp các từ thành câu.', undo: 'Bỏ từ cuối', check: 'Kiểm tra',
  askMeaning: 'Từ này nghĩa là gì?', askListen: 'Nghe và chọn nghĩa.', askType: 'Gõ chữ Hán bằng bộ gõ Pinyin.',
  credit: 'Dữ liệu: CC-CEDICT và CVDICT (CC BY-SA 4.0), complete-hsk-vocabulary (MIT), Tatoeba (CC BY 2.0 FR). Bản dịch tự động có thể còn sai. Giọng đọc: Audio-CMN, Yue Tan và Chen Wang (CC BY-SA 4.0).',
}
const en: typeof vi = {
  title: 'HSK 1–6 vocabulary', lead: 'The HSK 2.0 scale, nearly 5,000 words. Learn ten at a time; words you recall join spaced review.',
  learn: 'Learn words', words: 'Word list', examples: 'Example sentences', test: 'Level check',
  loading: 'Loading…', listen: 'Listen', hanViet: 'Sino-Vietnamese', meaning: 'Meaning', next: 'Next', retry: 'Retry', saveError: 'Could not save. Try again.',
  startBatch: 'Learn 10 words', look: 'Look', recall: 'Recall', right: 'Correct.', wrong: 'Not quite. This word will come back.', batchDone: 'Batch finished.', allLearned: 'You have learned every word in this level.',
  search: 'Search Hanzi, Pinyin or meaning', learned: 'Learned', unlisted: 'This word is not on the HSK list.',
  testIntro: '20 questions on meaning, listening and Hanzi typing. 16 correct passes. A vocabulary self-check, not an HSK exam.', startTest: 'Start', passed: 'Passed', failed: 'Not passed',
  practice: 'Sentence practice', practiceIntro: '10 questions: fill in the missing word, plus word ordering from HSK 3. Not an HSK exam.', askSentence: 'Listen and choose the meaning.', askCloze: 'Choose the missing word.', answerIs: 'Answer:', askOrder: 'Put the words in order.', undo: 'Remove last', check: 'Check',
  askMeaning: 'What does this word mean?', askListen: 'Listen and choose the meaning.', askType: 'Type the Hanzi with a Pinyin IME.',
  credit: 'Data: CC-CEDICT and CVDICT (CC BY-SA 4.0), complete-hsk-vocabulary (MIT), Tatoeba (CC BY 2.0 FR). Machine-assisted translations may contain errors. Examples are in Vietnamese. Voices: Audio-CMN, Yue Tan and Chen Wang (CC BY-SA 4.0).',
}

export const ht = (locale: Locale, key: keyof typeof vi) => (locale === 'vi-VN' ? vi : en)[key]
