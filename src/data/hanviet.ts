// Curated Sino-Vietnamese clues. Readings are hints, never proof of modern meaning.
import type { LocalizedText } from './curriculum.ts'

export type HanViet = { reading: string; strength: 'strong' | 'partial' | 'misleading'; note: LocalizedText }

const rows = `
xuexi|học tập|strong|Cùng nghĩa với “học tập”.|Same meaning as Vietnamese “học tập”.
daxue|đại học|strong|Cùng nghĩa.|Same meaning.
zhongguo|Trung Quốc|strong|Cùng nghĩa.|Same meaning.
zhongwen|Trung văn|strong|“Trung văn” là tiếng/chữ Trung Quốc.|The Chinese language.
yuenan|Việt Nam|strong|Cùng tên nước.|Same country name.
pengyou|bằng hữu|strong|Cùng nghĩa, nhưng tiếng Trung dùng hằng ngày, không trang trọng.|Same meaning; everyday register in Chinese.
hanyu|Hán ngữ|strong|Cùng nghĩa.|Same meaning.
shangdian|thương điếm|strong|Nghĩa là cửa hàng; tiếng Việt ít dùng.|Shop; rare in Vietnamese.
xuesheng|học sinh|partial|Tiếng Trung 学生 gồm cả sinh viên đại học.|Chinese 学生 also covers university students.
xuexiao|học hiệu|partial|Nghĩa là trường học; “hiệu” dễ gợi nhầm sang cửa hiệu.|It means school, not a shop.
tianqi|thiên khí|partial|Nghĩa là thời tiết.|It means weather.
laoshi|lão sư|partial|Là thầy cô ở mọi độ tuổi, không hàm ý già.|A teacher of any age; no sense of old.
gongzuo|công tác|partial|Là công việc nói chung; “đi công tác” trong tiếng Việt hẹp hơn.|Work in general, not a business trip.
yiyuan|y viện|partial|Nghĩa là bệnh viện.|It means hospital.
mingtian|minh thiên|partial|“Minh” là sáng → ngày mai.|“Bright day” → tomorrow.
xianzai|hiện tại|partial|Là “bây giờ”, dùng rất thường ngày.|Simply “now”.
xihuan|hỉ hoan|partial|Nghĩa là thích, không chỉ vui mừng.|To like, not merely to rejoice.
renshi|nhận thức|partial|认识 còn có nghĩa “quen biết” một người.|Also means knowing a person.
yisheng|y sinh|misleading|Là bác sĩ, không phải ngành “y sinh”.|A doctor, not biomedical science.
gaoxing|cao hứng|misleading|Là vui, không phải hứng lên bất chợt.|Glad, not a sudden whim.
qingchu|thanh sở|misleading|Là rõ ràng; âm Hán-Việt không giúp đoán nghĩa.|Clear; the reading is no help.
xiexie|tạ tạ|misleading|Là cảm ơn, đừng liên tưởng “tạ” (đơn vị nặng).|Thank you.
`

export const hanViet: Record<string, HanViet> = Object.fromEntries(rows.trim().split('\n').map((line) => {
  const [id, reading, strength, vi, en] = line.split('|')
  return [id, { reading, strength: strength as HanViet['strength'], note: { 'vi-VN': vi, 'en-US': en } }]
}))
