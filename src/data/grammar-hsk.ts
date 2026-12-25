// Patterns by HSK 2.0 level. Explanations and examples are AI-drafted and await review by a Chinese speaker.
export type LevelPattern = { level: 2 | 3 | 4 | 5 | 6; pattern: string; vi: string; en: string; example: string; pinyin: string; translation: string }

const rows = `
2|正在 + V + 呢|Đang làm gì ngay lúc này.|An action in progress.|我正在看书呢。|Wǒ zhèngzài kàn shū ne.|Tôi đang đọc sách.
2|V + 过|Đã từng trải qua.|Past experience.|我去过北京。|Wǒ qùguo Běijīng.|Tôi từng đến Bắc Kinh.
2|V + 着|Trạng thái đang tiếp diễn.|A continuing state.|门开着。|Mén kāizhe.|Cửa đang mở.
2|A 比 B + Adj|So sánh hơn.|Comparison.|今天比昨天热。|Jīntiān bǐ zuótiān rè.|Hôm nay nóng hơn hôm qua.
2|从 … 到 …|Từ… đến…|From… to…|从我家到学校很近。|Cóng wǒ jiā dào xuéxiào hěn jìn.|Từ nhà tôi đến trường rất gần.
2|离 + nơi + 远/近|Khoảng cách so với một điểm.|Distance from a place.|我家离公司很远。|Wǒ jiā lí gōngsī hěn yuǎn.|Nhà tôi cách công ty rất xa.
2|因为 … 所以 …|Vì… nên…|Because… so…|因为下雨，所以我不去。|Yīnwèi xià yǔ, suǒyǐ wǒ bú qù.|Vì trời mưa nên tôi không đi.
2|虽然 … 但是 …|Tuy… nhưng…|Although… but…|虽然很累，但是很高兴。|Suīrán hěn lèi, dànshì hěn gāoxìng.|Tuy mệt nhưng rất vui.
2|要 … 了|Sắp xảy ra.|About to happen.|要下雨了。|Yào xià yǔ le.|Sắp mưa rồi.
2|是 … 的|Nhấn mạnh thời gian, nơi chốn, cách thức của việc đã qua.|Emphasises how or when something happened.|我是坐飞机来的。|Wǒ shì zuò fēijī lái de.|Tôi đến bằng máy bay.
3|把 + O + V + kết quả|Xử lý một đối tượng và nêu kết quả.|Disposal of an object with a result.|请把门关上。|Qǐng bǎ mén guānshang.|Xin đóng cửa lại.
3|O + 被 + (người) + V|Câu bị động.|Passive.|我的自行车被他借走了。|Wǒ de zìxíngchē bèi tā jièzǒu le.|Xe đạp của tôi bị anh ấy mượn đi rồi.
3|越来越 + Adj|Ngày càng.|More and more.|天气越来越冷。|Tiānqì yuèláiyuè lěng.|Trời ngày càng lạnh.
3|越 A 越 B|Càng… càng…|The more… the more…|汉语越学越有意思。|Hànyǔ yuè xué yuè yǒu yìsi.|Tiếng Hán càng học càng thú vị.
3|一 … 就 …|Vừa… thì liền…|As soon as…|我一到家就睡觉。|Wǒ yí dào jiā jiù shuìjiào.|Tôi vừa về đến nhà là ngủ.
3|先 … 然后 …|Trước… sau đó…|First… then…|我们先吃饭，然后看电影。|Wǒmen xiān chīfàn, ránhòu kàn diànyǐng.|Chúng ta ăn cơm trước, sau đó xem phim.
3|如果 … 就 …|Nếu… thì…|If… then…|如果你有时间，就来吧。|Rúguǒ nǐ yǒu shíjiān, jiù lái ba.|Nếu bạn rảnh thì đến nhé.
3|只有 … 才 …|Chỉ khi… mới…|Only if…|只有多练习，才能说好。|Zhǐyǒu duō liànxí, cái néng shuōhǎo.|Chỉ có luyện nhiều mới nói giỏi được.
3|除了 … 以外，还/都 …|Ngoài… còn/đều…|Besides / except…|除了中文以外，他还会说英语。|Chúle Zhōngwén yǐwài, tā hái huì shuō Yīngyǔ.|Ngoài tiếng Trung, anh ấy còn biết tiếng Anh.
3|V + 得/不 + bổ ngữ|Có làm được hay không.|Potential complement.|黑板上的字你看得见吗？|Hēibǎn shang de zì nǐ kàndejiàn ma?|Chữ trên bảng bạn nhìn thấy được không?
4|不但 … 而且 …|Không những… mà còn…|Not only… but also…|他不但会唱歌，而且唱得很好。|Tā búdàn huì chànggē, érqiě chàng de hěn hǎo.|Anh ấy không những biết hát mà còn hát rất hay.
4|即使 … 也 …|Cho dù… cũng…|Even if…|即使下雨，我也要去。|Jíshǐ xià yǔ, wǒ yě yào qù.|Dù trời mưa tôi cũng đi.
4|无论 … 都 …|Bất kể… đều…|No matter…|无论多忙，他都锻炼身体。|Wúlùn duō máng, tā dōu duànliàn shēntǐ.|Bận thế nào anh ấy cũng tập thể dục.
4|只要 … 就 …|Chỉ cần… là…|As long as…|只要努力，就会进步。|Zhǐyào nǔlì, jiù huì jìnbù.|Chỉ cần cố gắng là sẽ tiến bộ.
4|连 … 也/都 …|Ngay cả… cũng…|Even…|这个字连老师也不认识。|Zhège zì lián lǎoshī yě bú rènshi.|Chữ này ngay cả thầy cũng không biết.
4|既然 … 就 …|Đã… thì…|Since (given that)…|既然来了，就多坐一会儿。|Jìrán lái le, jiù duō zuò yíhuìr.|Đã đến rồi thì ngồi thêm chút.
4|为了 …|Để, vì mục đích.|In order to.|为了身体健康，他每天跑步。|Wèile shēntǐ jiànkāng, tā měitiān pǎobù.|Để khỏe mạnh, ngày nào anh ấy cũng chạy.
4|对 … 来说|Đối với… mà nói.|For someone.|对我来说，听力最难。|Duì wǒ láishuō, tīnglì zuì nán.|Với tôi, nghe là khó nhất.
4|随着 …|Cùng với sự thay đổi.|Along with a change.|随着经济的发展，生活越来越方便。|Suízhe jīngjì de fāzhǎn, shēnghuó yuèláiyuè fāngbiàn.|Kinh tế phát triển, đời sống ngày càng tiện lợi.
4|难道 … 吗？|Câu hỏi phản vấn: chẳng lẽ…|Rhetorical: could it be…?|难道你不知道吗？|Nándào nǐ bù zhīdào ma?|Chẳng lẽ bạn không biết sao?
5|与其 A 不如 B|Thà B còn hơn A.|Rather than A, better B.|与其在家等，不如出去找。|Yǔqí zài jiā děng, bùrú chūqù zhǎo.|Ở nhà chờ chi bằng ra ngoài tìm.
5|宁可 A 也不 B|Thà A chứ không B.|Would rather A than B.|我宁可走路，也不坐他的车。|Wǒ nìngkě zǒulù, yě bú zuò tā de chē.|Tôi thà đi bộ chứ không đi xe anh ta.
5|尽管 … 还是 …|Mặc dù… vẫn…|Despite… still…|尽管很困难，他还是坚持下来了。|Jǐnguǎn hěn kùnnan, tā háishi jiānchí xiàlái le.|Dù rất khó, anh ấy vẫn kiên trì được.
5|以免 …|Để tránh.|So as to avoid.|请提前出发，以免迟到。|Qǐng tíqián chūfā, yǐmiǎn chídào.|Hãy đi sớm để khỏi muộn.
5|从而 …|Nhờ đó mà (văn viết).|Thereby (written).|公司改进了技术，从而提高了产量。|Gōngsī gǎijìnle jìshù, cóng'ér tígāole chǎnliàng.|Công ty cải tiến kỹ thuật, nhờ đó tăng sản lượng.
5|何况 …|Huống chi.|Let alone.|大人都搬不动，何况孩子。|Dàrén dōu bānbudòng, hékuàng háizi.|Người lớn còn không khiêng nổi, huống chi trẻ con.
5|一旦 … 就 …|Một khi… thì…|Once…|习惯一旦养成，就很难改。|Xíguàn yídàn yǎngchéng, jiù hěn nán gǎi.|Thói quen một khi đã hình thành thì khó sửa.
5|非 … 不可|Nhất định phải.|Must; insist on.|这件事非你去不可。|Zhè jiàn shì fēi nǐ qù bùkě.|Việc này nhất định phải bạn đi.
5|V + 于|Ở, từ, so với (văn viết).|At, from, than (written).|他毕业于北京大学。|Tā bìyè yú Běijīng Dàxué.|Anh ấy tốt nghiệp Đại học Bắc Kinh.
6|固然 … 但 …|Cố nhiên… nhưng…|Admittedly… but…|钱固然重要，但健康更重要。|Qián gùrán zhòngyào, dàn jiànkāng gèng zhòngyào.|Tiền cố nhiên quan trọng, nhưng sức khỏe quan trọng hơn.
6|姑且 …|Tạm thời cứ.|For the time being.|这个问题我们姑且不谈。|Zhège wèntí wǒmen gūqiě bù tán.|Vấn đề này ta tạm chưa bàn.
6|未免 …|E rằng hơi quá.|Rather too…|你这样说未免太过分了。|Nǐ zhèyàng shuō wèimiǎn tài guòfèn le.|Bạn nói thế e hơi quá đáng.
6|以至于 …|Đến mức.|To the point that.|他工作太忙，以至于忘了吃饭。|Tā gōngzuò tài máng, yǐzhìyú wàngle chīfàn.|Anh ấy bận đến mức quên ăn.
6|鉴于 …|Xét thấy (trang trọng).|In view of (formal).|鉴于天气原因，比赛推迟举行。|Jiànyú tiānqì yuányīn, bǐsài tuīchí jǔxíng.|Do thời tiết, trận đấu được hoãn.
6|诸如 …|Chẳng hạn như.|Such as.|他喜欢诸如游泳、滑冰之类的运动。|Tā xǐhuan zhūrú yóuyǒng, huábīng zhīlèi de yùndòng.|Anh ấy thích các môn như bơi, trượt băng.
6|岂 …？|Phản vấn văn viết: sao lại…|Literary rhetorical question.|这样做岂不是浪费时间？|Zhèyàng zuò qǐ bú shì làngfèi shíjiān?|Làm thế chẳng phải phí thời gian sao?
6|之所以 … 是因为 …|Sở dĩ… là vì…|The reason… is that…|他之所以成功，是因为从不放弃。|Tā zhī suǒyǐ chénggōng, shì yīnwèi cóng bú fàngqì.|Sở dĩ anh ấy thành công là vì không bao giờ bỏ cuộc.
`

export const levelPatterns: LevelPattern[] = rows.trim().split('\n').map((row) => {
  const [level, pattern, vi, en, example, pinyin, translation] = row.split('|')
  return { level: Number(level) as LevelPattern['level'], pattern, vi, en, example, pinyin, translation }
})
