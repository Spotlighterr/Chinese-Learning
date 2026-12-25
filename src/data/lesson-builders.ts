import type { LocalizedText } from './curriculum.ts'
import { extraWords, phraseWords, type sentenceSpecs } from './foundation.ts'
import { tones } from './phonetics.ts'
import type { Exercise, Lesson } from './lessons.ts'

const L = (vi: string, en: string): LocalizedText => ({ 'vi-VN': vi, 'en-US': en })
const same = (text: string) => L(text, text)

const baseHanzi: Record<string, string> = { wo: '我', ni: '你', hao: '好', shi: '是', xuesheng: '学生', he: '喝', shui: '水', jintian: '今天', tianqi: '天气', xuexiao: '学校', qu: '去' }
const hanziOf = (id: string) => (extraWords[id] ?? phraseWords[id])?.hanzi ?? baseHanzi[id]

export function sentenceLessons(specs: typeof sentenceSpecs): Lesson[] {
  return specs.map((spec, index) => {
    const tokens = spec.tokens.split(' ')
    const text = tokens.map(hanziOf).join('')
    const explanation = L(...spec.insight)
    const others = [specs[(index + 5) % specs.length], specs[(index + 11) % specs.length]]
    const exercises: Exercise[] = [
      {
        id: `${spec.id}-listen`, kind: 'listen-choice', skill: 'listening',
        prompt: L('Nghe câu và chọn nghĩa đúng.', 'Listen and choose the meaning.'),
        options: [L(...spec.translation), ...others.map((other) => L(...other.translation))], correctIndex: 0, explanation,
      },
      {
        id: `${spec.id}-point`, kind: 'choice', skill: spec.question.skill,
        prompt: L(...spec.question.prompt), options: spec.question.options.map((option) => L(...option)), correctIndex: 0, explanation: L(...spec.question.why),
      },
    ]
    if (tokens.length > 2 && new Set(tokens).size === tokens.length) exercises.push({
      id: `${spec.id}-order`, kind: 'order', skill: 'sentence-order',
      prompt: L(`Sắp xếp: “${spec.translation[0]}”`, `Arrange: “${spec.translation[1]}”`),
      wordIds: [...tokens.slice(1).reverse(), tokens[0]], correctOrder: tokens,
      alternatives: spec.alternatives?.map((order) => order.split(' ')), explanation,
    })
    exercises.push({
      id: `${spec.id}-type`, kind: 'input', skill: 'hanzi-typing',
      prompt: L(`Gõ bằng chữ Hán: “${spec.translation[0]}”`, `Type in Hanzi: “${spec.translation[1]}”`),
      answer: text, accept: spec.alternatives?.map((order) => order.split(' ').map(hanziOf).join('')), explanation,
    })
    return { id: spec.id, title: L(...spec.title), summary: L(...spec.goal), sentenceId: spec.id, exercises }
  })
}

const toneDrill = (id: string, say: string, options: string[], correctIndex: number): Exercise => ({
  id, kind: 'listen-choice', skill: 'tone', say,
  prompt: L('Nghe và chọn đúng âm tiết.', 'Listen and choose the syllable.'),
  options: options.map(same), correctIndex,
  explanation: L(`Âm vừa nghe là ${say} / ${options[correctIndex]}. ${tones[correctIndex]?.tip['vi-VN'] ?? ''}`, `You heard ${say} / ${options[correctIndex]}.`),
})

const pair = (id: string, say: string, options: string[], correctIndex: number, vi: string, en: string): Exercise => ({
  id, kind: 'listen-choice', skill: 'tone', say,
  prompt: L('Nghe và chọn đúng âm tiết.', 'Listen and choose the syllable.'),
  options: options.map(same), correctIndex, explanation: L(vi, en),
})

const ma = ['mā', 'má', 'mǎ', 'mà']

export const soundLessons: Lesson[] = [
  {
    id: 'four-tones', title: L('Bốn thanh điệu', 'The four tones'),
    summary: L('Cùng âm ma, đổi thanh là đổi chữ và đổi nghĩa.', 'One syllable, four tones, four words.'),
    exercises: [toneDrill('tone-ma1', '妈', ma, 0), toneDrill('tone-ma2', '麻', ma, 1), toneDrill('tone-ma3', '马', ma, 2), toneDrill('tone-ma4', '骂', ma, 3)],
  },
  {
    id: 'aspiration', title: L('Bật hơi hay không', 'Aspiration'),
    summary: L('Phân biệt b/p, d/t, j/q.', 'Tell b/p, d/t and j/q apart.'),
    exercises: [
      pair('asp-ba', '怕', ['bà', 'pà'], 1, '怕 pà bật hơi; 爸 bà không bật hơi.', 'pà is aspirated.'),
      pair('asp-da', '大', ['dà', 'tà'], 0, '大 dà không bật hơi, như “t” tiếng Việt.', 'dà is unaspirated.'),
      pair('asp-ji', '七', ['jī', 'qī'], 1, '七 qī bật hơi; 鸡 jī không.', 'qī is aspirated.'),
    ],
  },
  {
    id: 'tongue-position', title: L('Cong lưỡi hay thẳng', 'Curled or flat'),
    summary: L('Phân biệt zh/z, sh/s, ü/u.', 'Tell zh/z, sh/s and ü/u apart.'),
    exercises: [
      pair('ret-shi', '十', ['shí', 'sí'], 0, '十 shí cong lưỡi.', 'shí is retroflex.'),
      pair('ret-si', '四', ['shì', 'sì'], 1, '四 sì lưỡi thẳng sau răng.', 'sì is dental.'),
      pair('ret-nv', '女', ['nǔ', 'nǚ'], 1, '女 nǚ tròn môi khi đọc i.', 'nǚ uses rounded ü.'),
    ],
  },
]

const infer = (id: string, word: string, parts: [string, string], options: [string, string][], why: [string, string]): Exercise => ({
  id, kind: 'choice', skill: 'inference',
  prompt: L(`${parts[0]}. Vậy ${word} nhiều khả năng nghĩa là gì?`, `${parts[1]}. What does ${word} most likely mean?`),
  options: options.map((option) => L(...option)), correctIndex: 0, explanation: L(...why),
})

export const inferenceLessons: Lesson[] = [
  {
    id: 'guess-compounds', title: L('Đoán từ ghép mới', 'Guess new compounds'),
    summary: L('Dùng chữ đã biết để suy ra từ chưa học, rồi kiểm tra lại.', 'Use known characters to infer unseen words.'),
    exercises: [
      infer('infer-huoche', '火车', ['火 là lửa, 车 là xe', '火 is fire, 车 is vehicle'], [['tàu hỏa', 'train'], ['xe cứu hỏa', 'fire engine'], ['bếp lửa', 'stove']], ['火车 là tàu hỏa. Suy luận đưa ra phỏng đoán; xe cứu hỏa thật ra là 消防车.', '火车 is a train. A fire engine is 消防车.']),
      infer('infer-shudian', '书店', ['书 là sách, 店 là tiệm', '书 is book, 店 is shop'], [['hiệu sách', 'bookshop'], ['thư viện', 'library'], ['quyển vở', 'notebook']], ['书店 là hiệu sách. Thư viện là 图书馆.', '书店 is a bookshop; a library is 图书馆.']),
      infer('infer-diannao', '电脑', ['电 là điện, 脑 là não', '电 is electric, 脑 is brain'], [['máy tính', 'computer'], ['điện thoại', 'telephone'], ['đau đầu', 'headache']], ['“Bộ não điện” là máy tính.', 'An “electric brain” is a computer.']),
      infer('infer-niunai', '牛奶', ['牛 là bò, 奶 là sữa', '牛 is cow, 奶 is milk'], [['sữa bò', 'cow’s milk'], ['thịt bò', 'beef'], ['con bê', 'calf']], ['Phần sau là từ chính: một loại sữa.', 'The second part is the head: a kind of milk.']),
    ],
  },
  {
    id: 'guess-characters', title: L('Đoán chữ lạ', 'Guess unfamiliar characters'),
    summary: L('Đọc phần gợi nghĩa và gợi âm của một chữ chưa gặp.', 'Read meaning and sound clues in new characters.'),
    exercises: [
      infer('infer-he-river', '河', ['氵 liên quan đến nước, 可 gợi âm gần “hé”', '氵 is water, 可 hints at “hé”'], [['sông', 'river'], ['khát', 'thirsty'], ['cái bát', 'bowl']], ['河 hé là sông.', '河 hé is a river.']),
      infer('infer-pao', '泡', ['氵 là nước, 包 gợi âm bao/pao', '氵 is water, 包 hints at bao/pao'], [['ngâm, bong bóng (pào)', 'soak, bubble (pào)'], ['đại bác', 'cannon'], ['áo choàng', 'robe']], ['泡 pào. Đại bác là 炮 (bộ lửa), áo choàng là 袍 (bộ y).', '泡 pào; compare 炮 (fire) and 袍 (clothing).']),
      infer('infer-ta-it', '妈 · 骂', ['骂 có hai 口 ở trên và 马 ở dưới', '骂 has two 口 above 马'], [['mắng (mà)', 'scold (mà)'], ['con ngựa cái', 'mare'], ['người mẹ', 'mother']], ['Hai cái miệng gợi la mắng; 马 gợi âm ma.', 'Two mouths suggest shouting; 马 gives the sound.']),
    ],
  },
]
