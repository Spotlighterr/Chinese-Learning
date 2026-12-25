# Roadmap

## Mốc 1 — Lát cắt Phân tích câu (đã triển khai)

Website frontend/backend chạy cục bộ; giao diện `vi-VN` mặc định; dữ liệu câu/từ/chữ có locale; chọn token, xem thành phần và nhóm gợi âm; bốn mức trợ giúp; bài tách từ được server chấm; lưu tiến độ SQLite.

## Mốc 2 — MVP đầy đủ

Onboarding tiếng Việt; hồ sơ mục tiêu; bài học và bài tập điều khiển bằng dữ liệu; SRS cơ bản; dashboard năng lực; kiểm thử toàn bộ luồng không cần tiếng Anh; tăng nội dung seed đã biên tập. Nhánh `feature/course-foundation` hiện có 12 bài/30 câu hỏi, gồm lựa chọn, nghe hiểu, xếp từ và gõ Hán tự; tiến độ từng câu được lưu. Cần mở rộng nội dung ở quy mô thực tế và kiểm thử thiết bị thật trước khi gọi là MVP đầy đủ.

**Cập nhật 2026-12-25:** đã có 44 bài, bài thanh điệu, bài suy luận, mẫu ngữ pháp, Hán-Việt và tiến độ theo kỹ năng. Còn thiếu trước khi gọi là MVP đầy đủ: người thạo tiếng Trung duyệt nội dung, thử giọng đọc và micro trên thiết bị thật, học viên thật dùng thử.

## Mốc 3 — Năng lực mở rộng

Phòng phát âm và audio; luyện nghe/nói; lưu câu; trình đọc văn bản; ngữ pháp theo mẫu; gợi ý thích ứng; mapping HSK có phiên bản; đề thử. Hiện có bản thử nghiệm nghe mẫu, ghi âm, nghe lại, đồ thị biên độ/cao độ và điểm khớp nội dung nhận dạng. Chấm thanh điệu/phát âm chuẩn vẫn cần mô hình chuyên dụng và dữ liệu tham chiếu. AI tutor giải thích bằng tiếng Việt mặc định, không thay dữ liệu ngôn ngữ đã kiểm duyệt.

## Trước khi triển khai công khai

Thêm tài khoản/xác thực, migration dữ liệu, sao lưu, rà soát quyền riêng tư, chính sách cookie và HTTPS. Phương án PostgreSQL làm nguồn dữ liệu học viên và Valkey cho giới hạn truy cập/cache tạm được ghi tại `docs/ACCOUNT_AND_STORAGE_DESIGN.md`; chưa triển khai.
