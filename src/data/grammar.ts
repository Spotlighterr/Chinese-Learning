import type { LocalizedText } from './curriculum.ts'

const L = (vi: string, en: string): LocalizedText => ({ 'vi-VN': vi, 'en-US': en })

export type GrammarPattern = { id: string; pattern: string; title: LocalizedText; explain: LocalizedText; compare: LocalizedText; sentenceIds: string[] }

const g = (id: string, pattern: string, title: [string, string], explain: [string, string], compare: [string, string], sentenceIds: string): GrammarPattern =>
  ({ id, pattern, title: L(...title), explain: L(...explain), compare: L(...compare), sentenceIds: sentenceIds.split(' ') })

export const grammarPatterns: GrammarPattern[] = [
  g('shi', 'A 是 B', ['Nối hai danh từ', 'Linking two nouns'], ['是 nối người/vật với danh từ. Phủ định: 不是.', '是 links nouns. Negative: 不是.'], ['Giống “là”, nhưng không dùng trước tính từ.', 'Like “to be”, but never before adjectives.'], 'identity he-teacher not-teacher'),
  g('adjective', 'S + 很 + Adj', ['Tính từ làm vị ngữ', 'Adjective predicates'], ['Tính từ đứng làm vị ngữ, thường kèm 很.', 'An adjective is the predicate, usually with 很.'], ['Như “trời nóng” — tiếng Việt cũng không cần “là”.', 'No copula, as in Vietnamese.'], 'im-fine hot-today'),
  g('ma', '… 吗？', ['Câu hỏi có/không', 'Yes–no questions'], ['Thêm 吗 vào cuối câu kể.', 'Add 吗 to a statement.'], ['Gần với “…không?” ở cuối câu.', 'Like a Vietnamese final “không?”.'], 'how-are-you'),
  g('question-word', '什么 · 谁 · 哪儿 · 几', ['Từ để hỏi đứng tại chỗ', 'Question words stay in place'], ['Đặt từ hỏi vào đúng vị trí của câu trả lời; không thêm 吗.', 'Put the question word where the answer goes; no 吗.'], ['Trật tự giống tiếng Việt: “Bạn tên gì?”, “Thầy ở đâu?”.', 'Same order as Vietnamese.'], 'ask-name who-is-he where-teacher how-many-people'),
  g('ne', 'X 呢？', ['Hỏi tiếp', 'Follow-up questions'], ['Hỏi lại điều vừa nói về đối tượng khác.', 'Ask the same thing about another subject.'], ['“Còn bạn thì sao?”', '“And you?”'], 'you-too'),
  g('possessive', 'A 的 B', ['Sở hữu và bổ nghĩa', 'Possession and modification'], ['Phần bổ nghĩa luôn đứng trước danh từ chính.', 'Modifiers always precede the noun.'], ['Ngược tiếng Việt: 我的书 = sách của tôi.', 'Reverse of Vietnamese order.'], 'my-mother'),
  g('negation', '不 / 没', ['Hai cách phủ định', 'Two negations'], ['不 phủ định thói quen, ý muốn, tính chất. 没 phủ định 有 và việc chưa xảy ra.', '不 negates habits, wishes and qualities; 没 negates 有 and events that did not happen.'], ['Tương ứng gần “không” và “chưa/không có”.', 'Roughly “không” and “chưa”.'], 'not-teacher no-money'),
  g('time', '(时间) S (时间) V', ['Thời gian trước hành động', 'Time before the action'], ['Từ chỉ thời gian đứng đầu câu hoặc ngay sau chủ ngữ.', 'Time words go first or right after the subject.'], ['Tiếng Việt cho phép để cuối câu; tiếng Trung thì không.', 'Vietnamese allows final time words; Chinese does not.'], 'go-school tomorrow-shop weekday'),
  g('place', 'S 在 nơi V', ['Địa điểm trước động từ', 'Place before the verb'], ['在 + nơi chốn đứng trước hành động diễn ra ở đó.', '在 + place precedes the action.'], ['“Làm việc ở bệnh viện” → 在医院工作.', 'Order is reversed from Vietnamese.'], 'mother-hospital'),
  g('measure', 'Số + lượng từ + danh từ', ['Lượng từ', 'Measure words'], ['个 dùng chung; 本 cho sách; 块 cho tiền.', '个 is general; 本 for books; 块 for money.'], ['Giống loại từ “cái, quyển, người”.', 'Like Vietnamese classifiers.'], 'have-brother yesterday-book'),
  g('modal', '想 / 要 / 会 + V', ['Muốn và biết', 'Wishes and abilities'], ['想 muốn (nhẹ), 要 muốn/cần (dứt khoát), 会 biết do học.', '想 would like, 要 want, 会 can (learned).'], ['Đứng trước động từ như tiếng Việt.', 'Precede the verb, as in Vietnamese.'], 'want-study buy-apples speak-chinese'),
  g('le', 'V + 了', ['Hành động hoàn thành', 'Completed actions'], ['了 báo hành động đã xong. Phủ định dùng 没 và bỏ 了.', '了 marks completion; negate with 没 without 了.'], ['Gần “rồi/đã”, không phải thì quá khứ.', 'Like “rồi”; not a past tense.'], 'ate-rice yesterday-book'),
  g('also-all', 'S + 也/都 + V', ['Cũng và đều', 'Also and all'], ['也 và 都 đứng trước động từ.', '也 and 都 precede the verb.'], ['Giống vị trí “cũng”, “đều”.', 'Same slot as “cũng”, “đều”.'], 'we-students listen-and-read dad-and-mum'),
]
