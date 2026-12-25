# Nguồn dữ liệu HSK

Các file trong thư mục này được sinh bởi `scripts/build-hsk.mjs`, không sửa tay.

Phiên bản: **HSK 2.0** (thang 6 cấp, khớp bộ Giáo trình chuẩn HSK). Không phải đề cương HSK 3.0.

| Nội dung | Nguồn | Commit/ngày | Giấy phép |
| --- | --- | --- | --- |
| Danh sách từ, cấp, Pinyin, nghĩa tiếng Anh | [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary); nghĩa gốc từ CC-CEDICT | `ca50123` | MIT; CC-CEDICT CC BY-SA 4.0 |
| Nghĩa tiếng Việt | [CVDICT](https://github.com/ph0ngp/CVDICT) của Phong Phan | `c379d90` | CC BY-SA 4.0 |
| Âm Hán-Việt | [hanviet-pinyin-wordlist](https://github.com/ph0ngp/hanviet-pinyin-wordlist) | `b9923df` | MIT |
| Câu ví dụ | [Tatoeba](https://tatoeba.org) (cặp Trung-Việt) | tải 2026-12-25 | CC BY 2.0 FR |

Các file `level-*.json` là tác phẩm phái sinh từ CC-CEDICT/CVDICT nên được chia sẻ theo **CC BY-SA 4.0**.

## Giới hạn đã biết

- CVDICT được dịch phần lớn bằng mô hình ngôn ngữ rồi sửa tay, còn có thể sai.
- Nguồn từ có 4.991 mục, ít hơn con số danh nghĩa 5.000.
- Bảy từ không có trong CVDICT được ghi nghĩa trong script.
- Từ nhiều âm đọc hiển thị âm thông dụng trước, chọn theo quy tắc trong script.

## Âm thanh

Bản thu người thật từ [Audio-CMN](https://github.com/hugolpz/audio-cmn) commit `3b48e38`, CC BY-SA 4.0: từ HSK do Yue Tan đọc (Nicolas Vion, Hugo Lopez), âm tiết do Chen Wang đọc (Hugo Lopez). Phủ 4.482/4.991 từ; từ còn lại dùng giọng trình duyệt. Không commit vào repo: Dockerfile tải bằng `scripts/fetch-audio.sh`; chạy cục bộ thì `sh scripts/fetch-audio.sh`.

## So khớp phát âm

`src/pitch.ts` so đường cao độ (nửa cung quanh trung vị của chính người nói, căn thời gian bằng DTW). Thử trên 30 âm tiết giữa hai người đọc: đúng thanh xếp đầu 27/30 với hệ số ban đầu, 26/30 sau khi siết thang điểm (trung vị đúng thanh 100, sai thanh 50). Chưa thử với giọng người Việt học tiếng Trung. Không đánh giá phụ âm, nguyên âm.
