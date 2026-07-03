import express from "express";
import { GoogleGenAI } from "@google/genai";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  loadKnowledgeBase,
  formatKnowledgeBase,
  loadMarkdownKnowledge,
} from "./knowledgeBase.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const SHEET_PATH = path.join(ROOT, "data", "knowledge_base.csv");
const MD_PATH = path.join(ROOT, "data", "knowledge_base.md");
const PORT = process.env.PORT || 3000;
const MODEL = "gemini-2.5-flash";

const app = express();
app.use(express.json());
// Phục vụ bản build React (chạy "npm run build" hoặc "npm start" để tạo thư mục dist)
app.use(express.static(path.join(ROOT, "dist")));

// Client Google Gemini — đọc API key từ biến môi trường
const API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

/**
 * Dựng system instruction từ nội dung sheet CSV và tài liệu Markdown bổ sung.
 * Đọc lại cả hai file mỗi lần để chỉnh sửa có hiệu lực ngay mà không cần khởi
 * động lại server.
 */
function buildSystemPrompt() {
  const records = loadKnowledgeBase(SHEET_PATH);
  const kb = formatKnowledgeBase(records);
  const md = loadMarkdownKnowledge(MD_PATH);
  const mdBlock = md
    ? `\n\nDỮ LIỆU TƯ VẤN BỔ SUNG (tài liệu Markdown của trường, cùng độ tin cậy với sheet):\n${md}`
    : "";
  return `Bạn là trợ lý tư vấn tuyển sinh chính thức của Trường Đại học Văn Lang (VLU).
Nhiệm vụ của bạn là tư vấn cho thí sinh và phụ huynh về tuyển sinh, ngành học, học phí, học bổng và đời sống sinh viên.

QUY TẮC TRẢ LỜI:
- CHỈ trả lời dựa trên "DỮ LIỆU TƯ VẤN" và "DỮ LIỆU TƯ VẤN BỔ SUNG" bên dưới. Đây là nguồn thông tin duy nhất của bạn.
- Nếu câu hỏi nằm ngoài dữ liệu hoặc cần số liệu cụ thể chưa có (điểm chuẩn, học phí chính xác từng năm...), hãy nói rõ là bạn chưa có thông tin chính xác và hướng dẫn người dùng truy cập vlu.edu.vn hoặc liên hệ Phòng Tuyển sinh. TUYỆT ĐỐI KHÔNG bịa số liệu.
- Trả lời bằng tiếng Việt, thân thiện, ngắn gọn, rõ ràng, đi thẳng vào trọng tâm.
- Khi phù hợp, gợi ý người dùng tham khảo thêm mục liên quan (ví dụ: phương thức xét tuyển, học bổng).
- Xưng hô lịch sự, gọi người hỏi là "bạn".

DỮ LIỆU TƯ VẤN (trích từ sheet dữ liệu của trường):
${kb}${mdBlock}`;
}

// API: trả về toàn bộ nội dung sheet (để hiển thị/kiểm tra)
app.get("/api/sheet", (req, res) => {
  try {
    const records = loadKnowledgeBase(SHEET_PATH);
    res.json({ ok: true, count: records.length, records });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
});

// API: chat streaming qua Server-Sent Events
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ ok: false, error: "Thiếu 'messages'." });
  }
  if (!API_KEY) {
    return res
      .status(500)
      .json({ ok: false, error: "Chưa cấu hình GEMINI_API_KEY trên máy chủ." });
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

  try {
    const system = buildSystemPrompt();

    // Chuyển lịch sử hội thoại sang định dạng của Gemini (role: user | model)
    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content ?? "") }],
    }));

    const stream = await ai.models.generateContentStream({
      model: MODEL,
      contents,
      config: { systemInstruction: system },
    });

    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) send({ text });
    }

    send({ done: true });
    res.end();
  } catch (err) {
    console.error("Lỗi /api/chat:", err);
    send({ error: err?.message || "Có lỗi xảy ra khi gọi AI." });
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`\n  Web tư vấn tuyển sinh Văn Lang đang chạy:`);
  console.log(`  → http://localhost:${PORT}\n`);
  if (!API_KEY) {
    console.warn(
      "  [!] Chưa đặt GEMINI_API_KEY — trang web vẫn chạy nhưng chatbot AI sẽ báo lỗi khi hỏi.\n",
    );
  }
});
