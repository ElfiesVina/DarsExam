"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Participant = { name: string; className: string; qism: string };

export default function AdabCoursePage() {
  const [participant, setParticipant] = useState<Participant | null>(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("latihansoal-participant");
      if (saved) setParticipant(JSON.parse(saved));
    } catch { /* ignore invalid profile */ }
  }, []);

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link>
        <div className="topbar-actions">{participant && <div className="profile-chip"><span className="avatar">{participant.name.charAt(0).toUpperCase()}</span><span>{participant.name}</span></div>}</div>
      </header>
      <div className="page-content">
        <section className="content-panel adab-package-picker">
          <Link className="back-button" href="/?tab=exam">← Kembali ke daftar ujian</Link>
          <div className="course-detail-hero adab-course-hero">
            <p className="eyebrow">PILIH PAKET UJIAN</p>
            <h1 dir="rtl">الأدب</h1>
            <p className="muted">Adab · المستوى الرابع</p>
            <span className="adab-course-tag">2 PAKET TERSEDIA</span>
          </div>
          <div className="adab-package-intro"><h2>Pilih model ujian Adab</h2><p className="muted">Setiap paket memiliki materi, petunjuk, dan halaman detail masing-masing.</p></div>
          <div className="adab-package-grid">
            <Link className="adab-package-card adab-package-old" href="/adab/model-tertulis">
              <span className="adab-package-number">01</span>
              <div><p className="eyebrow">PAKET SEBELUMNYA</p><h2 dir="rtl">النموذج الكتابي والحفظ</h2><h3>Model Tertulis & Hafalan</h3><p>Latihan kosakata dalam kalimat, periode sastra, pemahaman teks, serta penulisan syair.</p></div>
              <span className="adab-package-meta">4 model soal <b>→</b></span>
            </Link>
            <Link className="adab-package-card adab-package-new" href="/adab/70-soal">
              <span className="adab-package-number">02</span>
              <div><p className="eyebrow">PAKET BARU</p><h2 dir="rtl">اختبار الأدب العربي</h2><h3>70 Soal Pilihan Ganda</h3><p>Bank soal bahasa Arab seputar sastra Abbasiyah, tokoh, kosakata, teks, dan balaghah.</p></div>
              <span className="adab-package-meta">70 soal · 70 nilai <b>→</b></span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
