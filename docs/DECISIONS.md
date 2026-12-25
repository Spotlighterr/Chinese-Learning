# Quyết định kỹ thuật

## 2026-10-01 — Website có frontend và backend

Người dùng xác nhận chỉ cần website nhưng phải có cả frontend và backend. Chọn React + TypeScript + Vite, Express và SQLite để có lát cắt chạy được cục bộ với ít hạ tầng. Chưa dùng Next.js/PostgreSQL vì chưa có yêu cầu SSR, tài khoản hay môi trường triển khai; đây là lựa chọn có thể thay đổi khi nhu cầu rõ hơn.

## 2026-10-01 — Vietnamese-first ở cả giao diện và dữ liệu

`vi-VN` là mặc định. Chuỗi UI nằm trong i18n; nghĩa và giải thích của nội dung nằm trong dữ liệu theo locale. `en-US` là tùy chọn. Bất kỳ bài học mới nào cũng phải hoàn thành được bằng tiếng Việt.

## 2026-10-01 — Sentence Decoder trước dashboard

Xây luồng đọc/chọn từ/chữ/tách từ trước, vì đây là luận điểm chính của sản phẩm. Chỉ lưu các chỉ số có ý nghĩa: câu đã hiểu, từ đã lưu, lượt luyện; không tối ưu streak.

## 2026-10-01 — Phiên học ẩn danh cho lát cắt đầu

Backend tạo cookie HttpOnly và lưu tiến độ theo phiên. Điều này cho phép kiểm tra lưu tiến độ xuyên lần tải trang mà chưa phải xây xác thực ngay. Không xem đây là giải pháp tài khoản cho sản phẩm công khai.

## 2026-10-06 — Vòng luyện nói đầu tiên dùng khả năng trình duyệt

Nút nghe mẫu dùng Speech Synthesis; ghi âm dùng MediaRecorder; đồ thị trích biên độ và cao độ ước tính từ âm thanh người học. Nếu trình duyệt hỗ trợ SpeechRecognition tiếng Trung, điểm 0–100 chỉ là mức khớp giữa chữ nhận dạng và câu mẫu. Không gọi đó là điểm phát âm chuẩn vì ASR không đánh giá được thanh điệu, âm đầu/cuối hay độ tự nhiên. Khi không nhận dạng được, không hiển thị điểm; người học vẫn có thể nghe lại bản ghi. Trình duyệt có thể dùng dịch vụ nhận dạng bên ngoài, nên cần rà soát quyền riêng tư trước khi phát hành rộng rãi.

## 2026-12-25 — Nội dung, suy luận và khôi phục tài khoản

- Bài học của câu mới được sinh từ một bản ghi câu (nghe, câu hỏi soạn tay, xếp từ, gõ). Câu hỏi suy luận dùng chung loại trắc nghiệm, không thêm loại chấm mới.
- Câu hỏi xếp từ và gõ chấp nhận các trật tự khác cũng đúng ngữ pháp (ví dụ thời gian đứng đầu câu).
- Đáp án trắc nghiệm được trộn ở giao diện; server vẫn chấm theo chỉ số gốc.
- Khôi phục mật khẩu dùng mã do quản trị viên cấp vì chưa chọn nhà cung cấp email.
- Chuyển tiến độ giữa hai địa chỉ dùng mã một lần, không chia sẻ cookie.

## 2026-12-25 — Từ vựng HSK lấy từ bộ dữ liệu mở

Gần 5.000 mục không soạn tay: dùng danh sách HSK 2.0, CVDICT, danh sách Hán-Việt và Tatoeba, tái tạo được bằng script. Chọn 2.0 vì khớp bộ giáo trình của người học. Mỗi cấp tải riêng. Mã từ lưu dạng `h<cấp>:<chữ>` nên dùng lại bảng ôn tập, không đổi schema.

## 2026-12-26 — So đường cao độ thay cho chấm phát âm

Chủ dự án đồng ý thay dịch vụ chấm phát âm bằng so khớp đường cao độ với bản thu người thật, chạy trong trình duyệt, không gửi giọng nói ra ngoài.
