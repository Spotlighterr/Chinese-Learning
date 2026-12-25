# Chinese Decoder

Website học tiếng Trung dành trước tiên cho người Việt. Lát cắt hiện tại là **Phân tích câu**: đọc câu, chọn từ và chữ Hán, xem manh mối gợi nghĩa/gợi âm, ẩn dần trợ giúp, rồi luyện tách từ. Giao diện mặc định là `vi-VN`; `en-US` là tùy chọn.

## Chạy cục bộ

Yêu cầu Node.js 24 và npm. Từ thư mục `Chineseapp`:

```powershell
npm.cmd install
npm.cmd run dev
```

Mở `http://localhost:5173`. Vite chuyển `/api` sang backend tại `http://127.0.0.1:3001`. Cơ sở dữ liệu SQLite được tạo tự động ở `.data/chinese-decoder.sqlite`.

## Kiểm tra và build

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd start
```

Sau `build`, `start` phục vụ cả website và API tại `http://localhost:3001`. Có thể đặt `PORT`, `DATABASE_PATH`, `COOKIE_SECURE` bằng biến môi trường. Khi triển khai sau HTTPS, đặt `COOKIE_SECURE=true` và chỉ truy cập qua HTTPS. `.env.example` liệt kê các biến nhưng ứng dụng không tự nạp file `.env`.

Triển khai bằng Docker trên Debian: xem [deploy/README.md](deploy/README.md).

## Đã có

- 39 câu phân tích được, 44 bài học theo 10 cụm; bốn mức trợ giúp và luyện tách từ.
- Bài thanh điệu và âm khó, trang phát âm so với tiếng Việt, 13 mẫu ngữ pháp, ghi chú Hán-Việt, bài đoán từ và chữ mới.
- Ôn tập giãn cách, tiến độ theo kỹ năng, gõ chữ Hán bằng bộ gõ Pinyin.
- Giao diện tiếng Việt mặc định, có tùy chọn tiếng Anh.
- Tài khoản học viên trên PostgreSQL/Valkey (chưa đưa lên production), xem [docs/ACCOUNT_RUNBOOK.md](docs/ACCOUNT_RUNBOOK.md).

## Giới hạn hiện tại

Chưa phủ HSK 1–6 và không gắn nhãn cấp HSK. Nội dung chưa được người thạo tiếng Trung duyệt. Điểm giọng nói chỉ đo mức khớp chữ máy nhận dạng được, không chấm thanh điệu. Giọng đọc mẫu phụ thuộc giọng tiếng Trung có sẵn trên thiết bị. Chưa có AI tutor.

Đọc [AGENTS.md](AGENTS.md) và các tài liệu trong [docs](docs) trước khi phát triển tiếp.
