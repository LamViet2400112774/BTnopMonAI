import fs from "node:fs";

/**
 * Parser CSV tối giản nhưng đúng chuẩn: hỗ trợ trường có dấu phẩy, xuống dòng
 * và dấu ngoặc kép escape ("") nằm trong giá trị được bao bởi dấu ngoặc kép.
 * @param {string} text - nội dung file CSV
 * @returns {string[][]} mảng các dòng, mỗi dòng là mảng các ô
 */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  // Bỏ BOM nếu có (Excel hay thêm vào)
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);

  for (let i = 0; i < text.length; i++) {
    const c = text[i];

    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++; // bỏ qua dấu ngoặc kép thứ hai (escape)
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQuotes = true;
      } else if (c === ",") {
        row.push(field);
        field = "";
      } else if (c === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else if (c === "\r") {
        // bỏ qua, sẽ xử lý ở \n
      } else {
        field += c;
      }
    }
  }
  // ô/dòng cuối nếu file không kết thúc bằng newline
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/**
 * Đọc sheet CSV và trả về danh sách bản ghi { danh_muc, chu_de, noi_dung }.
 * Bỏ qua dòng tiêu đề và các dòng trống.
 * @param {string} filePath
 * @returns {{danh_muc: string, chu_de: string, noi_dung: string}[]}
 */
export function loadKnowledgeBase(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  const rows = parseCsv(text);
  if (rows.length === 0) return [];

  const header = rows[0].map((h) => h.trim());
  const idx = {
    danh_muc: header.indexOf("danh_muc"),
    chu_de: header.indexOf("chu_de"),
    noi_dung: header.indexOf("noi_dung"),
  };

  const records = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.every((c) => c.trim() === "")) continue;
    records.push({
      danh_muc: (r[idx.danh_muc] ?? "").trim(),
      chu_de: (r[idx.chu_de] ?? "").trim(),
      noi_dung: (r[idx.noi_dung] ?? "").trim(),
    });
  }
  return records;
}

/**
 * Đọc file Markdown dữ liệu tư vấn bổ sung. Trả về chuỗi rỗng nếu file chưa
 * tồn tại để server vẫn chạy bình thường chỉ với sheet CSV.
 * @param {string} filePath
 * @returns {string}
 */
export function loadMarkdownKnowledge(filePath) {
  if (!fs.existsSync(filePath)) return "";
  return fs.readFileSync(filePath, "utf8").trim();
}

/**
 * Định dạng các bản ghi thành văn bản nhóm theo danh mục để đưa vào prompt.
 * @param {{danh_muc: string, chu_de: string, noi_dung: string}[]} records
 * @returns {string}
 */
export function formatKnowledgeBase(records) {
  const byCategory = new Map();
  for (const rec of records) {
    if (!byCategory.has(rec.danh_muc)) byCategory.set(rec.danh_muc, []);
    byCategory.get(rec.danh_muc).push(rec);
  }

  const blocks = [];
  for (const [category, items] of byCategory) {
    const lines = items.map((it) => `- ${it.chu_de}: ${it.noi_dung}`);
    blocks.push(`## ${category}\n${lines.join("\n")}`);
  }
  return blocks.join("\n\n");
}
