"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { questions, type Question } from "../lib/questions";
import { FIQH_QUESTIONS, FIQH_LESSONS } from "../lib/fiqh-questions";

type Participant = { name: string; className: string; qism: string };
type Answer = { questionId: string; selected: string; correct: boolean };
type Attempt = { id: string; course: string; date: string; score: number; correct: number; answers: Answer[]; participant: Participant };
type CourseAttempt = { id?: string; participant?: Participant | null; submittedAt?: string; status?: string; answers?: unknown; data?: unknown };
type Tab = "home" | "courses" | "course" | "exam" | "results" | "print" | "settings";
type ThemeMode = "system" | "device" | "light" | "dark";
type AccentName = "green" | "blue" | "purple" | "rose" | "amber" | "custom";
type ThemeSettings = { mode: ThemeMode; accent: AccentName; customHex: string; contrast: number };
const THEME_KEY = "latihansoal-theme";
const ACCENTS: Record<Exclude<AccentName, "custom">, { label: string; color: string; dark: string; pale: string }> = {
  green: { label: "Hijau", color: "#23694f", dark: "#174d3a", pale: "#edf4ee" },
  blue: { label: "Biru", color: "#2864b4", dark: "#19477f", pale: "#edf3fc" },
  purple: { label: "Ungu", color: "#7650a8", dark: "#503477", pale: "#f2eef8" },
  rose: { label: "Rose", color: "#b84f70", dark: "#87364f", pale: "#faeff3" },
  amber: { label: "Amber", color: "#a87524", dark: "#765018", pale: "#faf4e8" },
};
function NavIcon({ name }: { name: "home" | "exam" | "results" | "print" | "settings" }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" {...common}>
    {name === "home" && <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>}
    {name === "exam" && <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></>}
    {name === "results" && <><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 5-6"/></>}
    {name === "print" && <><path d="M7 3h8l4 4v14H7z"/><path d="M15 3v5h4M10 13h6M10 17h6"/></>}
    {name === "settings" && <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a8 8 0 0 0 0-6l1.4-1.1-1.4-2.4-1.7.7a8 8 0 0 0-5.7-1.7L11.7 2h-2.8l-.3 2.5a8 8 0 0 0-1.7 1l-1.7-.7-1.4 2.4L5.2 8a8 8 0 0 0 0 6l-1.4 1.1 1.4 2.4 1.7-.7a8 8 0 0 0 1.7 1l.3 2.5h2.8l.3-2.5a8 8 0 0 0 1.7-1l1.7.7 1.4-2.4z" transform="translate(1 1) scale(.92)"/></>}
  </svg>;
}


const QUESTION_TYPES: { type: Question["type"]; label: string }[] = [
  { type: "single-choice", label: "Pilihan ganda" },
  { type: "word-form", label: "Bentuk kata" },
  { type: "fill", label: "Isian" },
  { type: "conjugation", label: "Konjugasi" },
  { type: "true-false", label: "Benar / salah" },
  { type: "fill-choice", label: "Isian pilihan" },
];

const PROFILE_KEY = "latihansoal-participant";
const RESULTS_KEY = "latihansoal-results";

function hexToHsl(hex: string) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return { h: 145, s: 48, l: 42 };
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  if (delta !== 0) h = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return { h: Math.round((h * 60 + 360) % 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(hue: number, saturation: number, lightness: number) {
  const h = ((hue % 360) + 360) % 360, s = Math.max(0, Math.min(100, saturation)) / 100, l = Math.max(0, Math.min(100, lightness)) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return "#" + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("");
}

function normalize(value: string) {
  return value.trim().replace(/[ًٌٍَُِّْـٰ]/g, "").replace(/\s+/g, " ").toLowerCase();
}

function isCorrect(question: Question, selected: string) {
  if (question.type === "fill") return normalize(selected) === normalize(question.answer);
  return selected === question.answer;
}

export default function HomePage() {
  const [participant, setParticipant] = useState<Participant>({ name: "", className: "", qism: "" });
  const [registered, setRegistered] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [selectedAttempt, setSelectedAttempt] = useState<Attempt | null>(null);
  const [courseAttempts, setCourseAttempts] = useState<{ course: string; record: CourseAttempt; key: string }[]>([]);
  const [selectedCourseAttempt, setSelectedCourseAttempt] = useState<{ course: string; record: CourseAttempt; key: string } | null>(null);
  const [showFinish, setShowFinish] = useState(false);
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>({ mode: "system", accent: "green", customHex: "#23694f", contrast: 50 });
  const [themeReady, setThemeReady] = useState(false);
  const [showHexModal, setShowHexModal] = useState(false);
  const [hexDraft, setHexDraft] = useState({ h: 145, s: 48, l: 42 });

  useEffect(() => {
    try {
      const profile = localStorage.getItem(PROFILE_KEY);
      const history = localStorage.getItem(RESULTS_KEY);
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme) setThemeSettings({ ...{ mode: "system", accent: "green", customHex: "#23694f", contrast: 50 }, ...JSON.parse(savedTheme) });
      if (profile) { setParticipant(JSON.parse(profile)); setRegistered(true); }
      const requestedTab = new URLSearchParams(window.location.search).get("tab");
      if (requestedTab === "results") setTab("results");
      else if (requestedTab === "exam") setTab("courses");
      if (history) setAttempts(JSON.parse(history));
      const adabHistory = JSON.parse(localStorage.getItem("latihansoal-adab-attempts") || "[]");
      const qiraahHistory = JSON.parse(localStorage.getItem("latihansoal-qiraah-attempts") || "[]");
      const fiqhHistory = JSON.parse(localStorage.getItem("latihansoal-fiqh-attempts") || "[]");
      const combined = [
        ...(Array.isArray(adabHistory) ? adabHistory.map((record: CourseAttempt) => ({ course: "Adab", record, key: "adab" })) : []),
        ...(Array.isArray(qiraahHistory) ? qiraahHistory.map((record: CourseAttempt) => ({ course: "Qirā’ah", record, key: "qiraah" })) : []),
        ...(Array.isArray(fiqhHistory) ? fiqhHistory.map((record: CourseAttempt) => ({ course: "Fiqih", record, key: "fiqh" })) : []),
      ].sort((a, b) => new Date(b.record.submittedAt || 0).getTime() - new Date(a.record.submittedAt || 0).getTime());
      setCourseAttempts(combined);
    } catch { /* corrupted local data is ignored safely */ }
    finally { setThemeReady(true); }
  }, []);

  useEffect(() => {
    if (!themeReady) return;

    const root = document.documentElement;
    const deviceScheme = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      localStorage.setItem(THEME_KEY, JSON.stringify(themeSettings));
      const accent = ACCENTS[themeSettings.accent as Exclude<AccentName, "custom">] ?? ACCENTS.green;
      const custom = /^#[0-9a-fA-F]{6}$/.test(themeSettings.customHex) ? themeSettings.customHex : "#23694f";
      let activeColor = themeSettings.accent === "custom" ? custom : accent.color;

      // Ambil aksen perangkat hanya jika browser benar-benar mendukung system color AccentColor.
      if (themeSettings.mode === "device" && window.CSS?.supports?.("color", "AccentColor")) {
        const probe = document.createElement("span");
        probe.style.color = "AccentColor";
        probe.style.position = "absolute";
        probe.style.visibility = "hidden";
        document.body.appendChild(probe);
        const deviceColor = window.getComputedStyle(probe).color;
        probe.remove();
        if (deviceColor) activeColor = deviceColor;
      }

      root.style.setProperty("--green", activeColor);
      root.style.setProperty("--green-dark", `color-mix(in srgb, ${activeColor} 76%, #000)`);
      root.style.setProperty("--pale", `color-mix(in srgb, ${activeColor} 9%, white)`);

      // Device mengikuti aksen sekaligus skema terang/gelap milik perangkat.
      const isDark = themeSettings.mode === "dark" ||
        (themeSettings.mode === "device" && deviceScheme.matches);
      const contrast = Math.max(0, Math.min(100, themeSettings.contrast ?? 50));
      const pageTintStrength = 5 + contrast * 0.09;
      const pageTint = isDark
        ? `color-mix(in srgb, ${activeColor} ${pageTintStrength}%, #101116)`
        : `color-mix(in srgb, ${activeColor} ${pageTintStrength * 0.55}%, #ffffff)`;
      const surface = isDark
        ? `color-mix(in srgb, ${activeColor} 5%, #191a20)`
        : `color-mix(in srgb, ${activeColor} 1.5%, #ffffff)`;
      const surfaceRaised = isDark
        ? `color-mix(in srgb, ${activeColor} 8%, #22232b)`
        : `color-mix(in srgb, ${activeColor} 2.5%, #ffffff)`;
      const surfaceSoftStrength = 4 + contrast * 0.1;
      const surfaceSoft = isDark
        ? `color-mix(in srgb, ${activeColor} ${surfaceSoftStrength + 5}%, #292a33)`
        : `color-mix(in srgb, ${activeColor} ${surfaceSoftStrength}%, #ffffff)`;
      const borderColor = isDark
        ? `color-mix(in srgb, ${activeColor} 13%, #3b3d46)`
        : `color-mix(in srgb, ${activeColor} 12%, #e5e7eb)`;
      root.style.setProperty("--paper", pageTint);
      root.style.setProperty("--surface", surface);
      root.style.setProperty("--surface-raised", surfaceRaised);
      root.style.setProperty("--surface-soft", surfaceSoft);
      root.style.setProperty("--line", borderColor);
      root.dataset.theme = isDark ? "dark" : "light";
    };

    applyTheme();
    if (themeSettings.mode === "device") {
      deviceScheme.addEventListener("change", applyTheme);
      return () => deviceScheme.removeEventListener("change", applyTheme);
    }
  }, [themeSettings, themeReady]);

  const currentQuestion = questions[activeQuestion];
  const answeredCount = Object.values(answers).filter(Boolean).length;
  const latestAttempt = attempts[0] ?? null;
  const totalPoints = 100;

  function saveParticipant() {
    if (!participant.name.trim() || !participant.className.trim() || !participant.qism.trim()) return;
    localStorage.setItem(PROFILE_KEY, JSON.stringify(participant));
    setRegistered(true);
  }

  function startExam() {
    setAnswers({});
    setActiveQuestion(0);
    setSelectedAttempt(null);
    setShowFinish(false);
    setTab("exam");
  }

  function setAnswer(questionId: string, value: string) {
    setAnswers((previous) => ({ ...previous, [questionId]: value }));
  }

  function submitExam() {
    const review = questions.map((question) => {
      const selected = answers[question.id] ?? "";
      return { questionId: question.id, selected, correct: isCorrect(question, selected) };
    });
    const correct = review.filter((item) => item.correct).length;
    const result: Attempt = {
      id: String(Date.now()),
      course: "القرآن الكريم — المستوى الرابع",
      date: new Date().toLocaleString("id-ID"),
      score: correct * 2,
      correct,
      answers: review,
      participant,
    };
    const updated = [result, ...attempts];
    setAttempts(updated);
    localStorage.setItem(RESULTS_KEY, JSON.stringify(updated));
    setSelectedAttempt(result);
    setShowFinish(false);
    setTab("results");
  }

  function openAttempt(attempt: Attempt) {
    setSelectedAttempt(attempt);
    setTab("results");
  }

  function printAttempt(attempt: Attempt | null) {
    setSelectedAttempt(attempt);
    setTab("print");
    window.setTimeout(() => window.print(), 250);
  }

  function renderQuestion(question: Question, index: number) {
    const value = answers[question.id] ?? "";
    return (
      <div className="question-card" key={question.id}>
        <div className="question-meta"><span>السؤال {index + 1} من {questions.length}</span><span>Dars {question.dars}</span></div>
        <div className="question-type" dir="rtl">{question.type === "word-form" ? "المفرد والجمع" : question.type === "conjugation" ? "تصريف الأفعال مع الضمائر" : question.type === "fill-choice" ? "أكمل الفراغ من بنك الكلمات" : question.type === "fill" ? "أكمل الفراغ" : question.type === "true-false" ? "صحيح أم خطأ" : "اختر الإجابة الصحيحة"}</div>
        <h2 className="arabic-question" dir="rtl">{question.prompt}</h2>
        {question.type === "fill" ? (
          <label className="fill-answer" dir="rtl"><span>اكتب الإجابة هنا</span><input dir="rtl" value={value} onChange={(event) => setAnswer(question.id, event.target.value)} placeholder="اكتب إجابتك..." autoComplete="off" /></label>
        ) : (
          <div className="answer-options-wrap" dir="rtl">
            {question.type === "fill-choice" && <p className="word-bank-label">بنك الكلمات — اختر الكلمة المناسبة:</p>}
            <div className="answer-options">
            {(question.options ?? []).map((option, optionIndex) => (
              <button key={option} className={value === option ? "answer-option chosen" : "answer-option"} onClick={() => setAnswer(question.id, option)}>
                <span className="option-letter">{["أ","ب","ج","د"][optionIndex] ?? "•"}</span><span>{option}</span><span className="option-radio">{value === option ? "✓" : ""}</span>
              </button>
            ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!themeReady) {
    return (
      <main className="app-boot-screen" aria-busy="true" aria-label="Memuat LatihanSoal">
        <span className="app-boot-mark">ل</span>
      </main>
    );
  }

  if (!registered) {
    return (
      <main className="entry-screen">
        <section className="entry-card">
          <div className="brand-lockup"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></div>
          <p className="eyebrow">PORTAL LATIHAN & UJIAN</p>
          <h1>Mulai dengan<br/><em>mengenal peserta.</em></h1>
          <p className="muted">Lengkapi identitas singkat sebelum masuk ke ruang latihan.</p>
          <div className="entry-form">
            <label>Nama lengkap<input value={participant.name} onChange={(e) => setParticipant({ ...participant, name: e.target.value })} placeholder="Nama peserta"/></label>
            <label>Kelas<input value={participant.className} onChange={(e) => setParticipant({ ...participant, className: e.target.value })} placeholder="Contoh: المستوى الرابع"/></label>
            <label>Qism<input value={participant.qism} onChange={(e) => setParticipant({ ...participant, qism: e.target.value })} placeholder="Nama qism / jurusan"/></label>
            <button className="primary-button full" onClick={saveParticipant} disabled={!participant.name.trim() || !participant.className.trim() || !participant.qism.trim()}>Masuk ke portal <span>→</span></button>
          </div>
          <p className="entry-foot">Identitas dan riwayat tersimpan pada browser perangkat ini.</p>
        </section>
        <aside className="entry-decoration"><span>العِلْمُ نُورٌ</span><small>Belajar dengan terarah, mengukur dengan jujur.</small></aside>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand-lockup brand-button" onClick={() => setTab("home")}><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></button>
        <div className="topbar-actions">
          <button
            type="button"
            className="theme-toggle"
            aria-label={themeSettings.mode === "dark" ? "Aktifkan tema terang" : "Aktifkan tema gelap"}
            title={themeSettings.mode === "dark" ? "Tema terang" : "Tema gelap"}
            onClick={() => setThemeSettings((old) => ({ ...old, mode: old.mode === "dark" ? "light" : "dark" }))}
          >
            {themeSettings.mode === "dark"
              ? <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>
              : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.3A8.5 8.5 0 0 1 8.7 3.8 8.5 8.5 0 1 0 20.2 15.3Z"/></svg>}
          </button>
          <div className="profile-chip"><span className="avatar">{participant.name.charAt(0).toUpperCase()}</span><span>{participant.name}</span></div>
        </div>
      </header>

      <div className="page-content">
        {tab === "settings" && <section className="content-panel settings-panel">
          <p className="eyebrow">PREFERENSI APLIKASI</p><h1>Pengaturan</h1><p className="muted">Atur tampilan LatihanSoal sesuai kenyamananmu.</p>
          <div className="settings-group"><div><h2>Tema tampilan</h2><p>Pilih mode warna aplikasi.</p></div>
            <div className="theme-mode-grid">
              {([{id:"system",label:"System",detail:"Hijau bawaan"},{id:"device",label:"Device",detail:"Warna aksen perangkat"},{id:"light",label:"Light",detail:"Terang"},{id:"dark",label:"Dark",detail:"Gelap"}] as {id:ThemeMode;label:string;detail:string}[]).map((item)=><button key={item.id} className={themeSettings.mode===item.id?"theme-mode selected":"theme-mode"} onClick={()=>setThemeSettings((old)=>({...old,mode:item.id}))}><span className={`theme-preview ${item.id}`}><i/><i/><i/></span><strong>{item.label}</strong><small>{item.detail}</small></button>)}
            </div>
          </div>
          <div className="settings-group"><div><h2>Warna aksen</h2><p>Pilih warna utama untuk tombol, ikon, dan penanda aktif.</p></div>
            <div className="accent-list">{(Object.entries(ACCENTS) as [Exclude<AccentName, "custom">, typeof ACCENTS[Exclude<AccentName, "custom">]][]).map(([key,item])=><button key={key} className={themeSettings.accent===key?"accent-choice selected":"accent-choice"} onClick={()=>setThemeSettings((old)=>({...old,accent:key}))}><span style={{background:item.color}}/><small>{item.label}</small></button>)}</div>
          </div>
          <div className="settings-group hex-settings-group">
            <div><h2>Warna HEX khusus</h2><p>Pilih warna khusus melalui pemilih warna dan kode HEX.</p></div>
            <button type="button" className="hex-open-button" onClick={() => { setHexDraft(hexToHsl(themeSettings.customHex)); setShowHexModal(true); }}>
              <span className="hex-current-swatch" style={{ backgroundColor: /^#[0-9a-fA-F]{6}$/.test(themeSettings.customHex) ? themeSettings.customHex : "#23694f" }}/>
              <span><strong>Sesuaikan warna</strong><small>{themeSettings.accent === "custom" ? themeSettings.customHex.toUpperCase() : "Buka palet warna khusus"}</small></span>
              <span className="hex-open-arrow">›</span>
            </button>
          </div>
          <button className="text-button reset-theme" onClick={()=>setThemeSettings({mode:"system",accent:"green",customHex:"#23694f",contrast:50})}>Kembalikan tema bawaan</button>
          <p className="settings-footnote">Pengaturan tema tersimpan otomatis di browser perangkat ini.</p>
        </section>}

        {tab === "home" && <>
          <section className="welcome"><p className="eyebrow">RUANG BELAJAR DIGITAL</p><h1>Assalamu’alaikum,<br/><em>{participant.name.split(" ")[0]}.</em></h1><p className="muted">Siapkan diri, pahami materi, lalu uji pemahamanmu dengan tenang.</p></section>
          <section className="info-grid"><article><span className="info-icon">◷</span><h3>50 soal berurutan</h3><p>Kerjakan soal satu per satu. Kamu dapat berpindah nomor dan mengubah jawaban sebelum dikumpulkan.</p></article><article><span className="info-icon">✓</span><h3>Nilai otomatis</h3><p>Setiap jawaban benar bernilai 2 poin. Hasil dan koreksi tersimpan di riwayat.</p></article></section>
          <section className="recent-section"><div className="section-title"><div><p className="eyebrow">AKTIVITAS</p><h2>Latihan terakhir</h2></div><button className="text-button" onClick={() => setTab("results")}>Lihat semua →</button></div>
            {latestAttempt ? <button className="recent-item" onClick={() => openAttempt(latestAttempt)}><span className="recent-mark">ق</span><span><strong>{latestAttempt.course}</strong><small>{latestAttempt.date}</small></span><b>{latestAttempt.score}</b></button> : <p className="empty-state">Belum ada ujian yang diselesaikan.</p>}
          </section>
        </>}
        

        {tab === "courses" && <>
          <section className="welcome courses-welcome"><p className="eyebrow">PROGRAM PEMBELAJARAN</p><h1>Pilih <em>materi ujian.</em></h1><p className="muted">Pilih mata kuliah untuk melihat cakupan materi dan memulai ujian.</p></section>
          <section className="course-list-section">
            <div className="section-title course-list-heading"><div><p className="eyebrow">PROGRAM PEMBELAJARAN</p><h2>Materi kuliah</h2></div><span className="course-count">4 mata kuliah</span></div>
            <div className="course-card-grid">
              <button type="button" className="course-card course-card-link" onClick={() => setTab("course")} aria-label="Lihat detail mata kuliah Al-Qur'an">
                <span className="course-card-copy"><strong>Al-Qur’an</strong><small className="course-card-level" dir="rtl">القرآن الكريم <span>·</span> المستوى الرابع</small><span className="course-card-meta">15 Dars <i/> 50 Soal</span></span>
              </button>
              <Link className="course-card course-card-link adab-course-card" href="/adab" aria-label="Lihat detail mata kuliah Adab">
                <span className="course-card-copy"><strong>Adab</strong><small className="course-card-level" dir="rtl">الأدب <span>·</span> المستوى الرابع</small><span className="course-card-meta">4 Model Soal <i/> Tertulis & Hafalan</span></span>
              </Link>
              <Link className="course-card course-card-link qiraah-course-card" href="/qiraah" aria-label="Lihat detail mata kuliah Qiraah">
                <span className="course-card-copy"><strong>Qirā’ah</strong><small className="course-card-level" dir="rtl">القراءة <span>·</span> المستوى الرابع</small><span className="course-card-meta">4 Kelompok <i/> Pemahaman & Kosakata</span></span>
              </Link>
              <Link className="course-card course-card-link fiqh-course-card" href="/fiqh" aria-label="Lihat detail mata kuliah Fiqih">
                <span className="course-card-copy"><strong>Fiqih</strong><small className="course-card-level" dir="rtl">الفقه <span>·</span> المستوى الرابع</small><span className="course-card-meta">15 Dars <i/> 50 Soal</span></span>
              </Link>
            </div>
          </section>
        </>}

        {tab === "course" && <section className="content-panel course-detail-panel">
          <button type="button" className="back-button" onClick={() => setTab("courses")}>← Kembali ke daftar ujian</button>
          <div className="course-detail-hero">
            <p className="eyebrow">DETAIL MATA KULIAH</p>
            <h1>القرآن الكريم</h1>
            <p className="muted">Al-Qur’an · المستوى الرابع</p>
          </div>
          <div className="course-detail-stats">
            <div><strong>15</strong><span>Dars yang diuji</span></div>
            <div><strong>{questions.length}</strong><span>Jumlah soal</span></div>
            <div><strong>{totalPoints}</strong><span>Nilai maksimal</span></div>
          </div>
          <section className="course-detail-section">
            <h2>Cakupan materi</h2>
            <p className="muted">Ujian mencakup seluruh materi Dars 1 sampai Dars 15.</p>
            <div className="dars-range"><span>Dars 1</span><div><i/></div><span>Dars 15</span></div>
          </section>
          <section className="course-detail-section">
            <h2>Jenis soal</h2>
            <p className="muted">Terdapat enam bentuk soal dalam latihan ini.</p>
            <div className="question-type-grid">{QUESTION_TYPES.map(({type,label})=>{const count=questions.filter((question)=>question.type===type).length;return count>0?<div className="question-type-item" key={type}><span>{label}</span><strong>{count} soal</strong></div>:null;})}</div>
          </section>
          <section className="course-detail-section course-rules">
            <h2>Ketentuan ujian</h2>
            <ul>
              <li>Setiap jawaban benar bernilai 2 poin.</li>
              <li>Nilai maksimal yang dapat diperoleh adalah 100.</li>
              <li>Jawaban dapat diubah selama ujian belum dikumpulkan.</li>
              <li>Setelah selesai, nilai dan koreksi jawaban akan ditampilkan.</li>
            </ul>
          </section>
          <div className="course-start-area">
            <div><strong>Sudah siap mengerjakan?</strong><p>Pastikan kamu telah siap sebelum memulai ujian.</p></div>
            <button type="button" className="primary-button full" onClick={startExam}>Mulai ujian <span>→</span></button>
          </div>
        </section>}

        {tab === "exam" && <section className="exam-panel">
          <div className="exam-heading"><div><p className="eyebrow">RUANG UJIAN · القرآن الكريم</p><h1>Ujian المستوى الرابع</h1><p className="muted">Pilih jawaban paling tepat. Jawaban dapat diubah sebelum ujian dikumpulkan.</p></div><button className="exit-exam" onClick={() => setTab("home")}>Keluar</button></div>
          <div className="exam-progress"><div className="progress-copy"><span>Terjawab <b>{answeredCount}</b> dari {questions.length}</span><span>{Math.round(answeredCount / questions.length * 100)}%</span></div><div className="progress-track"><span style={{width:`${answeredCount / questions.length * 100}%`}}/></div></div>
          {currentQuestion && renderQuestion(currentQuestion, activeQuestion)}
          <div className="question-navigation"><button className="secondary-button" onClick={() => setActiveQuestion((n) => Math.max(0,n-1))} disabled={activeQuestion===0}>← Sebelumnya</button><span>{activeQuestion+1} / {questions.length}</span>{activeQuestion < questions.length-1 ? <button className="primary-button" onClick={() => setActiveQuestion((n) => Math.min(questions.length-1,n+1))}>Berikutnya →</button> : <button className="primary-button" onClick={() => setShowFinish(true)}>Kumpulkan ujian</button>}</div>
          <div className="question-jump"><p>Lompat ke nomor soal</p><div>{questions.map((question,index)=><button key={question.id} className={index===activeQuestion?"jump active":answers[question.id]?"jump answered":"jump"} onClick={()=>setActiveQuestion(index)}>{index+1}</button>)}</div></div>
        </section>}

        {tab === "results" && <section className="content-panel">
          <p className="eyebrow">REKAP HASIL</p><h1>Riwayat ujian</h1><p className="muted">Nilai dan koreksi dari ujian yang telah kamu selesaikan.</p>
          <>{selectedCourseAttempt ? <div className="result-detail">
            <button className="back-button" onClick={() => setSelectedCourseAttempt(null)}>← Kembali ke riwayat</button>
            <h2>Ujian {selectedCourseAttempt.course}</h2>
            <p className="muted">{selectedCourseAttempt.record.submittedAt ? new Date(selectedCourseAttempt.record.submittedAt).toLocaleString("id-ID") : "Tanggal tidak tersedia"}</p>
            {selectedCourseAttempt.key === "fiqh" ? (() => {
              const record = selectedCourseAttempt.record as CourseAttempt & { score?: number; correct?: number; total?: number; answers?: { questionId: string; selected: string; correct: boolean }[] };
              const total = record.total || FIQH_QUESTIONS.length;
              return <>
                <div className="score-circle"><strong>{record.score ?? 0}</strong><span>/100</span></div>
                <div className="adab-submitted-summary"><strong>{record.participant?.name || "Peserta"}</strong><span>{record.participant?.className || "Kelas tidak tersedia"} · {record.participant?.qism || "Qism tidak tersedia"}</span><span>{record.correct ?? 0} benar dari {total} soal · {record.status || "Dinilai otomatis"}</span></div>
                <button className="primary-button full no-print" onClick={() => window.print()}>Cetak hasil ujian Fiqih <span>↗</span></button>
                <h3>Rekap jawaban dan koreksi</h3>
                {(record.answers || []).map((answer, index) => {
                  const question = FIQH_QUESTIONS.find(item => item.id === answer.questionId);
                  if (!question) return null;
                  return <div className="review-row fiqh-review-row" key={answer.questionId}>
                    <span className={answer.correct ? "review-check good" : "review-check bad"}>{answer.correct ? "✓" : "×"}</span>
                    <div><strong>السؤال {index + 1} · الدرس {question.lesson} · {FIQH_LESSONS[question.lesson]}</strong>
                      <p className="review-arabic" dir="rtl">{question.prompt}</p>
                      <small>إجابتك: {answer.selected || "لم تجب"} · الإجابة الصحيحة: {question.answer}</small>
                      <em>{question.explanation}</em><small className="reference-note">المصدر: صفحة {question.page}</small>
                    </div>
                  </div>;
                })}
              </>;
            })() : <>
              <div className="adab-submitted-summary"><strong>{selectedCourseAttempt.record.participant?.name || "Peserta"}</strong><span>Status: {selectedCourseAttempt.record.status || "Jawaban tersimpan"}</span><span>Penilaian uraian dilakukan secara manual</span></div>
              <h3>Jawaban yang dikumpulkan</h3>
              <pre className="course-answer-review">{JSON.stringify(selectedCourseAttempt.record.answers ?? selectedCourseAttempt.record.data ?? {}, null, 2)}</pre>
            </>}
          </div> : selectedAttempt ? <div className="result-detail">
            <button className="back-button" onClick={() => setSelectedAttempt(null)}>← Kembali ke riwayat</button>
            <div className="score-circle"><strong>{selectedAttempt.score}</strong><span>/100</span></div><h2>{selectedAttempt.course}</h2><p className="muted">{selectedAttempt.date}</p>
            <div className="score-stats"><div><strong>{selectedAttempt.correct}</strong><span>Benar</span></div><div><strong>{50-selectedAttempt.correct}</strong><span>Salah / kosong</span></div><div><strong>50</strong><span>Total</span></div></div>
            <button className="primary-button full" onClick={() => printAttempt(selectedAttempt)}>Cetak sertifikat PDF <span>↗</span></button>
            <h3>Koreksi jawaban</h3>
            {selectedAttempt.answers.map((answer,index)=>{const question=questions.find((item)=>item.id===answer.questionId);return <div className="review-row" key={answer.questionId}><span className={answer.correct?"review-check good":"review-check bad"}>{answer.correct?"✓":"×"}</span><div><strong>السؤال {index+1} · Dars {question?.dars}</strong><p className="review-arabic" dir="rtl">{question?.prompt}</p><small>إجابتك: {answer.selected||"لم تجب"} · الإجابة الصحيحة: {question?.answer}</small><em>{question?.explanation}</em><small className="reference-note">المصدر: {question?.reference}</small></div></div>;})}
          </div> : attempts.length || courseAttempts.length ? <div className="history-list">
            {courseAttempts.map((item,index)=><button className="history-item" key={item.key+"-"+index} onClick={()=>{setSelectedAttempt(null);setSelectedCourseAttempt(item);}}><span className="history-icon">{item.key==="adab"?"أ":"ق"}</span><span><strong>{item.course}</strong><small>{item.record.submittedAt ? new Date(item.record.submittedAt).toLocaleString("id-ID") : "Tanggal tidak tersedia"} · {item.record.status || "Jawaban tersimpan"}</small></span><b>›</b></button>)}
            {attempts.map((attempt)=><button className="history-item" key={attempt.id} onClick={()=>{setSelectedCourseAttempt(null);openAttempt(attempt);}}><span className="history-icon">ق</span><span><strong>{attempt.course}</strong><small>{attempt.date} · {attempt.correct}/50 benar</small></span><b>{attempt.score}<small>/100</small></b></button>)}
          </div> : <div className="empty-banner"><span>▤</span><div><strong>Belum ada hasil</strong><p>Riwayat nilai akan muncul setelah kamu menyelesaikan ujian.</p></div></div>}
        </> </section>}

        {tab === "print" && <section className="content-panel print-panel">
          <div className="certificate" id="certificate">
            <div className="certificate-frame">
              <div className="certificate-brand"><span className="brand-symbol">ل</span><div><strong>LatihanSoal</strong><small>PORTAL LATIHAN & UJIAN</small></div></div>
              <p className="certificate-kicker">شهادة إتمام الاختبار</p><h1>SERTIFIKAT PENYELESAIAN UJIAN</h1>
              <p className="certificate-sub">Diberikan kepada</p><h2>{(selectedAttempt ?? latestAttempt)?.participant.name ?? participant.name}</h2>
              <p className="certificate-body">Atas partisipasi dan penyelesaian ujian mata kuliah</p><h3>القرآن الكريم — المستوى الرابع</h3>
              <div className="certificate-score"><span>Nilai</span><strong>{(selectedAttempt ?? latestAttempt)?.score ?? "—"}<small> / 100</small></strong></div>
              <div className="certificate-details"><div><span>Kelas</span><strong>{(selectedAttempt ?? latestAttempt)?.participant.className ?? participant.className}</strong></div><div><span>Qism</span><strong>{(selectedAttempt ?? latestAttempt)?.participant.qism ?? participant.qism}</strong></div><div><span>Jawaban benar</span><strong>{(selectedAttempt ?? latestAttempt)?.correct ?? "—"} / 50</strong></div><div><span>Tanggal</span><strong>{(selectedAttempt ?? latestAttempt)?.date ?? "—"}</strong></div></div>
              <div className="certificate-footer"><div><span>Pengajar / Penguji</span><i/></div><div><span>Tanda tangan</span><i/></div></div>
              <p className="certificate-id">Dokumen hasil ujian · LatihanSoal</p>
            </div>
          </div>
          <p className="muted">Gunakan fitur cetak browser, lalu pilih “Save as PDF” untuk menyimpan sertifikat.</p>
          <button className="primary-button full no-print" onClick={()=>window.print()} disabled={!latestAttempt}>Cetak / Simpan sertifikat PDF <span>↗</span></button>
          {!latestAttempt && <p className="locked-note">Sertifikat akan tersedia setelah ujian selesai.</p>}
        </section>}
      </div>

      {showHexModal && (
        <div className="modal-backdrop hex-modal-backdrop" role="presentation" onClick={() => setShowHexModal(false)}>
          <section className="hex-modal" role="dialog" aria-modal="true" aria-labelledby="hex-modal-title" onClick={(event) => event.stopPropagation()}>
            <div className="hex-modal-heading">
              <div><p className="eyebrow">KUSTOMISASI TAMPILAN</p><h2 id="hex-modal-title">Warna HEX khusus</h2><p className="muted">Pilih warna atau masukkan kode HEX.</p></div>
              <button type="button" className="hex-modal-close" aria-label="Tutup" onClick={() => setShowHexModal(false)}>×</button>
            </div>
            <div className="hex-modal-preview"><span style={{ backgroundColor: /^#[0-9a-fA-F]{6}$/.test(themeSettings.customHex) ? themeSettings.customHex : "#23694f" }}/><div><small>Warna terpilih</small><strong>{themeSettings.customHex.toUpperCase()}</strong><small>Pratinjau aksen dan intensitas tema</small></div></div>
            <p className="hex-modal-label">Warna rekomendasi</p>
            <div className="hex-palette" aria-label="Palet warna cepat">{["#2563EB","#7C3AED","#DB2777","#E11D48","#EA580C","#CA8A04","#16A34A","#0D9488","#0891B2","#475569"].map((color)=><button key={color} type="button" aria-label={`Gunakan warna ${color}`} title={color} className={themeSettings.accent==="custom" && themeSettings.customHex.toLowerCase()===color.toLowerCase()?"hex-swatch selected":"hex-swatch"} style={{backgroundColor:color}} onClick={()=>{const next=hexToHsl(color);setHexDraft(next);setThemeSettings((old)=>({...old,accent:"custom",customHex:color}));}}/>)}</div>
            <div className="hex-advanced-controls">
              <div className="hex-slider-heading"><span>Rona warna</span><strong>{hexDraft.h}°</strong></div>
              <input aria-label="Rona warna" className="hex-hue-slider" type="range" min="0" max="359" value={hexDraft.h} onChange={(e)=>{const next={...hexDraft,h:Number(e.target.value)};setHexDraft(next);setThemeSettings((old)=>({...old,accent:"custom",customHex:hslToHex(next.h,next.s,next.l)}));}}/>
              <div className="hex-slider-heading"><span>Intensitas warna</span><strong>{hexDraft.s}%</strong></div>
              <input aria-label="Intensitas warna" className="hex-saturation-slider" type="range" min="0" max="100" value={hexDraft.s} onChange={(e)=>{const next={...hexDraft,s:Number(e.target.value)};setHexDraft(next);setThemeSettings((old)=>({...old,accent:"custom",customHex:hslToHex(next.h,next.s,next.l)}));}}/>
              <div className="hex-slider-heading"><span>Kecerahan</span><strong>{hexDraft.l}%</strong></div>
              <input aria-label="Kecerahan warna" className="hex-lightness-slider" type="range" min="10" max="90" value={hexDraft.l} onChange={(e)=>{const next={...hexDraft,l:Number(e.target.value)};setHexDraft(next);setThemeSettings((old)=>({...old,accent:"custom",customHex:hslToHex(next.h,next.s,next.l)}));}}/>
              <div className="hex-slider-heading"><span>Kontras tampilan</span><strong>{themeSettings.contrast}%</strong></div>
              <input aria-label="Kontras tampilan" className="hex-contrast-slider" type="range" min="0" max="100" value={themeSettings.contrast} onChange={(e)=>setThemeSettings((old)=>({...old,contrast:Number(e.target.value)}))}/>
              <div className="hue-range-labels"><span>Lembut</span><span>Tegas</span></div>
              <div className="hex-modal-controls">
                <label className="hex-code-label">Kode HEX<input aria-label="Kode HEX" className="hex-input" value={themeSettings.customHex} maxLength={7} onChange={(e)=>{const value=e.target.value;setThemeSettings((old)=>({...old,accent:"custom",customHex:value}));if(/^#[0-9a-fA-F]{6}$/.test(value))setHexDraft(hexToHsl(value));}} placeholder="#23694F"/></label>
                <div className="hex-color-preview-chip"><span style={{background:themeSettings.customHex}}/><small>Warna aksen aktif</small></div>
              </div>
            </div>
            {themeSettings.accent==="custom" && !/^#[0-9a-fA-F]{6}$/.test(themeSettings.customHex) && <small className="hex-error">Gunakan format HEX 6 digit, misalnya #2563EB.</small>}
            <div className="hex-modal-actions"><button type="button" className="secondary-button" onClick={() => setShowHexModal(false)}>Batal</button><button type="button" className="primary-button" disabled={!/^#[0-9a-fA-F]{6}$/.test(themeSettings.customHex)} onClick={() => { setThemeSettings((old)=>({...old,accent:"custom"})); setShowHexModal(false); }}>Terapkan warna</button></div>
          </section>
        </div>
      )}
      <nav className="bottom-nav" aria-label="Navigasi utama">
        {([{id:"home",label:"Home"},{id:"exam",label:"Ujian"},{id:"results",label:"Hasil"},{id:"print",label:"Sertifikat"},{id:"settings",label:"Pengaturan"}] as {id:Exclude<Tab,"course">;label:string}[]).map((item)=><button key={item.id} className={tab===item.id || (item.id==="exam" && tab==="courses")?"nav-item active":"nav-item"} onClick={()=>{if(item.id==="exam") setTab("courses"); else {setTab(item.id);if(item.id==="print")setSelectedAttempt(latestAttempt);}}}><span><NavIcon name={item.id}/></span><small>{item.label}</small></button>)}
      </nav>

      {showFinish && <div className="modal-backdrop"><div className="completion-modal"><span className="completion-icon">✓</span><p className="eyebrow">KONFIRMASI</p><h2>Kumpulkan ujian?</h2><p>{answeredCount} dari 50 soal sudah dijawab. Soal yang belum dijawab akan dihitung salah.</p><button className="primary-button full" onClick={submitExam}>Ya, kumpulkan ujian</button><button className="secondary-button full" onClick={()=>setShowFinish(false)}>Kembali mengerjakan</button></div></div>}
    </main>
  );
}
