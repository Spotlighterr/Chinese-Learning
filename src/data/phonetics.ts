import type { LocalizedText } from './curriculum.ts'

const L = (vi: string, en: string): LocalizedText => ({ 'vi-VN': vi, 'en-US': en })

export type SoundRow = { symbol: string; example: string; pinyin: string; tip: LocalizedText }
export type SoundGroup = { id: string; title: LocalizedText; note: LocalizedText; rows: SoundRow[] }

const row = (symbol: string, example: string, pinyin: string, vi: string, en: string): SoundRow => ({ symbol, example, pinyin, tip: L(vi, en) })

export const tones: SoundRow[] = [
  row('1', '妈', 'mā', 'Cao và bằng. Gần thanh ngang nhưng cao hơn, giữ đều tới cuối.', 'High and level.'),
  row('2', '麻', 'má', 'Đi lên từ giữa lên cao. Gần thanh sắc nhưng lên từ tốn.', 'Rising from mid to high.'),
  row('3', '马', 'mǎ', 'Thấp trầm; đứng riêng thì võng xuống rồi nhích lên. Trong câu thường chỉ giữ phần thấp. Không gãy như thanh ngã.', 'Low; dips then rises in isolation, usually just low in running speech.'),
  row('4', '骂', 'mà', 'Rơi mạnh từ cao xuống thấp, dứt khoát. Không phải thanh huyền: bắt đầu cao hơn nhiều.', 'Sharp fall from high to low.'),
  row('0', '吗', 'ma', 'Thanh nhẹ: ngắn, không nhấn, cao độ theo âm tiết trước.', 'Neutral: short and unstressed.'),
]

export const sandhiRules: { id: string; rule: LocalizedText; example: string; pinyin: string }[] = [
  { id: 'third-third', rule: L('Hai thanh 3 đi liền: âm trước đọc thành thanh 2 (chữ Pinyin vẫn ghi thanh 3).', 'Two third tones: the first is said as second tone (Pinyin still writes third).'), example: '你好', pinyin: 'nǐ hǎo → ní hǎo' },
  { id: 'bu', rule: L('不 đọc bú khi đứng trước thanh 4.', '不 is bú before a fourth tone.'), example: '不是', pinyin: 'bú shì' },
  { id: 'yi', rule: L('一 đọc yí trước thanh 4, yì trước thanh 1, 2, 3; đếm số thì đọc yī.', '一 is yí before tone 4, yì before tones 1–3, and yī when counting.'), example: '一个 · 一本', pinyin: 'yí gè · yì běn' },
]

export const soundGroups: SoundGroup[] = [
  {
    id: 'aspiration', title: L('Bật hơi và không bật hơi', 'Aspirated and unaspirated'),
    note: L('Đây là khác biệt quan trọng nhất. Đặt tờ giấy trước miệng: âm bật hơi làm giấy rung.', 'The key contrast. A sheet of paper should flutter on aspirated sounds.'),
    rows: [
      row('b', '八', 'bā', 'Như “p” không bật hơi, không rung cổ. Không phải “b” tiếng Việt.', 'Unaspirated p, unvoiced.'),
      row('p', '怕', 'pà', '“p” bật hơi mạnh. Không đọc thành “ph”.', 'Aspirated p.'),
      row('d', '大', 'dà', 'Như “t” tiếng Việt, không phải “đ”.', 'Unaspirated t.'),
      row('t', '他', 'tā', 'Gần “th” tiếng Việt.', 'Aspirated t.'),
      row('g', '哥', 'gē', 'Như “c/k” tiếng Việt, không bật hơi.', 'Unaspirated k.'),
      row('k', '看', 'kàn', '“k” bật hơi: chặn hẳn rồi bật ra, khác “kh” xát của tiếng Việt.', 'Aspirated k, a stop rather than a fricative.'),
    ],
  },
  {
    id: 'palatal', title: L('j · q · x — mặt lưỡi', 'j · q · x — tongue blade'),
    note: L('Đầu lưỡi chạm chân răng dưới, mặt lưỡi nâng lên. Chỉ đi với i và ü.', 'Tongue tip behind lower teeth. Only before i and ü.'),
    rows: [
      row('j', '家', 'jiā', 'Gần “ch” nhẹ, không bật hơi.', 'Light unaspirated “j”.'),
      row('q', '去', 'qù', 'Như j nhưng bật hơi. u sau j/q/x thật ra là ü.', 'Aspirated j. After j/q/x, u means ü.'),
      row('x', '想', 'xiǎng', 'Gần “x” tiếng Việt, mặt lưỡi phẳng và cười nhẹ.', 'A soft “sh” with spread lips.'),
    ],
  },
  {
    id: 'retroflex', title: L('zh · ch · sh · r và z · c · s', 'Retroflex and dental'),
    note: L('Nhóm có h: cong đầu lưỡi lên. Nhóm không h: đầu lưỡi ép phía sau răng.', 'With h: curl the tongue. Without h: tongue behind the teeth.'),
    rows: [
      row('zh', '中', 'zhōng', 'Gần “tr” cong lưỡi, không bật hơi.', 'Curled “j”.'),
      row('ch', '吃', 'chī', 'Như zh nhưng bật hơi.', 'Aspirated zh.'),
      row('sh', '书', 'shū', 'Gần “s” cong lưỡi.', 'Curled “sh”.'),
      row('r', '热', 'rè', 'Cong lưỡi như sh nhưng rung cổ; không phải “d/gi” hay “r” rung.', 'Voiced curled sound, not a trill.'),
      row('z', '在', 'zài', 'Như “ts” không bật hơi.', 'Like “ts” in cats.'),
      row('c', '茶 · 菜', 'chá · cài', 'c (trong cài) là “ts” bật hơi; so với ch cong lưỡi trong chá.', 'c in cài is aspirated ts; compare curled ch in chá.'),
      row('s', '三', 'sān', 'Như “x” tiếng Việt.', 'Plain “s”.'),
    ],
  },
  {
    id: 'finals', title: L('Vận mẫu dễ nhầm', 'Tricky finals'),
    note: L('Cùng một chữ cái có thể đọc khác tùy vị trí.', 'One letter can sound different by position.'),
    rows: [
      row('ü', '女', 'nǚ', 'Đọc “i” rồi tròn môi như “u”.', 'Say “ee” with rounded lips.'),
      row('e', '喝', 'hē', 'Gần “ưa/ơ” lùi sâu.', 'A back unrounded vowel.'),
      row('-i', '是 · 四', 'shì · sì', 'Sau zh ch sh r z c s, chữ i chỉ kéo dài phụ âm, không đọc “i”.', 'After these initials, i just prolongs the consonant.'),
      row('an / ang', '看 · 忙', 'kàn · máng', '-n đầu lưỡi chạm lợi; -ng gốc lưỡi, như tiếng Việt “an/ang”.', 'Front -n versus back -ng.'),
      row('ian', '天', 'tiān', 'Đọc gần “iên”, không phải “i-an”.', 'Sounds like “ee-en”.'),
      row('iu · ui · un', '六 · 水 · 问', 'liù · shuǐ · wèn', 'Viết rút gọn của iou, uei, uen.', 'Short spellings of iou, uei, uen.'),
    ],
  },
]
