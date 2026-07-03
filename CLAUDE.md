# QUY TẮC LÀM VIỆC VỚI DỰ ÁN monAI

> **File này được Claude Code tự động đọc vào đầu mỗi phiên làm việc.**
> Mọi thay đổi trong dự án PHẢI tuân theo các quy tắc bên dưới.

## 1. Tổng quan dự án

Website tư vấn tuyển sinh Đại học Văn Lang (VLU), mô phỏng vlu.edu.vn.

- **Frontend:** React 19 + Vite — nằm trong `client/`
- **Backend:** Express (ESM, `"type": "module"`) — nằm trong `src/`
- **AI:** Google Gemini qua SDK `@google/genai`, streaming SSE
- **Nguồn dữ liệu của chatbot (2 file, đều nằm trong `data/`):**
  - `data/knowledge_base.csv` — sheet dạng bảng (3 cột: `danh_muc`, `chu_de`, `noi_dung`)
  - `data/knowledge_base.md` — tài liệu Markdown bổ sung (tuyển sinh, tin tức, đời sống...)

## 2. Quy tắc BẮT BUỘC trước khi code

1. **Đọc file này trước**, sau đó đọc `README.md` nếu cần thêm ngữ cảnh.
2. **Hiểu rõ file sắp sửa trước khi sửa** — đọc toàn bộ file liên quan, không đoán.
3. **Không tự ý đổi kiến trúc** (thêm framework, thư viện, database...) khi chưa được yêu cầu. Muốn thêm dependency mới phải hỏi trước.
4. **Sửa nhỏ nhất có thể** để đạt yêu cầu — không refactor lan man ngoài phạm vi được giao.

## 3. Quy tắc code

- **Ngôn ngữ:** comment và chuỗi hiển thị viết bằng **tiếng Việt** (theo phong cách hiện có của codebase).
- **Backend là ESM** — dùng `import/export`, không dùng `require()`.
- **Không hard-code API key.** Key chỉ đọc từ biến môi trường `GEMINI_API_KEY` (hoặc `GOOGLE_API_KEY`) qua file `.env`.
- **TUYỆT ĐỐI không commit / không in nội dung file `.env`** ra log hay câu trả lời.
- Model Gemini khai báo tại hằng `MODEL` trong `src/server.js` — muốn đổi model chỉ sửa ở đó.
- Chat API (`POST /api/chat`) trả về **SSE** (`data: {...}\n\n`) — giữ nguyên định dạng này vì `ChatWidget.jsx` phụ thuộc vào nó.
- Chatbot **chỉ được trả lời theo dữ liệu trong sheet** — không nới lỏng quy tắc này trong system prompt nếu không được yêu cầu.

## 4. Quy tắc về dữ liệu (`data/knowledge_base.csv` + `data/knowledge_base.md`)

- Đây là tri thức của chatbot — **muốn thêm/sửa nội dung tư vấn thì sửa 2 file này, không sửa code**.
- CSV: giữ đúng 3 cột `danh_muc,chu_de,noi_dung`. Nội dung có dấu phẩy/xuống dòng phải bọc trong dấu nháy kép `"..."`.
- MD: dùng cho nội dung dài, có cấu trúc (tuyển sinh chi tiết, tin tức, sự kiện). Tin tức mới thêm vào mục "Tin tức & Sự kiện" theo mẫu ghi sẵn trong file; tin hết hiệu lực thì xóa.
- Không bịa số liệu (điểm chuẩn, học phí...) khi thêm dữ liệu — chỉ dùng thông tin được cung cấp; số chưa chắc chắn phải ghi rõ "tham khảo" kèm hướng dẫn xem vlu.edu.vn.
- Server đọc lại cả 2 file mỗi request, **không cần restart** sau khi sửa dữ liệu.

## 5. Cấu trúc thư mục — sửa đúng chỗ

| Việc cần làm                          | Sửa ở đâu                          |
| ------------------------------------- | ---------------------------------- |
| Giao diện, bố cục trang                | `client/src/App.jsx`, `styles.css` |
| Khung chat, hiển thị streaming         | `client/src/ChatWidget.jsx`        |
| API, gọi Gemini, system prompt         | `src/server.js`                    |
| Đọc/parse sheet CSV                    | `src/knowledgeBase.js`             |
| Nội dung tư vấn (dạng bảng)            | `data/knowledge_base.csv`          |
| Nội dung tư vấn dài, tin tức           | `data/knowledge_base.md`           |

- **KHÔNG sửa tay** `dist/` (build tự sinh) và `node_modules/`.

## 6. Chạy & kiểm tra sau khi sửa

```bash
npm run dev      # phát triển: API cổng 3000 + Vite cổng 5173 (mở http://localhost:5173)
npm start        # build rồi chạy gọn 1 cổng: http://localhost:3000
```

Sau khi sửa code, **phải kiểm tra**:

1. Server khởi động không lỗi (`npm run dev`).
2. Sửa backend/dữ liệu → gọi thử `GET /api/sheet` xem dữ liệu đọc đúng.
3. Sửa chat → hỏi thử 1 câu trong widget, xác nhận streaming vẫn chạy.
4. Báo cáo trung thực: nếu có lỗi thì nói rõ lỗi gì, không nói "đã xong" khi chưa kiểm tra.

## 7. Giao tiếp

- Trả lời và giải thích bằng **tiếng Việt**.
- Trước khi làm việc lớn (nhiều file, đổi cấu trúc), tóm tắt kế hoạch ngắn gọn rồi mới làm.
- Khi hoàn thành, liệt kê các file đã thay đổi và lý do.
