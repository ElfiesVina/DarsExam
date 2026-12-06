"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Participant = { name: string; className: string; qism: string };
type Answers = { vocab: string[]; eras: string[]; text: string[]; poem: string; verses: string };
const PROFILE_KEY = "latihansoal-participant";
const DRAFT_KEY = "latihansoal-adab-draft-v1";

const vocab = [
  ["الجَرَّة", "tempayan / wadah"],
  ["الوُزَرَاء", "para menteri"],
  ["المَنْظُومَة", "susunan syair"],
  ["جَنَاب", "kedudukan / kehormatan"],
  ["اللَّحْن", "kesalahan berbahasa"],
  ["الفَرَس", "kuda"],
  ["اليَاقُوت", "batu yakut"],
  ["القِلَادَة", "kalung"],
  ["الخِوَان", "meja hidangan"],
  ["الطَّسْت", "baskom / wadah"],
];

const eras = [
  "متى بدأ الاهتمام بالكتابة واتسع انتشارها في العصر الأموي؟ وضّح ذلك.",
  "كيف تطوّرت التوقيعات في العصر العباسي؟ وما أهم خصائصها؟",
  "من هو الجاحظ؟ اذكر بعض آثاره ومكانته الأدبية.",
  "ما العوامل التي ساعدت على نهضة الأدب العربي الحديث؟",
  "اذكر خصائص الأدب الأندلسي، وبيّن أثره في الأدب في المشرق.",
];

const poems = [
  { title: "الزهد والوعظ — أبو العتاهية", detail: "Dars tentang puisi zuhud, halaman buku 78–79." },
  { title: "عتاب صديق — ابن الرومي", detail: "Syair teguran kepada sahabat, halaman buku 88–90." },
  { title: "أبيات لأبي نواس", detail: "Bait yang dikutip dalam pembahasan sastra Abbasiyah, halaman 108." },
  { title: "رثاء الأندلس — أبو البقاء الرندي", detail: "Syair ratapan Andalusia, halaman buku 138–140." },
  { title: "قصيدة أخرى من الكتاب", detail: "Pilih syair lain yang dipelajari dari buku Adab." },
];

const initial: Answers = { vocab: Array(10).fill(""), eras: Array(5).fill(""), text: ["", "", ""], poem: "", verses: "" };

export default function AdabExamPage() {
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [answers, setAnswers] = useState<Answers>(initial);
  const [section, setSection] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [savedAt, setSavedAt] = useState("");

  useEffect(() => {
    try {
      const p = localStorage.getItem(PROFILE_KEY);
      if (p) setParticipant(JSON.parse(p));
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) {
        const parsed = JSON.parse(draft);
        if (parsed.answers) setAnswers(parsed.answers);
        if (typeof parsed.section === "number") setSection(parsed.section);
      }
    } catch { /* ignore invalid local data */ }
  }, []);

  useEffect(() => {
    if (submitted) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ answers, section }));
      setSavedAt(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }));
    } catch { /* storage may be unavailable */ }
  }, [answers, section, submitted]);

  const completed = useMemo(() => answers.vocab.filter(x => x.trim()).length + answers.eras.filter(x => x.trim()).length + answers.text.filter(x => x.trim()).length + (answers.poem ? 1 : 0) + (answers.verses.trim() ? 1 : 0), [answers]);
  const total = 21;
  const updateArray = (key: "vocab" | "eras" | "text", index: number, value: string) => setAnswers(old => ({ ...old, [key]: old[key].map((v, i) => i === index ? value : v) }));

  const submit = () => {
    const record = { participant, answers, submittedAt: new Date().toISOString(), status: "Menunggu penilaian jawaban tertulis" };
    try {
      const previous = JSON.parse(localStorage.getItem("latihansoal-adab-attempts") || "[]");
      localStorage.setItem("latihansoal-adab-attempts", JSON.stringify([record, ...previous]));
      localStorage.removeItem(DRAFT_KEY);
    } catch { /* keep the visible completion state even if storage is blocked */ }
    setSubmitted(true);
  };

  if (submitted) return (
    <main className="app-shell"><header className="topbar"><Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link></header>
      <div className="page-content"><section className="content-panel adab-submitted">
        <span className="completion-icon">✓</span><p className="eyebrow">JAWABAN TERSIMPAN</p><h1>Ujian Adab selesai dikerjakan.</h1>
        <p className="muted">Jawaban tertulis telah disimpan di browser perangkat ini. Karena sebagian besar soal berbentuk uraian, nilai akhir belum dapat ditentukan otomatis dan perlu diperiksa menggunakan kunci serta rubrik.</p>
        <div className="adab-submitted-summary"><strong>{participant?.name || "Peserta"}</strong><span>{completed} dari {total} kolom terisi</span><span>Status: menunggu penilaian</span></div>
        <Link className="primary-button full adab-link-button" href="/adab">Kembali ke halaman Adab <span>→</span></Link>
      </section></div>
    </main>
  );

  const headings = ["المفردات", "العصور الأدبية", "النصوص الأدبية", "الشعر"];
  return (
    <main className="app-shell">
      <header className="topbar"><Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link><div className="profile-chip">{participant?.name || "Peserta"}</div></header>
      <div className="page-content"><section className="exam-panel adab-exam-panel">
        <Link className="back-button" href="/adab">← Kembali ke detail Adab</Link>
        <div className="exam-heading adab-exam-heading"><div><p className="eyebrow">RUANG UJIAN · الأدب</p><h1>اختبار الأدب — المستوى الرابع</h1><p className="muted">Kerjakan empat model soal sesuai urutan. Jawaban tersimpan otomatis di browser ini.</p></div></div>
        <div className="adab-section-tabs">{headings.map((h, i) => <button key={h} type="button" className={section === i ? "active" : ""} onClick={() => setSection(i)}><small>0{i + 1}</small><span dir="rtl">{h}</span></button>)}</div>
        <div className="exam-progress"><div className="progress-copy"><span>Kolom terisi <b>{completed}</b> dari {total}</span><span>{Math.round(completed / total * 100)}%</span></div><div className="progress-track"><span style={{ width: `${completed / total * 100}%` }} /></div></div>

        {section === 0 && <section className="adab-question-section"><div className="adab-instruction"><h2 dir="rtl">السؤال الأول: المفردات</h2><p dir="rtl">اكتب جملة مفيدة لكل كلمة من الكلمات الآتية.</p><p>Gunakan setiap kosakata dalam satu kalimat bahasa Arab yang tepat.</p></div>
          <div className="adab-vocab-grid">{vocab.map(([word, meaning], i) => <label className="adab-answer-card" key={word}><span className="adab-item-number">{i + 1}</span><div><strong dir="rtl">{word}</strong><small>{meaning}</small><textarea dir="auto" value={answers.vocab[i]} onChange={e => updateArray("vocab", i, e.target.value)} placeholder="اكتب جملة مفيدة..." rows={2} /></div></label>)}</div>
        </section>}

        {section === 1 && <section className="adab-question-section"><div className="adab-instruction"><h2 dir="rtl">السؤال الثاني: العصور الأدبية</h2><p>Jawab lima pertanyaan berikut dengan uraian yang jelas. Gunakan bahasa Arab.</p></div>
          {eras.map((q, i) => <label className="adab-essay-card" key={i}><span>السؤال {i + 1}</span><p dir="rtl">{q}</p><textarea dir="auto" rows={4} value={answers.eras[i]} onChange={e => updateArray("eras", i, e.target.value)} placeholder="اكتب إجابتك هنا..." /></label>)}
          <p className="adab-source-note">Catatan: pertanyaan dirumuskan dari cakupan kisi-kisi yang telah dipetakan; bukan kutipan soal resmi dosen.</p>
        </section>}

        {section === 2 && <section className="adab-question-section"><div className="adab-instruction"><h2 dir="rtl">السؤال الثالث: النصوص الأدبية</h2><h3 dir="rtl">خُطْبَةُ طَارِقِ بْنِ زِيَادٍ</h3><p>Jawab berdasarkan teks khutbah Thariq bin Ziyad yang dipelajari.</p></div>
          {["ما اسم النص؟", "من قائل هذا النص؟", "اشرح المعنى العام للنص، واذكر أبرز الأفكار التي يدعو إليها."].map((q, i) => <label className="adab-essay-card" key={q}><span>السؤال {i + 1}</span><p dir="rtl">{q}</p><textarea dir="auto" rows={i === 2 ? 7 : 3} value={answers.text[i]} onChange={e => updateArray("text", i, e.target.value)} placeholder="اكتب إجابتك هنا..." /></label>)}
          <div className="adab-reference-box"><strong>Pokok bahasan untuk belajar</strong><p>Kesabaran, keteguhan, keikhlasan, seruan perjuangan, serta gambaran laut di belakang dan musuh di hadapan. Ini petunjuk tema, bukan teks lengkap khutbah.</p></div>
        </section>}

        {section === 3 && <section className="adab-question-section"><div className="adab-instruction"><h2 dir="rtl">السؤال الرابع: الشعر</h2><p dir="rtl">اكتب خمسة أبيات من قصيدة تختارها.</p><p>Pilih satu syair yang dipelajari, lalu tuliskan lima bait secara lengkap.</p></div>
          <div className="adab-poem-options">{poems.map((p, i) => <label className={answers.poem === p.title ? "adab-poem-option chosen" : "adab-poem-option"} key={p.title}><input type="radio" name="poem" value={p.title} checked={answers.poem === p.title} onChange={() => setAnswers(old => ({ ...old, poem: p.title }))} /><span className="adab-item-number">{i + 1}</span><span><strong dir="rtl">{p.title}</strong><small>{p.detail}</small></span></label>)}</div>
          <label className="adab-essay-card adab-verses"><span>خمسة أبيات</span><textarea dir="rtl" rows={12} value={answers.verses} onChange={e => setAnswers(old => ({ ...old, verses: e.target.value }))} placeholder="اكتب الأبيات الخمسة هنا..." /></label>
          <p className="adab-source-note">Empat opsi pertama ditelusuri dari materi buku. Opsi kelima disediakan sebagai pilihan bebas karena lima judul resmi dari kisi-kisi belum ditemukan.</p>
        </section>}

        <div className="question-navigation adab-exam-navigation"><button className="secondary-button" onClick={() => setSection(n => Math.max(0, n - 1))} disabled={section === 0}>← Sebelumnya</button><span>{section + 1} / 4</span>{section < 3 ? <button className="primary-button" onClick={() => setSection(n => Math.min(3, n + 1))}>Berikutnya →</button> : <button className="primary-button" onClick={submit}>Kumpulkan jawaban</button>}</div>
        <p className="adab-save-status">{savedAt ? `Tersimpan otomatis · ${savedAt}` : "Penyimpanan otomatis aktif"}</p>
      </section></div>
    </main>
  );
}
