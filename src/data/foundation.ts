// Original, hand-written beginner content. Not an official HSK mapping.
import type { Character, ComponentRelation, LocalizedText, Sentence, Word } from './curriculum.ts'

const L = (vi: string, en: string): LocalizedText => ({ 'vi-VN': vi, 'en-US': en })

// hanzi | pinyin | vi | en
const characterRows = `
他|tā|anh ấy; ông ấy|he; him
她|tā|cô ấy; bà ấy|she; her
们|men|hậu tố số nhiều chỉ người|plural marker for people
的|de|của (trợ từ sở hữu)|possessive particle
吗|ma|trợ từ câu hỏi có/không|yes–no question particle
呢|ne|còn… thì sao?|and what about…?
不|bù|không|not
没|méi|không (có); chưa|not (have); have not
有|yǒu|có|have; there is
在|zài|ở; đang|at; in the middle of
很|hěn|rất|very
了|le|trợ từ hoàn thành hoặc thay đổi|completion or change particle
个|gè|cái, người (lượng từ chung)|general measure word
本|běn|quyển (lượng từ); gốc|measure word for books; root
这|zhè|đây; này|this
那|nà|kia; đó|that
哪|nǎ|nào|which
儿|ér|hậu tố trong 哪儿|suffix in 哪儿
谁|shéi|ai|who
几|jǐ|mấy|how many (small number)
多|duō|nhiều|many
少|shǎo|ít|few
钱|qián|tiền|money
爸|bà|bố|dad
妈|mā|mẹ|mum
哥|gē|anh trai|older brother
家|jiā|nhà; gia đình|home; family
老|lǎo|già; tiền tố kính trọng|old; respectful prefix
师|shī|thầy|teacher
朋|péng|bạn (trong 朋友)|friend (in 朋友)
友|yǒu|bạn bè|friend
医|yī|y; chữa bệnh|medicine
书|shū|sách|book
茶|chá|trà|tea
米|mǐ|gạo|rice
饭|fàn|cơm; bữa ăn|cooked rice; meal
吃|chī|ăn|eat
买|mǎi|mua|buy
看|kàn|xem; nhìn; đọc|look; watch; read
听|tīng|nghe|listen
说|shuō|nói|speak
汉|Hàn|Hán|Han Chinese
语|yǔ|ngữ; lời nói|language; speech
喜|xǐ|vui; thích|happy; like
欢|huān|vui (trong 喜欢)|joyful (in 喜欢)
会|huì|biết (do học); sẽ|know how to; will
要|yào|muốn; cần|want; need
工|gōng|công|work
作|zuò|làm|do; make
商|shāng|buôn bán|commerce
店|diàn|cửa hàng|shop
院|yuàn|viện; sân|institution; courtyard
现|xiàn|hiện|current
点|diǎn|giờ; điểm|o’clock; point
三|sān|ba|three
五|wǔ|năm (số 5)|five
两|liǎng|hai (trước lượng từ)|two (before a measure word)
岁|suì|tuổi|years old
块|kuài|đồng (khẩu ngữ); miếng|yuan (spoken); piece
明|míng|sáng|bright
昨|zuó|hôm qua|yesterday
上|shàng|trên; trước|above; previous
苹|píng|trong 苹果|in 苹果
果|guǒ|quả|fruit
热|rè|nóng|hot
冷|lěng|lạnh|cold
高|gāo|cao|tall; high
兴|xìng|hứng (trong 高兴)|in 高兴
认|rèn|nhận|recognize
识|shí|biết|know
也|yě|cũng|also
都|dōu|đều|all
和|hé|và|and
人|rén|người|person
越|Yuè|Việt|Viet
南|nán|nam|south
马|mǎ|ngựa|horse
门|mén|cửa|door
包|bāo|bao; gói|wrap; bag
饱|bǎo|no (bụng)|full (after eating)
跑|pǎo|chạy|run
抱|bào|ôm|hug
码|mǎ|mã; số|code; number
吧|ba|nhé; đi (đề nghị)|suggestion particle
`

type Relation = [component: string, role: ComponentRelation['role'], vi: string, en: string]
const relations: Record<string, { familyId?: string; parts: Relation[] }> = {
  妈: { familyId: 'ma', parts: [['女', 'semantic', 'Gợi nghĩa liên quan đến người phụ nữ.', 'Suggests a link to women.'], ['马', 'phonetic', 'Gợi âm ma; thanh điệu khác với 马.', 'Hints at the sound ma; the tone differs from 马.']] },
  吗: { familyId: 'ma', parts: [['口', 'semantic', 'Bộ miệng thường đánh dấu trợ từ và lời nói.', 'The mouth part often marks particles and speech.'], ['马', 'phonetic', 'Gợi âm ma, đọc thanh nhẹ.', 'Hints at ma, read with a neutral tone.']] },
  码: { familyId: 'ma', parts: [['石', 'semantic', 'Gợi nghĩa liên quan đến đá, vật để đếm.', 'Suggests a link to stones or counters.'], ['马', 'phonetic', 'Cho đúng âm mǎ.', 'Gives the exact sound mǎ.']] },
  爸: { familyId: 'ba', parts: [['父', 'semantic', 'Gợi nghĩa người cha.', 'Suggests father.'], ['巴', 'phonetic', 'Gợi âm ba.', 'Hints at the sound ba.']] },
  吧: { familyId: 'ba', parts: [['口', 'semantic', 'Bộ miệng đánh dấu trợ từ.', 'The mouth part marks a particle.'], ['巴', 'phonetic', 'Gợi âm ba.', 'Hints at the sound ba.']] },
  们: { familyId: 'men', parts: [['亻', 'semantic', 'Gợi nghĩa liên quan đến người.', 'Suggests a link to people.'], ['门', 'phonetic', 'Gợi âm men.', 'Hints at the sound men.']] },
  问: { familyId: 'men', parts: [['口', 'semantic', 'Hỏi là dùng miệng.', 'Asking uses the mouth.'], ['门', 'phonetic', 'Gợi âm gần men → wèn.', 'A looser sound clue: men → wèn.']] },
  饱: { familyId: 'bao', parts: [['饣', 'semantic', 'Gợi nghĩa ăn uống.', 'Suggests food.'], ['包', 'phonetic', 'Gợi âm bao.', 'Hints at the sound bao.']] },
  跑: { familyId: 'bao', parts: [['足', 'semantic', 'Gợi nghĩa chân, di chuyển.', 'Suggests feet and movement.'], ['包', 'phonetic', 'Gợi âm gần bao → pǎo.', 'A looser sound clue: bao → pǎo.']] },
  抱: { familyId: 'bao', parts: [['扌', 'semantic', 'Gợi nghĩa động tác tay.', 'Suggests a hand action.'], ['包', 'phonetic', 'Gợi âm bao.', 'Hints at the sound bao.']] },
  想: { parts: [['心', 'semantic', 'Gợi nghĩa tâm trí.', 'Suggests the mind.'], ['相', 'phonetic', 'Gợi âm gần xiang.', 'Hints at a xiang sound.']] },
  饭: { parts: [['饣', 'semantic', 'Gợi nghĩa ăn uống.', 'Suggests food.'], ['反', 'phonetic', 'Gợi âm fan.', 'Hints at the sound fan.']] },
}

export const extraCharacters: Record<string, Character> = Object.fromEntries(characterRows.trim().split('\n').map((row) => {
  const [hanzi, pinyin, vi, en] = row.split('|')
  return [hanzi, { hanzi, pinyin, meaning: L(vi, en) }]
}))

export const characterAnalysis: Record<string, Pick<Character, 'components' | 'familyId'>> = Object.fromEntries(
  Object.entries(relations).map(([hanzi, { familyId, parts }]) => [hanzi, { familyId, components: parts.map(([component, role, vi, en]) => ({ component, role, note: L(vi, en) })) }]),
)

export const extraComponents: Record<string, { meaning: LocalizedText }> = Object.fromEntries(`
女|phụ nữ|woman
口|miệng|mouth
亻|người|person
父|cha|father
饣|ăn uống|food
石|đá|stone
足|chân|foot
扌|tay|hand
心|tim, tâm trí|heart, mind
马|gợi âm ma|sound clue ma
巴|gợi âm ba|sound clue ba
门|gợi âm men|sound clue men
包|gợi âm bao|sound clue bao
相|gợi âm xiang|sound clue xiang
反|gợi âm fan|sound clue fan
`.trim().split('\n').map((row) => { const [key, vi, en] = row.split('|'); return [key, { meaning: L(vi, en) }] }))

export const extraFamilies = {
  ma: { key: '马', members: ['马', '妈', '吗', '码'], note: L('马 (mǎ) cho manh mối âm ma; phần còn lại gợi nghĩa. Thanh điệu phải học riêng.', '马 (mǎ) gives the sound clue ma; the other part hints at meaning. Learn each tone separately.') },
  ba: { key: '巴', members: ['爸', '吧'], note: L('巴 gợi âm ba; 父 và 口 cho biết hướng nghĩa.', '巴 hints at ba; 父 and 口 point to the meaning.') },
  men: { key: '门', members: ['门', '们', '问'], note: L('门 gợi âm men. 问 (wèn) cho thấy manh mối âm có khi chỉ gần đúng.', '门 hints at men. 问 (wèn) shows that a sound clue can be only approximate.') },
  bao: { key: '包', members: ['包', '饱', '抱', '跑'], note: L('包 gợi âm bao/pao; bộ bên trái tách nghĩa: ăn, tay, chân.', '包 hints at bao/pao; the left side separates the meanings: food, hand, foot.') },
}

// id | hanzi | pinyin | vi | en
const wordRows = `
ta|他|tā|anh ấy|he; him
ta-f|她|tā|cô ấy|she; her
women|我们|wǒmen|chúng tôi; chúng ta|we; us
de|的|de|của|possessive particle
ma|吗|ma|…không?|yes–no question particle
ne|呢|ne|còn… thì sao?|and …?
bu|不|bù|không|not
mei|没|méi|không; chưa|not; have not
you|有|yǒu|có|have
zai|在|zài|ở; đang|at; in progress
hen|很|hěn|rất|very
le|了|le|rồi (trợ từ)|completion/change particle
ge|个|gè|cái; người (lượng từ)|general measure word
ben|本|běn|quyển|measure word for books
zhe|这|zhè|đây; này|this
na|那|nà|đó; kia|that
nar|哪儿|nǎr|ở đâu|where
shei|谁|shéi|ai|who
ji|几|jǐ|mấy|how many
duoshao|多少|duōshao|bao nhiêu|how much; how many
qian|钱|qián|tiền|money
baba|爸爸|bàba|bố|dad
mama|妈妈|māma|mẹ|mum
gege|哥哥|gēge|anh trai|older brother
jia|家|jiā|nhà; gia đình|home; family
laoshi|老师|lǎoshī|giáo viên|teacher
pengyou|朋友|péngyou|bạn bè|friend
yisheng|医生|yīshēng|bác sĩ|doctor
shu|书|shū|sách|book
cha|茶|chá|trà|tea
mifan|米饭|mǐfàn|cơm|cooked rice
chi|吃|chī|ăn|eat
mai|买|mǎi|mua|buy
kan|看|kàn|xem; đọc|look; read
ting|听|tīng|nghe|listen
shuo|说|shuō|nói|speak
hanyu|汉语|Hànyǔ|tiếng Hán|Chinese language
xihuan|喜欢|xǐhuan|thích|like
hui|会|huì|biết (do học)|know how to
yao|要|yào|muốn; cần|want
gongzuo|工作|gōngzuò|làm việc; công việc|work; job
shangdian|商店|shāngdiàn|cửa hàng|shop
yiyuan|医院|yīyuàn|bệnh viện|hospital
xianzai|现在|xiànzài|bây giờ|now
dian|点|diǎn|giờ|o’clock
san|三|sān|ba|three
wu|五|wǔ|năm|five
liang|两|liǎng|hai|two
sui|岁|suì|tuổi|years old
kuai|块|kuài|đồng (tệ)|yuan
mingtian|明天|míngtiān|ngày mai|tomorrow
zuotian|昨天|zuótiān|hôm qua|yesterday
shangwu|上午|shàngwǔ|buổi sáng|morning
pingguo|苹果|píngguǒ|quả táo|apple
re|热|rè|nóng|hot
leng|冷|lěng|lạnh|cold
gaoxing|高兴|gāoxìng|vui|glad
renshi|认识|rènshi|quen biết|know; meet
ye|也|yě|cũng|also
dou|都|dōu|đều|all
he-and|和|hé|và|and
ren|人|rén|người|person
yuenan|越南|Yuènán|Việt Nam|Vietnam
`

export const extraWords: Record<string, Word> = Object.fromEntries(wordRows.trim().split('\n').map((row) => {
  const [id, hanzi, pinyin, vi, en] = row.split('|')
  return [id, { id, hanzi, pinyin, meaning: L(vi, en) }]
}))

type SentenceSpec = {
  id: string
  tokens: string
  punctuation?: '？'
  focus: string
  translation: [string, string]
  insight: [string, string]
  goal: [string, string]
  title: [string, string]
  /** Other word orders that are equally grammatical. */
  alternatives?: string[]
  /** Authored question: prompt, correct option, two distractors, explanation. */
  question: { skill: 'grammar' | 'meaning' | 'inference'; prompt: [string, string]; options: [string, string][]; why: [string, string] }
}

const s = (spec: SentenceSpec) => spec

export const sentenceSpecs: SentenceSpec[] = [
  s({ id: 'how-are-you', tokens: 'ni hao ma', punctuation: '？', focus: 'ma', title: ['Hỏi thăm sức khỏe', 'Ask how someone is'],
    translation: ['Bạn khỏe không?', 'How are you?'], goal: ['Biến câu kể thành câu hỏi bằng 吗.', 'Turn a statement into a question with 吗.'],
    insight: ['吗 đặt ở cuối câu kể, giữ nguyên trật tự từ, giống “…không?” trong tiếng Việt.', '吗 goes at the end of a statement without changing word order.'],
    question: { skill: 'grammar', prompt: ['Muốn hỏi “có/không”, 吗 đặt ở đâu?', 'Where does 吗 go in a yes–no question?'], options: [['cuối câu', 'at the end'], ['đầu câu', 'at the start'], ['trước động từ', 'before the verb']], why: ['Câu giữ nguyên trật tự, thêm 吗 ở cuối.', 'Keep the word order and add 吗 at the end.'] } }),
  s({ id: 'im-fine', tokens: 'wo hen hao', focus: 'hen', title: ['Trả lời “tôi khỏe”', 'Say you are fine'],
    translation: ['Tôi khỏe.', 'I am fine.'], goal: ['Nói tính chất mà không dùng 是.', 'Describe a quality without 是.'],
    insight: ['Tính từ làm vị ngữ trực tiếp; 很 thường đi kèm và nhiều khi không nhấn nghĩa “rất”. Không nói 我是好.', 'An adjective is the predicate itself; 很 often carries little stress. Do not say 我是好.'],
    question: { skill: 'grammar', prompt: ['Câu nào đúng để nói “tôi khỏe”?', 'Which sentence correctly says “I am fine”?'], options: [['我很好。', '我很好。'], ['我是好。', '我是好。'], ['我好是。', '我好是。']], why: ['Trước tính từ dùng 很, không dùng 是.', 'Use 很, not 是, before an adjective.'] } }),
  s({ id: 'you-too', tokens: 'wo hen hao ni ne', punctuation: '？', focus: 'ne', title: ['Hỏi ngược lại', 'Ask back'],
    translation: ['Tôi khỏe, còn bạn?', 'I am fine, and you?'], goal: ['Dùng 呢 để hỏi lại.', 'Use 呢 to return a question.'],
    insight: ['你呢？ mượn lại câu hỏi trước đó, như “còn bạn thì sao?”.', '你呢？ reuses the previous question, like “and you?”.'],
    question: { skill: 'grammar', prompt: ['你呢？ có nghĩa gần nhất là gì?', 'What does 你呢？ mean?'], options: [['Còn bạn thì sao?', 'And you?'], ['Bạn là ai?', 'Who are you?'], ['Bạn ở đâu à?', 'Where are you?']], why: ['呢 nối sang chủ đề đang nói.', '呢 carries the current topic over.'] } }),
  s({ id: 'he-teacher', tokens: 'ta shi laoshi', focus: 'laoshi', title: ['Giới thiệu người khác', 'Introduce someone'],
    translation: ['Anh ấy là giáo viên.', 'He is a teacher.'], goal: ['Dùng lại mẫu A 是 B cho người khác.', 'Reuse A 是 B for another person.'],
    insight: ['他 và 她 đọc giống nhau (tā); khi đọc phân biệt bằng bộ 亻 và 女.', '他 and 她 sound the same (tā); in writing the 亻 and 女 parts tell them apart.'],
    question: { skill: 'inference', prompt: ['他 và 她 cùng đọc tā. Bộ 女 trong 她 cho biết điều gì?', '他 and 她 are both tā. What does 女 in 她 tell you?'], options: [['người được nói đến là nữ', 'the person is female'], ['đó là một câu hỏi', 'it is a question'], ['đó là số nhiều', 'it is plural']], why: ['女 gợi nghĩa phụ nữ.', '女 is a meaning clue for women.'] } }),
  s({ id: 'we-students', tokens: 'women dou shi xuesheng', focus: 'dou', title: ['Nói “chúng tôi đều”', 'Say “we are all”'],
    translation: ['Chúng tôi đều là học sinh.', 'We are all students.'], goal: ['Đặt 都 trước động từ.', 'Put 都 before the verb.'],
    insight: ['们 tạo số nhiều cho người; 都 đứng sau chủ ngữ và trước 是, giống “đều” trong tiếng Việt.', '们 pluralizes people; 都 sits after the subject and before 是.'],
    question: { skill: 'grammar', prompt: ['都 đứng ở vị trí nào?', 'Where does 都 go?'], options: [['sau chủ ngữ, trước động từ', 'after the subject, before the verb'], ['cuối câu', 'at the end'], ['đầu câu', 'at the start']], why: ['我们 / 都 / 是 / 学生.', '我们 / 都 / 是 / 学生.'] } }),
  s({ id: 'not-teacher', tokens: 'wo bu shi laoshi', focus: 'bu', title: ['Nói câu phủ định', 'Say “not”'],
    translation: ['Tôi không phải là giáo viên.', 'I am not a teacher.'], goal: ['Phủ định bằng 不.', 'Negate with 不.'],
    insight: ['不 đứng trước 是. Trước âm tiết thanh 4 như shì, 不 đọc thành bú.', '不 comes before 是. Before a fourth tone such as shì it is pronounced bú.'],
    question: { skill: 'grammar', prompt: ['不 trong 不是 đọc thế nào?', 'How is 不 pronounced in 不是?'], options: [['bú', 'bú'], ['bù', 'bù'], ['bǔ', 'bǔ']], why: ['不 đổi sang thanh 2 trước thanh 4.', '不 changes to the second tone before a fourth tone.'] } }),
  s({ id: 'my-mother', tokens: 'zhe shi wo de mama', focus: 'de', title: ['Nói về sở hữu', 'Show possession'],
    translation: ['Đây là mẹ của tôi.', 'This is my mother.'], goal: ['Dùng 的 như “của”, nhưng đảo thứ tự.', 'Use 的 for possession.'],
    insight: ['Tiếng Việt: mẹ của tôi. Tiếng Trung: 我的妈妈 — người sở hữu đứng trước.', 'Chinese puts the owner first: 我的妈妈.'],
    question: { skill: 'grammar', prompt: ['“Sách của thầy” nói thế nào?', 'How do you say “the teacher’s book”?'], options: [['老师的书', '老师的书'], ['书的老师', '书的老师'], ['书老师的', '书老师的']], why: ['Người sở hữu + 的 + vật.', 'Owner + 的 + thing.'] } }),
  s({ id: 'have-brother', tokens: 'wo you yi-ge gege', focus: 'you', title: ['Nói mình có ai', 'Say who you have'],
    translation: ['Tôi có một người anh trai.', 'I have one older brother.'], goal: ['Đếm người bằng số + 个.', 'Count people with number + 个.'],
    insight: ['Số đếm không đứng thẳng trước danh từ: cần lượng từ, như 一个哥哥.', 'A number needs a measure word before a noun: 一个哥哥.'],
    question: { skill: 'grammar', prompt: ['Giữa 一 và 哥哥 cần gì?', 'What goes between 一 and 哥哥?'], options: [['个', '个'], ['的', '的'], ['了', '了']], why: ['个 là lượng từ chung.', '个 is the general measure word.'] } }),
  s({ id: 'no-money', tokens: 'wo mei you qian', focus: 'mei', title: ['Nói “không có”', 'Say you do not have'],
    translation: ['Tôi không có tiền.', 'I have no money.'], goal: ['Phủ định 有 bằng 没.', 'Negate 有 with 没.'],
    insight: ['有 chỉ phủ định bằng 没, không bao giờ nói 不有.', '有 is negated only by 没, never 不有.'],
    question: { skill: 'grammar', prompt: ['Phủ định của 有 là gì?', 'How is 有 negated?'], options: [['没有', '没有'], ['不有', '不有'], ['不是有', '不是有']], why: ['有 đi với 没.', '有 pairs with 没.'] } }),
  s({ id: 'where-teacher', tokens: 'laoshi zai nar', punctuation: '？', focus: 'nar', title: ['Hỏi vị trí', 'Ask where someone is'],
    translation: ['Thầy giáo ở đâu?', 'Where is the teacher?'], goal: ['Đặt từ hỏi đúng vào chỗ câu trả lời.', 'Keep the question word where the answer goes.'],
    insight: ['哪儿 nằm đúng chỗ của địa điểm trong câu trả lời: 老师在学校。', '哪儿 sits where the place appears in the answer: 老师在学校。'],
    question: { skill: 'inference', prompt: ['Hỏi 老师在哪儿？ thì câu trả lời hợp lý là gì?', 'Which answers 老师在哪儿？'], options: [['老师在学校。', '老师在学校。'], ['老师是中国人。', '老师是中国人。'], ['老师很好。', '老师很好。']], why: ['在 + địa điểm trả lời cho 哪儿.', '在 + place answers 哪儿.'] } }),
  s({ id: 'mother-hospital', tokens: 'mama zai yiyuan gongzuo', focus: 'zai', title: ['Nói làm việc ở đâu', 'Say where someone works'],
    translation: ['Mẹ làm việc ở bệnh viện.', 'Mum works at a hospital.'], goal: ['Đặt cụm 在 + nơi chốn trước động từ.', 'Put 在 + place before the verb.'],
    insight: ['Khác tiếng Việt: địa điểm đứng trước hành động — 在医院工作.', 'Unlike Vietnamese and English, the place comes before the action.'],
    question: { skill: 'grammar', prompt: ['“Tôi học ở trường” đúng là?', 'Which correctly says “I study at school”?'], options: [['我在学校学习。', '我在学校学习。'], ['我学习在学校。', '我学习在学校。'], ['在我学习学校。', '在我学习学校。']], why: ['Chủ ngữ + 在 nơi chốn + động từ.', 'Subject + 在 place + verb.'] } }),
  s({ id: 'how-many-people', tokens: 'ni jia you ji-ge ren', punctuation: '？', focus: 'ji-ge', title: ['Hỏi số người', 'Ask how many'],
    translation: ['Nhà bạn có mấy người?', 'How many people are in your family?'], goal: ['Dùng 几 + lượng từ.', 'Use 几 + measure word.'],
    insight: ['几 hỏi số lượng nhỏ và vẫn cần lượng từ: 几个人.', '几 asks about small numbers and still needs a measure word.'],
    question: { skill: 'grammar', prompt: ['几 khác 多少 ở điểm nào?', 'How does 几 differ from 多少?'], options: [['thường hỏi số nhỏ và đi với lượng từ', 'small numbers, with a measure word'], ['chỉ hỏi tiền', 'only for money'], ['chỉ hỏi giờ', 'only for time']], why: ['多少 dùng cho số lượng bất kỳ.', '多少 works for any amount.'] } }),
  s({ id: 'how-old', tokens: 'ni ji sui', punctuation: '？', focus: 'sui', title: ['Hỏi tuổi trẻ em', 'Ask a child’s age'],
    translation: ['Cháu mấy tuổi?', 'How old are you? (to a child)'], goal: ['Nói tuổi không cần động từ.', 'State age without a verb.'],
    insight: ['几岁 dùng hỏi trẻ nhỏ; với người lớn hỏi 你多大？', '几岁 is for children; ask adults 你多大？'],
    question: { skill: 'inference', prompt: ['Câu 我五岁。 nghĩa là gì?', 'What does 我五岁。 mean?'], options: [['Tôi năm tuổi.', 'I am five.'], ['Tôi có năm người.', 'I have five people.'], ['Bây giờ năm giờ.', 'It is five o’clock.']], why: ['Số + 岁 là tuổi, không cần 是.', 'Number + 岁 states age without 是.'] } }),
  s({ id: 'what-time', tokens: 'xianzai ji-dian', punctuation: '？', focus: 'xianzai', title: ['Hỏi giờ', 'Ask the time'],
    translation: ['Bây giờ mấy giờ?', 'What time is it now?'], goal: ['Hỏi giờ bằng 几点.', 'Ask the time with 几点.'],
    insight: ['现在几点 giống hệt trật tự “bây giờ mấy giờ”.', '现在几点 is “now what-hour”.'],
    question: { skill: 'inference', prompt: ['现在三点。 nghĩa là gì?', 'What does 现在三点。 mean?'], options: [['Bây giờ là ba giờ.', 'It is three o’clock.'], ['Bây giờ có ba người.', 'There are three people.'], ['Ba ngày nữa.', 'In three days.']], why: ['点 chỉ giờ.', '点 marks the hour.'] } }),
  s({ id: 'how-much', tokens: 'zhe-ge duoshao qian', punctuation: '？', focus: 'duoshao', title: ['Hỏi giá', 'Ask a price'],
    translation: ['Cái này bao nhiêu tiền?', 'How much is this?'], goal: ['Hỏi giá khi mua hàng.', 'Ask a price when shopping.'],
    insight: ['这个 = 这 + 个; 多少钱 là cụm hỏi giá cố định.', '这个 = 这 + 个; 多少钱 asks the price.'],
    question: { skill: 'inference', prompt: ['Người bán trả lời 五块。 Giá là bao nhiêu?', 'The seller answers 五块。 What is the price?'], options: [['5 tệ', '5 yuan'], ['3 tệ', '3 yuan'], ['5 quả', '5 pieces of fruit']], why: ['块 là cách nói miệng của đồng tệ.', '块 is spoken Chinese for yuan.'] } }),
  s({ id: 'buy-apples', tokens: 'wo yao mai pingguo', focus: 'yao', title: ['Nói muốn mua', 'Say what you want to buy'],
    translation: ['Tôi muốn mua táo.', 'I want to buy apples.'], goal: ['Chồng 要 lên trước động từ.', 'Stack 要 before a verb.'],
    insight: ['要 đứng trước 买 giống 想; 要 dứt khoát hơn 想.', '要 precedes the verb like 想 but sounds more decided.'],
    question: { skill: 'meaning', prompt: ['苹果 là gì?', 'What is 苹果?'], options: [['quả táo', 'apple'], ['cơm', 'rice'], ['trà', 'tea']], why: ['苹果 / píngguǒ là quả táo.', '苹果 / píngguǒ is an apple.'] } }),
  s({ id: 'ate-rice', tokens: 'wo chi le mifan', focus: 'le', title: ['Nói việc đã làm', 'Say something is done'],
    translation: ['Tôi ăn cơm rồi.', 'I have eaten rice.'], goal: ['Nhận ra 了 đánh dấu hành động đã hoàn thành.', 'Recognize 了 as completion.'],
    insight: ['了 không phải thì quá khứ; nó cho biết hành động đã hoàn tất. Phủ định là 我没吃米饭, bỏ 了.', '了 marks completion, not past tense. Negate with 没 and drop 了.'],
    question: { skill: 'grammar', prompt: ['Phủ định của 我吃了米饭 là?', 'How do you negate 我吃了米饭?'], options: [['我没吃米饭。', '我没吃米饭。'], ['我不吃了米饭。', '我不吃了米饭。'], ['我没吃了米饭。', '我没吃了米饭。']], why: ['Dùng 没 và bỏ 了.', 'Use 没 and drop 了.'] } }),
  s({ id: 'like-tea', tokens: 'wo xihuan he cha', focus: 'xihuan', title: ['Nói sở thích', 'Talk about likes'],
    translation: ['Tôi thích uống trà.', 'I like drinking tea.'], goal: ['Dùng 喜欢 trước động từ.', 'Use 喜欢 before a verb.'],
    insight: ['喜欢 nhận cả một hành động làm đối tượng: 喝茶.', '喜欢 can take a whole action as its object.'],
    question: { skill: 'inference', prompt: ['我不喜欢喝水。 nghĩa là gì?', 'What does 我不喜欢喝水。 mean?'], options: [['Tôi không thích uống nước.', 'I do not like drinking water.'], ['Tôi không uống được nước.', 'I cannot drink water.'], ['Tôi chưa uống nước.', 'I have not drunk water.']], why: ['不喜欢 = không thích.', '不喜欢 = do not like.'] } }),
  s({ id: 'speak-chinese', tokens: 'wo hui shuo hanyu', focus: 'hui', title: ['Nói điều mình biết làm', 'Say what you can do'],
    translation: ['Tôi biết nói tiếng Hán.', 'I can speak Chinese.'], goal: ['Dùng 会 cho kỹ năng học được.', 'Use 会 for learned skills.'],
    insight: ['会 là “biết” do đã học, khác 想 và 要 là mong muốn.', '会 is ability from learning; 想 and 要 express wishes.'],
    question: { skill: 'grammar', prompt: ['“Tôi biết nói” và “tôi muốn nói” khác nhau ở từ nào?', 'Which pair separates “can speak” from “want to speak”?'], options: [['会 và 想', '会 and 想'], ['在 và 有', '在 and 有'], ['不 và 没', '不 and 没']], why: ['会 = biết làm; 想 = muốn.', '会 = can; 想 = want.'] } }),
  s({ id: 'hot-today', tokens: 'jintian tianqi hen re', focus: 're', title: ['Nói trời nóng', 'Say it is hot'],
    translation: ['Hôm nay trời rất nóng.', 'It is hot today.'], goal: ['Dùng lại 很 + tính từ cho thời tiết.', 'Reuse 很 + adjective for weather.'],
    insight: ['天气很热 cùng mẫu với 我很好.', '天气很热 follows the same pattern as 我很好.'],
    question: { skill: 'inference', prompt: ['冷 trái nghĩa với 热. 今天不冷 nghĩa là?', '冷 is the opposite of 热. What is 今天不冷?'], options: [['Hôm nay không lạnh.', 'It is not cold today.'], ['Hôm nay không nóng.', 'It is not hot today.'], ['Hôm qua lạnh.', 'Yesterday was cold.']], why: ['不 + 冷.', '不 + 冷.'] } }),
  s({ id: 'tomorrow-shop', tokens: 'mingtian wo qu shangdian', focus: 'mingtian', title: ['Nói kế hoạch ngày mai', 'Talk about tomorrow'],
    translation: ['Ngày mai tôi đi cửa hàng.', 'Tomorrow I am going to the shop.'], goal: ['Đặt thời gian đầu câu hoặc sau chủ ngữ.', 'Put time first or after the subject.'],
    insight: ['Cả 明天我去商店 và 我明天去商店 đều đúng; thời gian không đứng cuối câu.', 'Both 明天我去 and 我明天去 work; time never goes at the end.'],
    alternatives: ['wo mingtian qu shangdian'],
    question: { skill: 'grammar', prompt: ['Vị trí nào KHÔNG tự nhiên cho 明天?', 'Which position is unnatural for 明天?'], options: [['cuối câu', 'at the end'], ['đầu câu', 'at the start'], ['ngay sau chủ ngữ', 'right after the subject']], why: ['Từ chỉ thời gian đứng trước động từ.', 'Time words precede the verb.'] } }),
  s({ id: 'yesterday-book', tokens: 'zuotian wo mai le yi-ben shu', focus: 'yi-ben', title: ['Đếm sách', 'Count books'],
    translation: ['Hôm qua tôi đã mua một quyển sách.', 'I bought a book yesterday.'], goal: ['Chọn lượng từ theo danh từ.', 'Match the measure word to the noun.'],
    insight: ['Sách dùng 本 (quyển). Lượng từ tiếng Trung tương ứng khá sát với loại từ tiếng Việt.', 'Books take 本. Chinese measure words parallel Vietnamese classifiers.'],
    alternatives: ['wo zuotian mai le yi-ben shu'],
    question: { skill: 'grammar', prompt: ['Lượng từ của 书 là gì?', 'Which measure word goes with 书?'], options: [['本', '本'], ['个', '个'], ['块', '块']], why: ['一本书 = một quyển sách.', '一本书 = one book.'] } }),
  s({ id: 'glad-to-meet', tokens: 'renshi ni wo hen gaoxing', focus: 'renshi', title: ['Nói rất vui được gặp', 'Nice to meet you'],
    translation: ['Rất vui được quen bạn.', 'Nice to meet you.'], goal: ['Ghép câu xã giao từ hai cụm.', 'Build a social phrase from two chunks.'],
    insight: ['认识你 là nguyên nhân, 我很高兴 là cảm xúc.', '认识你 gives the reason; 我很高兴 the feeling.'],
    alternatives: ['wo hen gaoxing renshi ni'],
    question: { skill: 'meaning', prompt: ['高兴 nghĩa là gì?', 'What does 高兴 mean?'], options: [['vui', 'glad'], ['cao', 'tall'], ['bận', 'busy']], why: ['高兴 là một từ; không tách nghĩa “cao”.', '高兴 is one word; do not read it as “tall”.'] } }),
  s({ id: 'from-vietnam', tokens: 'wo shi yuenan ren', focus: 'yuenan', title: ['Nói quốc tịch', 'Say your nationality'],
    translation: ['Tôi là người Việt Nam.', 'I am Vietnamese.'], goal: ['Ghép tên nước + 人.', 'Combine a country with 人.'],
    insight: ['越南人: từ chính 人 đứng sau, ngược với “người Việt Nam”.', 'In 越南人 the head word 人 comes last.'],
    question: { skill: 'inference', prompt: ['中国 là Trung Quốc. 中国人 là gì?', '中国 is China. What is 中国人?'], options: [['người Trung Quốc', 'a Chinese person'], ['tiếng Trung', 'the Chinese language'], ['nước của người', 'the people’s country']], why: ['Tên nước + 人 = người nước đó.', 'Country + 人 = person from there.'] } }),
  s({ id: 'who-is-he', tokens: 'ta shi shei', punctuation: '？', focus: 'shei', title: ['Hỏi đó là ai', 'Ask who someone is'],
    translation: ['Anh ấy là ai?', 'Who is he?'], goal: ['Đặt 谁 vào chỗ câu trả lời.', 'Keep 谁 where the answer goes.'],
    insight: ['他是谁 → 他是老师: từ hỏi không nhảy lên đầu câu.', '他是谁 → 他是老师: the question word does not move.'],
    question: { skill: 'grammar', prompt: ['Câu trả lời khớp cấu trúc với 他是谁？', 'Which answer matches 他是谁？'], options: [['他是我哥哥。', '他是我哥哥。'], ['他在家。', '他在家。'], ['他很好。', '他很好。']], why: ['谁 được thay bằng 我哥哥.', '我哥哥 replaces 谁.'] } }),
  s({ id: 'listen-and-read', tokens: 'wo ting yinyue ye kan shu', focus: 'ye', title: ['Nối hai hành động', 'Link two actions'],
    translation: ['Tôi nghe nhạc, cũng đọc sách.', 'I listen to music and also read.'], goal: ['Dùng 也 trước động từ thứ hai.', 'Use 也 before the second verb.'],
    insight: ['也 đứng trước động từ, không đứng cuối câu như “too” trong tiếng Anh.', '也 goes before the verb, unlike English “too”.'],
    question: { skill: 'inference', prompt: ['看书 nghĩa là “đọc sách”. 看 ở đây là gì?', '看书 means reading a book. What is 看 here?'], options: [['đọc, xem', 'read, look'], ['mua', 'buy'], ['viết', 'write']], why: ['看 dùng cho cả xem và đọc thầm.', '看 covers watching and silent reading.'] } }),
  s({ id: 'dad-and-mum', tokens: 'baba he-and mama dou zai jia', focus: 'he-and', title: ['Nói về cả hai người', 'Talk about two people'],
    translation: ['Bố và mẹ đều ở nhà.', 'Dad and mum are both at home.'], goal: ['Dùng 和 nối danh từ, 都 gộp chủ ngữ.', 'Join nouns with 和 and use 都.'],
    insight: ['和 chủ yếu nối danh từ, không dùng nối hai câu.', '和 joins nouns, not whole sentences.'],
    alternatives: ['mama he-and baba dou zai jia'],
    question: { skill: 'grammar', prompt: ['和 dùng tự nhiên nhất để nối gì?', 'What does 和 naturally join?'], options: [['hai danh từ', 'two nouns'], ['hai câu', 'two sentences'], ['câu với dấu hỏi', 'a sentence and a question']], why: ['爸爸和妈妈.', '爸爸和妈妈.'] } }),
]

export const phraseWords: Record<string, Word> = {
  'yi-ge': { id: 'yi-ge', hanzi: '一个', pinyin: 'yí gè', meaning: L('một (người/cái)', 'one') },
  'ji-ge': { id: 'ji-ge', hanzi: '几个', pinyin: 'jǐ gè', meaning: L('mấy (người/cái)', 'how many') },
  'ji-dian': { id: 'ji-dian', hanzi: '几点', pinyin: 'jǐ diǎn', meaning: L('mấy giờ', 'what time') },
  'zhe-ge': { id: 'zhe-ge', hanzi: '这个', pinyin: 'zhège', meaning: L('cái này', 'this one') },
  'yi-ben': { id: 'yi-ben', hanzi: '一本', pinyin: 'yì běn', meaning: L('một quyển', 'one (book)') },
  yinyue: { id: 'yinyue', hanzi: '音乐', pinyin: 'yīnyuè', meaning: L('âm nhạc', 'music') },
}

export const phraseCharacters: Record<string, Character> = {
  音: { hanzi: '音', pinyin: 'yīn', meaning: L('âm thanh', 'sound') },
  乐: { hanzi: '乐', pinyin: 'yuè', meaning: L('nhạc (đọc lè khi là “vui”)', 'music (lè when it means happy)') },
}

export const extraSentences: Sentence[] = sentenceSpecs.map((spec) => ({
  id: spec.id,
  tokens: spec.tokens.split(' '),
  punctuation: spec.punctuation,
  focusWordId: spec.focus,
  translation: L(...spec.translation),
  insight: L(...spec.insight),
  focus: L(...spec.goal),
}))
