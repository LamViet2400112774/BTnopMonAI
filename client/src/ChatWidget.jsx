import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

const WELCOME = {
  role: "assistant",
  content:
    "Xin chào! 👋 Mình là trợ lý tư vấn tuyển sinh Đại học Văn Lang. Bạn muốn hỏi về điều gì?",
};

const SUGGESTS = [
  "Có những phương thức xét tuyển nào?",
  "Hồ sơ xét tuyển gồm những gì?",
  "Trường có những học bổng nào?",
  "Văn Lang đào tạo những ngành nào?",
];

const ChatWidget = forwardRef(function ChatWidget(_props, ref) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const messagesRef = useRef(messages);
  const busyRef = useRef(false);

  // Giữ ref đồng bộ với state để tránh closure cũ khi streaming
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Tự cuộn xuống cuối khi có tin nhắn mới
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, open]);

  // Cho phép component cha mở chat / đặt câu hỏi sẵn
  useImperativeHandle(ref, () => ({
    open: () => {
      setOpen(true);
      setTimeout(() => inputRef.current?.focus(), 0);
    },
    ask: (question) => {
      setOpen(true);
      send(question);
    },
  }));

  async function send(text) {
    const value = (text ?? "").trim();
    if (!value || busyRef.current) return;

    busyRef.current = true;
    setBusy(true);
    setInput("");

    const history = [...messagesRef.current, { role: "user", content: value }];
    // Thêm tin nhắn user + ô trả lời rỗng (đang gõ)
    setMessages([
      ...history,
      { role: "assistant", content: "", typing: true },
    ]);

    let answer = "";
    const updateAnswer = (content, typing) => {
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { role: "assistant", content, typing };
        return copy;
      });
    };

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok || !res.body) throw new Error("Không kết nối được máy chủ.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value: chunk, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(chunk, { stream: true });

        const parts = buffer.split("\n\n");
        buffer = parts.pop() || "";
        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          const obj = JSON.parse(payload);
          if (obj.text) {
            answer += obj.text;
            updateAnswer(answer, true);
          } else if (obj.error) {
            throw new Error(obj.error);
          }
        }
      }

      updateAnswer(
        answer.trim() || "Xin lỗi, mình chưa nhận được phản hồi. Bạn thử lại nhé.",
        false,
      );
    } catch (err) {
      updateAnswer(
        "⚠️ " +
          (err.message || "Có lỗi xảy ra.") +
          " Vui lòng kiểm tra cấu hình GEMINI_API_KEY của máy chủ.",
        false,
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    send(input);
  }

  if (!open) {
    return (
      <button
        className="chat-fab"
        aria-label="Mở trợ lý tư vấn"
        onClick={() => {
          setOpen(true);
          setTimeout(() => inputRef.current?.focus(), 0);
        }}
      >
        💬
      </button>
    );
  }

  return (
    <div className="chat">
      <div className="chat__header">
        <div className="chat__title">
          <span className="chat__dot" />
          Trợ lý Tư vấn Tuyển sinh
        </div>
        <button
          className="chat__close"
          aria-label="Đóng"
          onClick={() => setOpen(false)}
        >
          ✕
        </button>
      </div>

      <div className="chat__body" ref={bodyRef}>
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              "msg " +
              (m.role === "user" ? "msg--user" : "msg--bot") +
              (m.typing && !m.content ? " typing" : "")
            }
          >
            {m.content}
          </div>
        ))}

        {messages.length === 1 && (
          <div className="chat__suggests">
            {SUGGESTS.map((q) => (
              <button key={q} onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
      </div>

      <form className="chat__form" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập câu hỏi về tuyển sinh..."
          autoComplete="off"
        />
        <button type="submit" disabled={busy}>
          Gửi
        </button>
      </form>
    </div>
  );
});

export default ChatWidget;
