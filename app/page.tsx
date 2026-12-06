"use client";

import { useEffect, useMemo, useState } from "react";
import { questions } from "@/lib/questions";

type Participant = { name: string; className: string; qism: string };
type Answer = { questionId: string; selected: string; correct: boolean };
type Attempt = { id: string; course: string; date: string; score: number; correct: number; answers: Answer[]; participant: Participant };
type Tab = "home" | "exam" | "results" | "print";

const STORAGE_PROFILE = "latihansoal-participant";
const STORAGE_RESULTS = "latihansoal-results";

export default function HomePage() {
  const [participant, setParticipant] = useState<Participant>({ name: "", className: "", qism: "" });
  const [registered, setRegistered] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);
  const [selectedAttempt, setSelectedAttempt] = useState<Attempt | null>(null);

  useEffect(() => {
    const savedProfile = localStorage.getItem(STORAGE_PROFILE);
    const savedResults = localStorage.getItem(STORAGE_RESULTS);
    if (savedProfile) {
      try { setParticipant(JSON.parse(savedProfile)); setRegistered(true); } catch {}
    }
    if (savedResults) {
      try { setAttempts(JSON.parse(savedResults)); } catch {}
    }
  }, []);

  const answeredCount = Object.keys(answers).length;
  const current = questions[activeQuestion];
  const hasQuestions = questions.length > 0;

  function register() {
    if (!participant.name.trim() || !participant.className.trim() || !participant.qism.trim()) return;
    localStorage.setItem(STORAGE_PROFILE, JSON.stringify(participant));
    setRegistered(true);
  }

  function startExam() {
    if (!hasQuestions) return;
    setAnswers({});
    setActiveQuestion(0);
    setFinished(false);
    setSelectedAttempt(null);
    setTab("exam");
  }

  function finishExam() {
    const review = questions.map((question) => {
      const selected = answers[question.id] ?? "";
      return { questionId: question.id, selected, correct: selected === question.answer };
    });
    const correct = review.filter((item) => item.correct).length;
    const result: Attempt = {
      id: String(Date.now()),
      course: "القرآن الكريم — المستوى الرابع",
      date: new Date().toLocaleString("id-ID"),
      score: Math.round((correct / questions.length) * 100),
      correct,
      answers: review,
      participant,
    };
    const updated = [result, ...attempts];
    setAttempts(updated);
    localStorage.setItem(STORAGE_RESULTS, JSON.stringify(updated));
    setSelectedAttempt(result);
    setFinished(true);
  }

  function openAttempt(attempt: Attempt) {
    setSelectedAttempt(attempt);
    setTab("results");
  }

  if (!registered) {
    return (
      <main className="entry-screen">
        <div className="entry-card">
          <div className="brand-lockup"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></div>
          <p className="eyebrow">PORTAL LATIHAN & UJIAN</p>
          <h1>Mulai dengan<br /><em>mengenal peserta.</em></h1>
          <p className="muted intro-text">Lengkapi identitas singkat sebelum masuk ke ruang latihan.</p>
          <div className="entry-form">
            <label>Nama lengkap<input value={participant.name} onChange={(e) => setParticipant({ ...participant, name: e.target.value })} placeholder="Nama peserta" /></label>
            <label>Kelas<input value={participant.className} onChange={(e) => setParticipant({ ...participant, className: e.target.value })} placeholder="Contoh: المستوى الرابع" /></label>
            <label>Qism<input value={participant.qism} onChange={(e) => setParticipant({ ...participant, qism: e.target.value })} placeholder="Nama qism / jurusan" /></label>
            <button className="primary-button full" onClick={register} disabled={!participant.name.trim() || !participant.className.trim() || !participant.qism.trim()}>Masuk ke portal <span>→</span></button>
          </div>
          <p className="entry-foot">Data peserta disimpan pada browser perangkat ini.</p>
        </div>
        <div className="entry-decoration"><span>العِلْمُ نُورٌ</span><small>Belajar dengan terarah, mengukur dengan jujur.</small></div>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand-lockup" href="#" onClick={(e) => { e.preventDefault(); setTab("home"); }}><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></a>
        <div className="profile-chip"><span className="avatar">{participant.name.charAt(0).toUpperCase()}</span><span>{participant.name}</span></div>
      </header>

      <div className="page-content">
        {tab === "home" && <>
          <section className="welcome">
            <p className="eyebrow">RUANG BELAJAR DIGITAL</p>
            <h1>Assalamu’alaikum,<br /><em>{participant.name.split(" ")[0]}.</em></h1>
            <p className="muted">Siapkan diri, pahami materi, lalu uji pemahamanmu dengan tenang.</p>
          </section>
          <section className="course-card">
            <div className="course-top"><span className="course-icon">ق</span><span className="course-label">MATA KULIAH PERTAMA</span><span className="course-status">SEDANG DISIAPKAN</span></div>
            <h2>القرآن الكريم</h2>
            <p className="course-subtitle">Al-Qur’an · المستوى الرابع</p>
            <div className="course-stats"><div><strong>15</strong><span>Dars</span></div><div><strong>50</strong><span>Soal rencana</span></div><div><strong>100</strong><span>Nilai maksimal</span></div></div>
            <div className="course-progress"><span /></div>
            <p className="course-note">Materi Dars 1–15 akan menjadi dasar penyusunan soal.</p>
            <button className="primary-button full" onClick={() => setTab("exam")} disabled={!hasQuestions}>Masuk ruang ujian <span>→</span></button>
            {!hasQuestions && <p className="locked-note">Ruang ujian akan dibuka setelah PDF materi diperiksa dan 50 soal disusun.</p>}
          </section>
          <section className="info-grid"><article><span className="info-icon">◷</span><h3>Kerjakan bertahap</h3><p>Jawab soal dengan teliti dan periksa kembali sebelum dikumpulkan.</p></article><article><span className="info-icon">✓</span><h3>Hasil otomatis</h3><p>Nilai dan pembahasan tersimpan pada riwayat browser ini.</p></article></section>
          <section className="recent-section"><div className="section-title"><div><p className="eyebrow">AKTIVITAS</p><h2>Latihan terakhir</h2></div><button className="text-button" onClick={() => setTab("results")}>Lihat semua →</button></div>
            {attempts.length ? <button className="recent-item" onClick={() => openAttempt(attempts[0])}><span className="recent-mark">ق</span><span><strong>{attempts[0].course}</strong><small>{attempts[0].date}</small></span><b>{attempts[0].score}</b></button> : <p className="empty-state">Belum ada ujian yang diselesaikan.</p>}
          </section>
        </>}

        {tab === "exam" && <section className="content-panel">
          <p className="eyebrow">RUANG UJIAN</p><h1>Daftar latihan</h1><p className="muted">Pilih materi yang tersedia untuk memulai latihan.</p>
          <article className="lesson-card"><div className="lesson-number">01</div><div className="lesson-info"><strong>القرآن الكريم</strong><span>المستوى الرابع · Dars 1–15</span><small>50 soal · Pilihan ganda dan variasi soal lainnya</small></div><span className="status-tag">Menunggu materi</span></article>
          <div className="empty-banner"><span>✦</span><div><strong>Soal sedang disiapkan</strong><p>Unggah PDF materi kuliah agar soal dapat disusun sesuai isi Dars 1–15, tanpa menambahkan materi di luar sumber.</p></div></div>
          <button className="primary-button full" disabled={!hasQuestions} onClick={startExam}>Mulai ujian <span>→</span></button>
        </section>}

        {tab === "results" && <section className="content-panel">
          <p className="eyebrow">REKAP HASIL</p><h1>Riwayat ujian</h1><p className="muted">Nilai dan koreksi dari ujian yang telah kamu selesaikan.</p>
          {selectedAttempt ? <div className="result-detail"><button className="back-button" onClick={() => setSelectedAttempt(null)}>← Kembali ke riwayat</button><div className="score-circle"><strong>{selectedAttempt.score}</strong><span>/100</span></div><h2>{selectedAttempt.course}</h2><p className="muted">{selectedAttempt.date}</p><div className="score-stats"><div><strong>{selectedAttempt.correct}</strong><span>Benar</span></div><div><strong>{selectedAttempt.answers.length - selectedAttempt.correct}</strong><span>Salah</span></div><div><strong>{selectedAttempt.answers.length}</strong><span>Total</span></div></div>
            <h3>Koreksi jawaban</h3>{selectedAttempt.answers.map((answer, index) => { const question = questions.find((item) => item.id === answer.questionId); return <div className="review-row" key={answer.questionId}><span className={answer.correct ? "review-check good" : "review-check bad"}>{answer.correct ? "✓" : "×"}</span><div><strong>Soal {index + 1}</strong><p>{question?.prompt ?? "Soal tidak tersedia pada versi data saat ini."}</p><small>Jawabanmu: {answer.selected || "Tidak dijawab"} · Kunci: {question?.answer ?? "—"}</small></div></div>; })}</div> :
          attempts.length ? <div className="history-list">{attempts.map((attempt) => <button className="history-item" key={attempt.id} onClick={() => openAttempt(attempt)}><span className="history-icon">ق</span><span><strong>{attempt.course}</strong><small>{attempt.date} · {attempt.correct}/{attempt.answers.length} benar</small></span><b>{attempt.score}<small>/100</small></b></button>)}</div> : <div className="empty-banner"><span>▤</span><div><strong>Belum ada hasil</strong><p>Riwayat nilai akan muncul di sini setelah kamu menyelesaikan ujian pertama.</p></div></div>}
        </section>}

        {tab === "print" && <section className="content-panel print-panel">
          <p className="eyebrow">DOKUMEN HASIL</p><h1>Cetak hasil ujian</h1><p className="muted">Simpan rekap nilai sebagai PDF atau cetak melalui perangkat yang digunakan.</p>
          <div className="print-preview"><div className="preview-head"><span className="brand-symbol">ل</span><div><strong>LatihanSoal</strong><small>LEMBAR HASIL UJIAN</small></div></div><div className="preview-line" /><p>Nama peserta <strong>{participant.name}</strong></p><p>Kelas <strong>{participant.className}</strong></p><p>Qism <strong>{participant.qism}</strong></p><div className="preview-line" /><p>Total ujian selesai <strong>{attempts.length}</strong></p><p>Nilai terakhir <strong>{attempts.length ? attempts[0].score + " / 100" : "—"}</strong></p><small className="preview-foot">Dokumen ini dapat dicetak setelah hasil ujian tersedia.</small></div>
          <ol className="print-steps"><li>Buka menu <b>Hasil</b> untuk memilih ujian.</li><li>Periksa nilai dan koreksi jawaban.</li><li>Tekan tombol cetak di bawah, lalu pilih “Save as PDF”.</li></ol>
          <button className="primary-button full" onClick={() => window.print()} disabled={!attempts.length}>Cetak / Simpan PDF <span>↗</span></button>
          {!attempts.length && <p className="locked-note">Belum ada hasil yang dapat dicetak.</p>}
        </section>}
      </div>

      <nav className="bottom-nav" aria-label="Navigasi utama">
        {([{ id: "home", icon: "⌂", label: "Home" }, { id: "exam", icon: "▤", label: "Ujian" }, { id: "results", icon: "◷", label: "Hasil" }, { id: "print", icon: "▧", label: "Cetak" }] as {id:Tab;icon:string;label:string}[]).map((item) => <button key={item.id} className={tab === item.id ? "nav-item active" : "nav-item"} onClick={() => { setTab(item.id); setSelectedAttempt(null); }}><span>{item.icon}</span><small>{item.label}</small></button>)}
      </nav>

      {tab === "exam" && finished && selectedAttempt && <div className="modal-backdrop"><div className="completion-modal"><span className="completion-icon">✓</span><p className="eyebrow">UJIAN SELESAI</p><h2>Hasil latihanmu</h2><strong className="final-score">{selectedAttempt.score}<small>/100</small></strong><p>{selectedAttempt.correct} jawaban benar dari {selectedAttempt.answers.length} soal.</p><button className="primary-button full" onClick={() => { setTab("results"); setSelectedAttempt(selectedAttempt); }}>Lihat koreksi</button></div></div>}
    </main>
  );
}
