# Web Tư vấn Tuyển sinh Đại học Văn Lang (React + Express + Gemini)

Website tư vấn tuyển sinh mô phỏng theo [vlu.edu.vn](https://www.vlu.edu.vn), gồm
các chuyên mục: Trang chủ, Về Văn Lang, Đào tạo, Tuyển sinh, Nghiên cứu khoa học,
Đời sống Văn Lang, Tin tức & Sự kiện, Sinh viên, Nhân viên, Cựu sinh viên,
Văn Lang 30 năm.

- **Frontend:** React (Vite)
- **Backend:** Express — đọc dữ liệu sheet và gọi **Google Gemini** (streaming)
- **"Sheet" dữ liệu:** `data/knowledge_base.csv` — AI **chỉ trả lời dựa trên dữ
  liệu trong sheet này**.

## Cấu trúc

```
monAI/
├── client/                  # FRONTEND REACT
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx          # Bố cục trang + nạp dữ liệu sheet
│       ├── ChatWidget.jsx   # Khung chat (đóng/mở bằng state, streaming)
│       └── styles.css
├── src/                     # BACKEND
│   ├── server.js            # Express + gọi Gemini (SSE) + phục vụ bản build
│   └── knowledgeBase.js     # Đọc & định dạng dữ liệu sheet
├── data/
│   └── knowledge_base.csv   # SHEET dữ liệu tư vấn (mở bằng Excel/Google Sheets)
├── dist/                    # Bản build React (tự sinh khi build)
├── vite.config.js
├── .env.example
└── package.json
```

## Cài đặt

```bash
npm install
cp .env.example .env     # rồi mở .env, dán GEMINI_API_KEY (lấy ở https://aistudio.google.com/apikey)
```

## Chạy

### Cách 1 — Phát triển (khuyến nghị khi sửa code, có hot-reload)

```bash
npm run dev
```

Lệnh này chạy đồng thời:
- **API server** (Express + Gemini) ở cổng **3000**
- **Vite** (React, tự cập nhật khi sửa code) ở cổng **5173**, tự chuyển tiếp các
  request `/api` sang server 3000.

👉 Mở trình duyệt tại **http://localhost:5173**

### Cách 2 — Chạy gọn 1 cổng (build sẵn rồi phục vụ)

```bash
npm start
```

Lệnh này build React rồi để Express phục vụ mọi thứ ở **http://localhost:3000**.

> Trang web vẫn chạy nếu chưa có API key, nhưng chatbot sẽ báo lỗi khi đặt câu hỏi.

## "Sheet" hoạt động thế nào?

`data/knowledge_base.csv` có 3 cột:

| Cột        | Ý nghĩa                                   |
| ---------- | ----------------------------------------- |
| `danh_muc` | Danh mục (Tuyển sinh, Đào tạo, ...)       |
| `chu_de`   | Chủ đề / tiêu đề mục                       |
| `noi_dung` | Nội dung tư vấn chi tiết                   |

- **Thêm/sửa nội dung tư vấn:** chỉ cần chỉnh file CSV này (mở bằng Excel hoặc
  Google Sheets, rồi xuất lại CSV). Không cần sửa code.
- Server **đọc lại sheet mỗi lần** có câu hỏi, nên thay đổi có hiệu lực ngay.
- AI được yêu cầu **chỉ trả lời theo dữ liệu trong sheet** và không bịa số liệu
  (điểm chuẩn, học phí chính xác...) khi sheet chưa có.

## Tùy biến tiếp

- **Đổi model:** sửa hằng `MODEL` trong `src/server.js` (mặc định `gemini-2.5-flash`;
  có thể đổi sang `gemini-2.5-pro`, `gemini-2.0-flash`...).
- **Dùng Google Sheets thật:** thay `loadKnowledgeBase()` trong
  `src/knowledgeBase.js` bằng lệnh gọi Google Sheets API (hoặc tải CSV publish từ
  Google Sheets) — phần còn lại giữ nguyên.
