# Chạy thử tài khoản monolith

## Phát triển cục bộ

Không đặt mật khẩu PostgreSQL hoặc `DATABASE_URL` vào Git. Khi có PostgreSQL/Valkey, dùng `DATABASE_URL`, `VALKEY_URL`, `APP_ORIGIN=http://localhost:5173`, `REGISTRATION_MODE=invite` và chạy `npm run dev`. Vite chuyển tiếp `/api` sang Express như hiện tại. `npm run invite` tạo mã dùng một lần, hạn 7 ngày. `REGISTRATION_MODE=open` chỉ dùng trong môi trường thử nghiệm có kiểm soát.

## Preview Docker tách biệt

`deploy/docker-compose.accounts.yml` là stack preview độc lập, bind loopback cổng 3033. Cần `POSTGRES_PASSWORD` và `APP_ORIGIN` HTTPS. Chỉ mở preview qua Tailscale Serve HTTPS riêng; không thay route `8443` đang phục vụ bản ổn định. Stack này chưa được chạy trên Debian và chưa nhận dữ liệu production.

## Chuyển SQLite sang PostgreSQL

1. Sao lưu volume SQLite và xác nhận bản sao mở được. Tạm dừng ghi vào SQLite trước khi tạo snapshot nhất quán.
2. Dùng `DATABASE_URL` trỏ vào PostgreSQL preview; chạy `npm run migrate:sqlite -- <snapshot.sqlite>` để xem số dòng. Sau khi đối chiếu, chạy thêm `--execute`. Script chỉ nhận một lần `sqlite-v1`, gộp tất cả bảng trong một transaction; không xóa file nguồn.
3. Đối chiếu số dòng từng bảng, tiến độ của các tài khoản mẫu và khả năng đăng nhập/ôn tập. Tạo bản sao lưu PostgreSQL bằng `pg_dump` và thử khôi phục vào DB thử nghiệm trước cutover.
4. Chỉ chuyển HTTPS khi đã xử lý cookie khác host giữa địa chỉ IP cũ và FQDN mới. Trong thời gian chuyển tiếp phải giữ đường truy cập guest cũ để học viên nhận tiến độ.

## Biến môi trường

- `DATABASE_URL`: bật PostgreSQL và account API; thiếu biến này ứng dụng vẫn chạy SQLite cũ.
- `VALKEY_URL`: bắt buộc ở production PostgreSQL cho rate limit.
- `APP_ORIGIN`: origin HTTPS chính xác, dùng để từ chối POST khác origin.
- `COOKIE_SECURE=true`: bắt buộc ở production PostgreSQL; cookie đăng nhập dùng tên `__Host-decoder_auth`.
- `REGISTRATION_MODE=invite`: mặc định; mã mời được lưu dạng SHA-256, mật khẩu lưu Argon2id.

Chưa có email reset password, mã chuyển guest khác host hoặc công cụ vận hành backup tự động. Không dùng stack này cho học viên thật trước khi hoàn thành và thử các mục đó.
