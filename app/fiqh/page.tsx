"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FIQH_LESSONS, FIQH_QUESTIONS } from "../../lib/fiqh-questions";

type Participant = { name: string; className: string; qism: string };

export default function FiqhCoursePage() {
  const [participant, setParticipant] = useState<Participant | null>(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("latihansoal-participant");
      if (saved) setParticipant(JSON.parse(saved));
    } catch { /* ignore invalid profile */ }
  }, []);

  const lessonCounts = Object.entries(FIQH_LESSONS).map(([number, title]) => ({
    number, title, count: FIQH_QUESTIONS.filter(q => q.lesson === Number(number)).length,
  }));

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link>
        <div className="topbar-actions">{participant && <div className="profile-chip"><span className="avatar">{participant.name.charAt(0).toUpperCase()}</span><span>{participant.name}</span></div>}</div>
      </header>
      <div className="page-content">
        <section className="content-panel course-detail-panel">
          <Link className="back-button" href="/?tab=exam">← Kembali ke daftar ujian</Link>
          <div className="course-detail-hero fiqh-course-hero">
            <p className="eyebrow">DETAIL MATA KULIAH</p>
            <h1 dir="rtl">الفقه</h1>
            <p className="muted">Fiqih · المستوى الرابع</p>
            <span className="fiqh-course-tag">UJIAN PILIHAN GANDA</span>
          </div>
          <div className="course-detail-stats">
            <div><strong>15</strong><span>Pelajaran</span></div>
            <div><strong>{FIQH_QUESTIONS.length}</strong><span>Jumlah soal</span></div>
            <div><strong>100</strong><span>Nilai maksimal</span></div>
          </div>
          <section className="course-detail-section">
            <h2>Cakupan materi</h2>
            <p className="muted">50 soal pilihan ganda dari seluruh 15 pelajaran pada file sumber, beserta pembahasan dan rujukan halaman.</p>
            <div className="fiqh-lesson-list">
              {lessonCounts.map(item => <div className="fiqh-lesson-item" key={item.number}><span>{String(item.number).padStart(2, "0")}</span><strong dir="rtl">{item.title}</strong><b>{item.count} soal</b></div>)}
            </div>
          </section>
          <section className="course-detail-section course-rules">
            <h2>Ketentuan ujian</h2>
            <ul>
              <li>Jumlah soal 50, dengan empat pilihan jawaban pada setiap soal.</li>
              <li>Setiap jawaban benar bernilai 2 poin; nilai maksimal 100.</li>
              <li>Jawaban dapat diubah sebelum ujian dikumpulkan.</li>
              <li>Hasil, koreksi jawaban, pembahasan, dan halaman rujukan tersedia setelah ujian.</li>
            </ul>
          </section>
          <div className="course-start-area">
            <div><strong>Sudah siap mengerjakan?</strong><p>Jawaban disimpan otomatis pada browser perangkat ini selama ujian berlangsung.</p></div>
            <Link className="primary-button full adab-link-button" href="/fiqh/exam">Mulai ujian Fiqih <span>→</span></Link>
          </div>
        </section>
      </div>
    </main>
  );
}
