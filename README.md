# 8SYSTEM Study Studio — Defense Sprint (Nhóm 8 · LTNC 2026)

Nền tảng ôn luyện bảo vệ Bài tập lớn **Hệ thống Đấu giá Trực tuyến 8SYSTEM** (học phần Lập trình nâng cao `2627I_UET.CS2043_3`) cho 4 thành viên Nhóm 8 hướng tới ngày bảo vệ **19/12/2026**.

- **Web công khai (GitHub Pages):** https://ronaldobp223.github.io/8system-study-studio/
- **Lộ trình 7 ngày bản PDF (11 trang A4 cho 4 người):** https://ronaldobp223.github.io/8system-study-studio/docs/Lo-Trinh-On-Bao-Ve-7-Ngay-Nhom-8.pdf
- **Tài liệu học phần Test (Tuấn — PDF):** https://ronaldobp223.github.io/8system-study-studio/docs/Tai-Lieu-Hoc-Phan-Test-Cho-Tuan.pdf
- **Bộ 17 Slide thuyết trình:** https://ronaldobp223.github.io/8system-study-studio/slides/slide-thuyet-trinh-nhom-8.html

---

## Phân công ôn luyện 4 thành viên

| Thành viên | MSSV | Phần phụ trách | Slide | Bài tập | Test Cases | Vấn đáp |
|---|---|---|---:|---:|---:|---:|
| Nguyễn Khắc Anh Tuấn | `25020810` | **P1** · JavaFX Client | 6–7 | 18 bắt buộc + 5 dự phòng | 161 | 20 riêng + 20 chung |
| Nguyễn Đình Hải Long | `25020678` | **P2** · OOP, Model & UserService | 8–9 | 18 bắt buộc + 5 dự phòng | 150 | 20 riêng + 20 chung |
| Nguyễn Ngọc Tân | `25020798` | **P3 + Mở rộng** · AuctionManager, Escrow, OTP, PKCE, Pinggy, Updater | 10–12, 16–17 | 26 bắt buộc + 5 dự phòng | 204 | 20 riêng + 20 chung |
| Nguyễn Tuấn Tú | `25020803` | **P4** · Server TCP, Wire, SQLite, 28 Tests & CI | 13–15 | 18 bắt buộc + 5 dự phòng | 139 | 20 riêng + 20 chung |

---

## Hai cách sử dụng

### 1. Ôn tập & Chấm Java trực tuyến ngay trên Web (không cần cài đặt)
Mở trực tiếp https://ronaldobp223.github.io/8system-study-studio/ và chọn đúng hồ sơ của bạn ở góc trên bên phải (**Tuấn · P1**, **Long · P2**, **Tân · P3+**, **Tú · P4**).

Trên bản Web công khai, bạn sử dụng được ngay:
- **Chấm Java thật trực tuyến (Cloud OpenJDK 22 · Wandbox Sandbox):** Bấm **Run Code** và **Submit** ngay trên trình duyệt để biên dịch & chấm thật toàn bộ **654 test cases** (cả Java Method Harness và Full Program `stdin`/`stdout`, thời gian ~5–12 giây/lần), kèm Monaco IDE cho Java, Python 3, C++, JavaScript.
- **Defense Dashboard & Lịch học 7 ngày** (tự phân bổ lại bài S/A nếu lỡ ngày, tải PDF lộ trình 4 người).
- **100 bài tập 8SYSTEM** (đề bài, kiến thức, ví dụ, gợi ý 3 cấp, hướng dẫn **Guided Mode**, lưu nháp & lịch sử nộp bài riêng trong trình duyệt).
- **100 câu vấn đáp** (chế độ giả lập giảng viên hỏi liên tiếp 60 giây, đáp án mẫu 30s & 60s, tổng hợp điểm yếu).
- **Source Code Explorer** (đọc trực tiếp 60 tệp mã nguồn gốc 8SYSTEM có tô màu cú pháp & liên kết sang bài tập).
- **Algorithm Visualizer** (5 mô phỏng luồng P1–P4 + mô phỏng `resolve()`).
- **Bộ 17 Slide thuyết trình**, **Trắc nghiệm 4 đáp án cân độ dài**, **Sổ tay kiến thức** và **Thống kê XP / Streak**.

### 2. Chấm Java siêu tốc (~1 giây) trên máy cá nhân & tách tuyệt đối test ẩn
Nếu muốn chấm bài siêu tốc (~1 giây, không phụ thuộc mạng ngoài), tách tuyệt đối test ẩn ở phía máy chủ cục bộ và bật AI Mentor bằng API key riêng:

1. Yêu cầu trên máy có **Node.js (≥ 18)** và **JDK (`javac`/`java`)**.
2. Tải kho mã nguồn này về máy:
   ```bash
   git clone https://github.com/ronaldobp223/8system-study-studio.git
   cd 8system-study-studio
   ```
3. Nháy đúp **`start-studio.bat`** (hoặc chạy `node server.mjs`) rồi mở `http://127.0.0.1:4173/#challenges/dashboard`.
4. *(Tùy chọn)* Tạo tệp `.env` từ `.env.example` và điền `GEMINI_API_KEY` hoặc `OPENAI_API_KEY` để bật AI Mentor trực tuyến (khóa tự động trong Defense Mode).

---

## Lưu ý bảo mật
- Chỉ chạy `server.mjs` trên `127.0.0.1` cục bộ tin cậy; không public API `/api/sprint/run` và `/api/sprint/submit` ra Internet.
- Không đưa tệp `.env` chứa API key vào Git (đã chặn sẵn trong `.gitignore`).
- Website GitHub Pages chỉ xuất bản thư mục tĩnh `public/` (không xuất bản `server-data/sprint-bank.json` ra web).
