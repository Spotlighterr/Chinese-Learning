# Lộ trình monolith Chinese Decoder

## Kiến trúc đích

Một ứng dụng Express phục vụ API và bản React đã build. PostgreSQL giữ tài khoản, phiên đăng nhập, hồ sơ, bài làm và lịch ôn. Valkey chỉ giữ bộ đếm giới hạn đăng nhập; mất dữ liệu Valkey không được làm mất tiến độ. Nội dung bài học vẫn là dữ liệu có phiên bản trong repo. Tailscale Serve cung cấp HTTPS cho giao diện và micro.

## Các chặng triển khai

1. **Nền tài khoản:** schema PostgreSQL, đăng ký bằng mã mời, Argon2id, phiên đăng nhập bằng cookie, gộp tiến độ khách, Origin check, Valkey rate limit. Mã có trên `feature/monolith-accounts`; cần CI PostgreSQL/Valkey và thử trình duyệt thật trước khi triển khai.
2. **Chuyển dữ liệu:** chụp và sao lưu SQLite khi tạm dừng ghi, chạy `migrate:sqlite` trên bản chụp, đối chiếu số dòng, thử đăng nhập/gộp tiến độ trên bản preview, rồi mới chuyển tuyến HTTPS. Giữ bản SQLite để rollback. Cookie của host IP HTTP cũ không tự chuyển sang host HTTPS; cần luồng mã chuyển tiến độ một lần hoặc hướng dẫn học viên dùng lại host cũ trước khi cutover.
3. **Vận hành tài khoản:** đặt lại mật khẩu có xác minh, thu hồi toàn bộ phiên, quản lý lời mời, backup/restore PostgreSQL định kỳ, kiểm tra khôi phục, dọn phiên hết hạn, giám sát lỗi và bảo mật. Chưa xong.
4. **Khóa học:** kiểm chứng trải nghiệm HSK đầu cấp và lần lượt biên soạn HSK 1–6 từ nguồn có quyền sử dụng; thêm nghe, nói và đánh giá phát âm bằng dữ liệu âm thanh đáng tin cậy. Chưa phủ HSK 1–6 hoặc có điểm phát âm chuẩn.

## Quy tắc phát hành

Chỉ `main` đã qua CI được đưa vào `deploy/production`. Nhánh tính năng không tự triển khai. Cutover dữ liệu phải có snapshot, migration, thử đăng nhập, đối chiếu tiến độ, kế hoạch rollback và kiểm tra cả URL HTTPS lẫn ứng dụng khác trên server.
