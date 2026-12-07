"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FIQH_QUESTIONS, FIQH_LESSONS, type FiqhQuestion } from "../../../lib/fiqh-questions";

type Participant = { name: string; className: string; qism: string };
type Draft = { answers: Record<string, string>; index: number };
const DRAFT_KEY = "latihansoal-fiqh-draft-v1";
const HISTORY_KEY = "latihansoal-fiqh-attempts";
const LETTERS = ["أ", "ب", "ج", "د"];

function shuffledOptions(question: FiqhQuestion) {
  const result = question.options.map((text, index) => ({ text, correct: index === 0 }));
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default function FiqhExamPage() {
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [options, setOptions] = useState<Record<string, { text: string; correct: boolean }[]>>({});
  const [showFinish, setShowFinish] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [savedAt, setSavedAt] = useState("");

  useEffect(() => {
    try {
      const profile = localStorage.getItem("latihansoal-participant");
      if (profile) setParticipant(JSON.parse(profile));
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) {
        const parsed: Draft = JSON.parse(draft);
        setAnswers(parsed.answers || {});
        setIndex(Math.min(Math.max(parsed.index || 0, 0), FIQH_QUESTIONS.length - 1));
      }
    } catch { /* ignore invalid local data */ }
    setOptions(Object.fromEntries(FIQH_QUESTIONS.map(q => [q.id, shuffledOptions(q)])));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || submitted) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ answers, index }));
      setSavedAt(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }));
    } catch { /* storage may be unavailable */ }
  }, [answers, index, submitted, ready]);

  const current = FIQH_QUESTIONS[index];
  const answeredCount = useMemo(() => Object.values(answers).filter(Boolean).length, [answers]);
  const answered = (questionId: string) => Boolean(answers[questionId]);

  const submit = () => {
    const review = FIQH_QUESTIONS.map(question => {
      const selected = answers[question.id] || "";
      return { questionId: question.id, selected, correct: selected === question.answer };
    });
    const correct = review.filter(item => item.correct).length;
    const record = {
      id: String(Date.now()),
      course: "الفقه — المستوى الرابع",
      participant,
      answers: review,
      correct,
      score: correct * 2,
      total: FIQH_QUESTIONS.length,
      submittedAt: new Date().toISOString(),
      status: "Dinilai otomatis",
    };
    try {
      const previous = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      localStorage.setItem(HISTORY_KEY, JSON.stringify([record, ...previous]));
      localStorage.removeItem(DRAFT_KEY);
    } catch { /* show completion even if storage is blocked */ }
    setSubmitted(true);
    setShowFinish(false);
    window.location.href = "/?tab=results";
  };

  if (!participant) {
    return <main className="app-shell"><div className="page-content"><section className="content-panel"><h1>Identitas peserta belum tersedia</h1><p className="muted">Masuk melalui halaman utama DarsExam terlebih dahulu agar hasil ujian tercatat pada profil peserta.</p><Link className="primary-button full adab-link-button" href="/">Kembali ke halaman utama</Link></section></div></main>;
  }

  return (
    <main className="app-shell">
      <header className="topbar"><Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link><div className="profile-chip">{participant.name}</div></header>
      <div className="page-content">
        <section className="exam-panel adab-exam-panel fiqh-exam-panel">
          <Link className="back-button" href="/fiqh">← Kembali ke detail Fiqih</Link>
          <div className="exam-heading adab-exam-heading"><div><p className="eyebrow">RUANG UJIAN · الفقه</p><h1 dir="rtl">اختبار الفقه — المستوى الرابع</h1><p className="muted">50 سؤالاً من دروس الفقه. Pilih satu jawaban yang paling tepat.</p></div></div>
          <div className="exam-progress"><div className="progress-copy"><span>Terjawab <b>{answeredCount}</b> dari {FIQH_QUESTIONS.length}</span><span>{Math.round(answeredCount / FIQH_QUESTIONS.length * 100)}%</span></div><div className="progress-track"><span style={{ width: `${answeredCount / FIQH_QUESTIONS.length * 100}%` }} /></div></div>
          {current && <section className="question-card fiqh-question-card">
            <div className="question-meta"><span>السؤال {index + 1} من {FIQH_QUESTIONS.length}</span><span>الدرس {current.lesson} · {FIQH_LESSONS[current.lesson]}</span></div>
            <h2 className="arabic-question" dir="rtl">{current.prompt}</h2>
            <div className="answer-options" dir="rtl">
              {(options[current.id] || current.options.map((text, i) => ({ text, correct: i === 0 }))).map((option, optionIndex) => (
                <button type="button" key={option.text} className={answers[current.id] === option.text ? "answer-option chosen" : "answer-option"} onClick={() => setAnswers(old => ({ ...old, [current.id]: option.text }))}>
                  <span className="option-letter">{LETTERS[optionIndex]}</span><span>{option.text}</span><span className="option-radio">{answers[current.id] === option.text ? "✓" : ""}</span>
                </button>
              ))}
            </div>
            <p className="fiqh-question-reference">المرجع: الدرس {current.lesson} · صفحة {current.page}</p>
          </section>}
          <div className="question-navigation adab-exam-navigation">
            <button className="secondary-button" onClick={() => setIndex(n => Math.max(0, n - 1))} disabled={index === 0}>← Sebelumnya</button>
            <span>{index + 1} / {FIQH_QUESTIONS.length}</span>
            {index < FIQH_QUESTIONS.length - 1
              ? <button className="primary-button" onClick={() => setIndex(n => Math.min(FIQH_QUESTIONS.length - 1, n + 1))}>Berikutnya →</button>
              : <button className="primary-button" onClick={() => setShowFinish(true)}>Kumpulkan ujian</button>}
          </div>
          <div className="question-jump fiqh-question-jump"><p>Lompat ke nomor soal</p><div>{FIQH_QUESTIONS.map((q, i) => <button type="button" key={q.id} className={i === index ? "jump active" : answered(q.id) ? "jump answered" : "jump"} onClick={() => setIndex(i)}>{i + 1}</button>)}</div></div>
          <p className="adab-save-status">{savedAt ? `Tersimpan otomatis · ${savedAt}` : "Penyimpanan otomatis aktif"}</p>
        </section>
      </div>
      {showFinish && <div className="modal-backdrop" role="presentation" onClick={() => setShowFinish(false)}>
        <section className="completion-modal" role="dialog" aria-modal="true" aria-labelledby="fiqh-finish-title" onClick={event => event.stopPropagation()}>
          <span className="completion-icon">✓</span><p className="eyebrow">KONFIRMASI PENGUMPULAN</p><h2 id="fiqh-finish-title">Kumpulkan ujian sekarang?</h2>
          <p>{answeredCount} dari {FIQH_QUESTIONS.length} soal sudah dijawab. Soal yang belum dijawab akan dihitung salah.</p>
          <div className="row fiqh-finish-actions"><button className="secondary-button" onClick={() => setShowFinish(false)}>Periksa lagi</button><button className="primary-button" onClick={submit}>Ya, kumpulkan</button></div>
        </section>
      </div>}
    </main>
  );
}
