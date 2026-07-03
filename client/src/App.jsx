import { useEffect, useRef, useState } from "react";
import ChatWidget from "./ChatWidget.jsx";

const SECTIONS = [
  { id: "ve-van-lang", title: "Về Văn Lang", category: "Về Văn Lang" },
  { id: "dao-tao", title: "Đào tạo", category: "Đào tạo" },
  { id: "tuyen-sinh", title: "Tuyển sinh", category: "Tuyển sinh", accent: true },
  { id: "nckh", title: "Nghiên cứu khoa học", category: "Nghiên cứu khoa học" },
  { id: "doi-song", title: "Đời sống Văn Lang", category: "Đời sống Văn Lang" },
  { id: "tin-tuc", title: "Tin tức & Sự kiện", category: "Tin tức và Sự kiện" },
];

const SPLIT_SECTIONS = [
  { id: "sinh-vien", title: "Sinh viên", category: "Sinh viên" },
  { id: "nhan-vien", title: "Nhân viên", category: "Nhân viên" },
  { id: "cuu-sinh-vien", title: "Cựu sinh viên", category: "Cựu sinh viên" },
  { id: "van-lang-30", title: "Văn Lang 30 năm", category: "Văn Lang 30 năm" },
];

const NAV = [
  { href: "#trang-chu", label: "Trang chủ" },
  { href: "#ve-van-lang", label: "Về Văn Lang" },
  { href: "#dao-tao", label: "Đào tạo" },
  { href: "#tuyen-sinh", label: "Tuyển sinh" },
  { href: "#nckh", label: "Nghiên cứu khoa học" },
  { href: "#doi-song", label: "Đời sống Văn Lang" },
  { href: "#tin-tuc", label: "Tin tức & Sự kiện" },
];

function truncate(s, n) {
  return s.length > n ? s.slice(0, n).trim() + "…" : s;
}

function Cards({ records, category, onAsk }) {
  const items = records.filter((r) => r.danh_muc === category);
  return (
    <div className="cards">
      {items.map((it, i) => (
        <div className="card" key={i}>
          <h3>{it.chu_de}</h3>
          <p>{truncate(it.noi_dung, 180)}</p>
          <button
            className="card__ask"
            onClick={() =>
              onAsk(`Cho mình hỏi về: ${it.chu_de} (${it.danh_muc})`)
            }
          >
            Hỏi trợ lý về mục này →
          </button>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [records, setRecords] = useState([]);
  const [navOpen, setNavOpen] = useState(false);
  const chatRef = useRef(null);

  useEffect(() => {
    fetch("/api/sheet")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setRecords(d.records);
      })
      .catch((e) => console.error("Không tải được sheet:", e));
  }, []);

  const ask = (q) => chatRef.current?.ask(q);

  return (
    <>
      {/* Thanh trên cùng */}
      <div className="topbar">
        <div className="container topbar__inner">
          <nav className="topbar__links">
            <a href="#sinh-vien">Sinh viên</a>
            <a href="#nhan-vien">Nhân viên</a>
            <a href="#cuu-sinh-vien">Cựu sinh viên</a>
            <a href="#van-lang-30" className="topbar__highlight">
              Văn Lang 30 năm
            </a>
          </nav>
          <div className="topbar__lang">
            <span className="active">VN</span>
          </div>
        </div>
      </div>

      {/* Header + menu chính */}
      <header className="header">
        <div className="container header__inner">
          <a href="#trang-chu" className="logo">
            <span className="logo__mark">VL</span>
            <span className="logo__text">
              <strong>VĂN LANG</strong>
              <small>VAN LANG UNIVERSITY</small>
            </span>
          </a>
          <nav className={"mainnav" + (navOpen ? " open" : "")}>
            {NAV.map((n) => (
              <a key={n.href} href={n.href} onClick={() => setNavOpen(false)}>
                {n.label}
              </a>
            ))}
          </nav>
          <button
            className="menu-toggle"
            aria-label="Mở menu"
            onClick={() => setNavOpen((v) => !v)}
          >
            ☰
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="hero" id="trang-chu">
        <div className="container hero__inner">
          <div className="hero__content">
            <p className="hero__eyebrow">TUYỂN SINH ĐẠI HỌC CHÍNH QUY</p>
            <h1>
              Tư vấn tuyển sinh
              <br />
              Đại học Văn Lang
            </h1>
            <p className="hero__sub">
              Hỏi đáp nhanh về ngành học, phương thức xét tuyển, học phí, học
              bổng và đời sống sinh viên — được trả lời bởi trợ lý AI dựa trên dữ
              liệu của trường.
            </p>
            <div className="hero__actions">
              <button
                className="btn btn--primary"
                onClick={() => chatRef.current?.open()}
              >
                💬 Bắt đầu tư vấn ngay
              </button>
              <a href="#tuyen-sinh" className="btn btn--ghost">
                Xem thông tin tuyển sinh
              </a>
            </div>
          </div>
          <div className="hero__card">
            <div className="hero__stat">
              <strong>30</strong>
              <span>năm hình thành &amp; phát triển</span>
            </div>
            <div className="hero__stat">
              <strong>5</strong>
              <span>phương thức xét tuyển</span>
            </div>
            <div className="hero__stat">
              <strong>8+</strong>
              <span>khối ngành đào tạo</span>
            </div>
          </div>
        </div>
      </section>

      {/* Các danh mục */}
      <main className="container">
        {SECTIONS.map((s) => (
          <section
            className={"block" + (s.accent ? " block--accent" : "")}
            id={s.id}
            key={s.id}
          >
            <h2 className="block__title">{s.title}</h2>
            <Cards records={records} category={s.category} onAsk={ask} />
          </section>
        ))}

        <section className="block block--split">
          {SPLIT_SECTIONS.map((s) => (
            <div id={s.id} key={s.id}>
              <h2 className="block__title">{s.title}</h2>
              <Cards records={records} category={s.category} onAsk={ask} />
            </div>
          ))}
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <p>
            <strong>TRƯỜNG ĐẠI HỌC VĂN LANG</strong>
          </p>
          <p>
            Website tham khảo: vlu.edu.vn — Email tuyển sinh:
            tuyensinh@vlu.edu.vn
          </p>
          <p className="footer__note">
            Trang demo tư vấn tuyển sinh. Nội dung tư vấn lấy từ sheet dữ liệu
            của trường; vui lòng đối chiếu thông tin chính thức tại vlu.edu.vn.
          </p>
        </div>
      </footer>

      <ChatWidget ref={chatRef} />
    </>
  );
}
