"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ADAB_70_QUESTIONS, type Adab70Question } from "../../../../lib/adab-70-questions";

type Participant = { name: string; className: string; qism: string };
type ExamQuestion = Adab70Question & { correctAnswer: string };
type SavedDraft = { answers: Record<string,string>; active: number };

const DRAFT_KEY = "latihansoal-adab-70-draft-v1";
const HISTORY_KEY = "latihansoal-adab-attempts";

function shuffledQuestions(): ExamQuestion[] {
  return ADAB_70_QUESTIONS.map((question) => {
    const options = [...question.options];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { ...question, options, correctAnswer: question.answer };
  });
}

export default function Adab70ExamPage() {
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string,string>>({});
  const [active, setActive] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [savedAt, setSavedAt] = useState("");

  useEffect(() => {
    try {
      const profile = localStorage.getItem("latihansoal-participant");
      if (profile) setParticipant(JSON.parse(profile));
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SavedDraft;
        setQuestions(shuffledQuestions());
        setAnswers(parsed.answers || {});
        setActive(Math.max(0, Math.min(ADAB_70_QUESTIONS.length - 1, parsed.active || 0)));
      } else setQuestions(shuffledQuestions());
    } catch { setQuestions(shuffledQuestions()); }
  }, []);

  useEffect(() => {
    if (!questions.length || submitted) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ answers, active }));
      setSavedAt(new Date().toLocaleTimeString("id-ID", {hour:"2-digit",minute:"2-digit"}));
    } catch { /* local storage may be unavailable */ }
  }, [answers, active, questions, submitted]);

  const current = questions[active];
  const answered = useMemo(() => Object.values(answers).filter(Boolean).length, [answers]);
  const correctCount = useMemo(() => questions.reduce((total, question) => total + (answers[question.id] === question.correctAnswer ? 1 : 0), 0), [answers, questions]);

  function submit() {
    const review = questions.map((question) => ({
      questionId: question.id,
      selected: answers[question.id] || "",
      correct: answers[question.id] === question.correctAnswer,
    }));
    const correct = review.filter((item) => item.correct).length;
    const record = {
      id: `adab70-${Date.now()}`,
      variant: "70-soal",
      packageTitle: "Adab — 70 Soal Pilihan Ganda",
      participant,
      submittedAt: new Date().toISOString(),
      status: "Dinilai otomatis",
      score: correct,
      correct,
      total: questions.length,
      answers: review,
    };
    try {
      const previous = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      localStorage.setItem(HISTORY_KEY, JSON.stringify([record, ...(Array.isArray(previous) ? previous : [])]));
      localStorage.removeItem(DRAFT_KEY);
    } catch { /* keep the submitted result visible */ }
    setSubmitted(true);
    setConfirm(false);
  }

  if (!questions.length) return <main className="app-boot-screen" aria-busy="true"><span className="app-boot-mark">ل</span></main>;

  if (submitted) return (
    <main className="app-shell"><header className="topbar"><Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link></header>
      <div className="page-content"><section className="content-panel adab-submitted adab-70-submitted">
        <span className="completion-icon">✓</span><p className="eyebrow">HASIL UJIAN ADAB · 70 SOAL</p><h1>Ujian berhasil dikumpulkan.</h1>
        <div className="score-circle"><strong>{correctCount}</strong><span>/70</span></div>
        <div className="adab-submitted-summary"><strong>{participant?.name || "Peserta"}</strong><span>{correctCount} benar · {70-correctCount} salah atau kosong</span><span>Nilai: {correctCount} dari 70</span></div>
        <Link className="primary-button full" href="/?tab=results">Lihat riwayat dan koreksi <span>→</span></Link>
        <Link className="back-button" href="/adab">Kembali ke paket Adab</Link>
      </section></div>
    </main>
  );

  return (
    <main className="app-shell">
      <header className="topbar"><Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link><div className="topbar-actions"><span className="muted">{participant?.name || "Peserta"}</span></div></header>
      <div className="page-content"><section className="exam-panel adab-exam-panel adab-70-exam">
        <Link className="back-button" href="/adab/70-soal">← Kembali ke detail paket</Link>
        <div className="exam-heading"><div><p className="eyebrow">UJIAN ADAB · PAKET 70 SOAL</p><h1 dir="rtl">اختبار الأدب العربي</h1><p className="muted">Pilih satu jawaban yang paling tepat. Jawaban tersimpan otomatis.</p></div></div>
        <div className="exam-progress"><div className="progress-copy"><span>Terjawab <b>{answered}</b> dari 70 soal</span><span>{Math.round(answered/70*100)}%</span></div><div className="progress-track"><span style={{width:`${answered/70*100}%`}}/></div></div>
        <div className="adab-70-question-card" dir="rtl">
          <div className="question-meta"><span>السؤال {active+1} من 70</span><span>ADAB · 70 SOAL</span></div>
          <h2>{current.prompt}</h2>
          <div className="adab-70-options">{current.options.map((option,index)=><button type="button" key={option} className={answers[current.id]===option?"adab-70-option chosen":"adab-70-option"} onClick={()=>setAnswers(old=>({...old,[current.id]:option}))}><span>{["أ","ب","ج","د"][index]}</span><strong>{option}</strong><i>{answers[current.id]===option?"✓":""}</i></button>)}</div>
        </div>
        <div className="adab-70-controls"><button className="secondary-button" disabled={active===0} onClick={()=>setActive(value=>Math.max(0,value-1))}>السابق · Sebelumnya</button><span>{active+1} / 70</span><button className="primary-button" disabled={active===69} onClick={()=>setActive(value=>Math.min(69,value+1))}>Berikutnya · التالي</button></div>
        <section className="adab-70-jump"><div className="section-title"><h2>Lompat ke nomor soal</h2><small>{savedAt ? `Tersimpan pukul ${savedAt}` : "Menyimpan jawaban..."}</small></div><div>{questions.map((question,index)=><button type="button" key={question.id} className={index===active?"active":answers[question.id]?"answered":""} onClick={()=>setActive(index)}>{index+1}</button>)}</div></section>
        <button type="button" className="primary-button full adab-70-submit" onClick={()=>setConfirm(true)}>Kumpulkan ujian</button>
      </section></div>
      {confirm && <div className="modal-backdrop"><section className="completion-modal" role="dialog" aria-modal="true" aria-labelledby="adab70-confirm-title"><span className="completion-icon">✓</span><p className="eyebrow">KONFIRMASI PENGUMPULAN</p><h2 id="adab70-confirm-title">Kumpulkan ujian sekarang?</h2><p>{answered} dari 70 soal sudah dijawab. Soal yang belum dijawab akan dihitung salah.</p><div className="adab-70-confirm-actions"><button className="secondary-button" onClick={()=>setConfirm(false)}>Periksa lagi</button><button className="primary-button" onClick={submit}>Ya, kumpulkan</button></div></section></div>}
    </main>
  );
}
