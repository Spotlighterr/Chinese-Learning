# Chạy thử tài khoản monolith

## Phát triển cục bộ

Không đặt mật khẩu PostgreSQL hoặc `DATABASE_URL` vào Git. Khi có PostgreSQL/Valkey, dùng `DATABASE_URL`, `VALKEY_URL`, `APP_ORIGIN=http://localhost:5173`, `REGISTRATION_MODE=invite` và chạy `npm run dev`. Vite chuyển tiếp `/api` sang Express như hiện tại. `npm run invite` tạo mã dùng một lần, hạn 7 ngày (trong container xem mục Vận hành). `REGISTRATION_MODE=open` chỉ dùng trong môi trường thử nghiệm có kiểm soát.

## Preview Docker tách biệt

`deploy/docker-compose.accounts.yml` là stack preview độc lập, bind loopback cổng 3033. Cần `POSTGRES_PASSWORD` và `APP_ORIGIN` HTTPS. Chỉ mở preview qua Tailscale Serve HTTPS riêng; không thay route `8443` đang phục vụ bản ổn định. Stack này chưa được chạy trên Debian và chưa nhận dữ liệu production.

## Chuyển SQLite sang PostgreSQL

1. Sao lưu volume SQLite và xác nhận bản sao mở được. Tạm dừng ghi vào SQLite trước khi tạo snapshot nhất quán.
2. Dùng `DATABASE_URL` trỏ vào PostgreSQL preview; chạy `npm run migrate:sqlite -- <snapshot.sqlite>` để xem số dòng. Sau khi đối chiếu, chạy thêm `--execute`. Script chỉ nhận một lần `sqlite-v1`, gộp tất cả bảng trong một transaction; không xóa file nguồn.
3. Đối chiếu số dòng từng bảng, tiến độ của các tài khoản mẫu và khả năng đăng nhập/ôn tập. Tạo bản sao lưu PostgreSQL bằng `pg_dump` và thử khôi phục vào DB thử nghiệm trước cutover.
4. Chỉ chuyển HTTPS khi đã xử lý cookie khác host giữa địa chỉ IP cũ và FQDN mới. Trong thời gian chuyển tiếp phải giữ đường truy cập guest cũ để học viên nhận tiến độ.

## Vận hành trong container

Image production chỉ chứa mã đã build, nên không dùng `npm run` bên trong. Đặt `C="docker compose -f deploy/docker-compose.accounts.yml"` rồi:

| Việc | Lệnh |
| --- | --- |
| Tạo mã mời | `$C exec web node dist-server/server/create-invite.js` |
| Cấp mã đặt lại mật khẩu (hạn 1 giờ) | `$C exec web node dist-server/server/reset-password.js <email>` |
| Chuyển snapshot SQLite | copy file vào container bằng `$C cp`, rồi `$C exec web node dist-server/server/migrate-sqlite.js <file> [--execute]` |
| Sao lưu và thử phục hồi | `deploy/backup-postgres.sh <thư-mục>` |

Chỉ cấp mã đặt lại sau khi đã xác nhận đúng người qua kênh khác. Script sao lưu **chưa được chạy trên server**, và chưa có timer định kỳ hay bản sao ngoài máy.

## Chuyển tiến độ khách giữa hai địa chỉ

Cookie của `http://100.80.180.36:3031` không sang được địa chỉ HTTPS. Khi cutover, địa chỉ HTTP cũ phải chạy cùng ứng dụng, cùng database, với `LEGACY_ORIGIN=http://100.80.180.36:3031` (chỉ mở riêng yêu cầu lấy mã). Học viên bấm **Lấy mã chuyển tiến độ** ở địa chỉ cũ, đăng nhập ở địa chỉ mới rồi nhập mã trong 15 phút. Compose preview hiện chỉ bind loopback; việc bind thêm IP Tailscale cần làm lúc cutover.

## Biến môi trường

- `DATABASE_URL`: bật PostgreSQL và account API; thiếu biến này ứng dụng vẫn chạy SQLite cũ.
- `VALKEY_URL`: bắt buộc ở production PostgreSQL cho rate limit.
- `APP_ORIGIN`: origin HTTPS chính xác, dùng để từ chối POST khác origin.
- `LEGACY_ORIGIN`: tùy chọn, chỉ dùng trong giai đoạn chuyển địa chỉ.
- `COOKIE_SECURE=true`: bắt buộc ở production PostgreSQL; cookie đăng nhập dùng tên `__Host-decoder_auth`.
- `REGISTRATION_MODE=invite`: mặc định; mã mời được lưu dạng SHA-256, mật khẩu lưu Argon2id.

Chưa có email: đặt lại mật khẩu đi qua quản trị viên. Sau reverse proxy, giới hạn theo IP tính chung cho mọi người (200 lần/15 phút); giới hạn theo email là 15 lần/15 phút.

## Lịch sao lưu hằng ngày

Cài sau khi stack tài khoản chạy trên Debian. File `.env` (không đưa vào Git) cần `POSTGRES_PASSWORD` và `APP_ORIGIN` để Compose đọc được cấu hình.

```sh
sudo install -m 0644 deploy/systemd/chinese-decoder-backup.* /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now chinese-decoder-backup.timer
```

Timer chưa được cài trên server. Script không xóa bản cũ và không chép ra ngoài máy.
