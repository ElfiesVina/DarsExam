"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Participant = { name: string; className: string; qism: string };

const PROFILE_KEY = "latihansoal-participant";

const models = [
  { number: "01", title: "المفردات", subtitle: "Kosakata dalam kalimat", detail: "10 kosakata yang digunakan dalam kalimat sesuai konteks." },
  { number: "02", title: "العصور الأدبية", subtitle: "Periode-periode sastra", detail: "5 pertanyaan tertulis tentang perkembangan dan karakteristik sastra." },
  { number: "03", title: "النصوص الأدبية", subtitle: "Teks dan pemahamannya", detail: "Identifikasi teks Khutbah Ṭāriq bin Ziyād, pembicara, dan kandungan maknanya." },
  { number: "04", title: "الشعر", subtitle: "Hafalan dan penulisan syair", detail: "Menuliskan lima bait dari salah satu pilihan syair yang ditentukan dalam kisi-kisi." },
];

export default function AdabCoursePage() {
  const [participant, setParticipant] = useState<Participant | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROFILE_KEY);
      if (saved) setParticipant(JSON.parse(saved));
    } catch { /* ignore invalid local profile */ }
  }, []);

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link>
        <div className="topbar-actions">
          {participant && <div className="profile-chip"><span className="avatar">{participant.name.charAt(0).toUpperCase()}</span><span>{participant.name}</span></div>}
        </div>
      </header>
      <div className="page-content">
        <section className="content-panel course-detail-panel">
          <Link className="back-button adab-back-link" href="/">← Kembali ke materi kuliah</Link>
          <div className="course-detail-hero adab-course-hero">
            <p className="eyebrow">DETAIL MATA KULIAH</p>
            <h1>الأدب</h1>
            <p className="muted">Adab · المستوى الرابع · Mustawa Rābi‘</p>
            <span className="adab-course-tag">UJIAN TERTULIS & HAFALAN</span>
          </div>
          <div className="course-detail-stats">
            <div><strong>4</strong><span>Model soal</span></div>
            <div><strong>15</strong><span>Unit dalam pengantar buku</span></div>
            <div><strong>437</strong><span>Kosakata dan istilah (perkiraan buku)</span></div>
          </div>
          <section className="course-detail-section">
            <h2>Cakupan ujian</h2>
            <p className="muted">Ujian mengikuti empat model pada kisi-kisi Adab. Jawaban tertulis dan esai merupakan bagian dari ujian ini.</p>
            <div className="adab-model-list">
              {models.map((model) => (
                <article className="adab-model-item" key={model.number}>
                  <span className="adab-model-number">{model.number}</span>
                  <div><h3 dir="rtl">{model.title}</h3><strong>{model.subtitle}</strong><p>{model.detail}</p></div>
                </article>
              ))}
            </div>
          </section>
          <section className="course-detail-section course-rules">
            <h2>Ketentuan ujian</h2>
            <ul>
              <li>Jawaban dapat berupa tulisan Arab sesuai instruksi setiap bagian.</li>
              <li>Bagian kosakata dan periode sastra memerlukan jawaban tertulis.</li>
              <li>Bagian teks menguji identifikasi dan pemahaman isi khutbah.</li>
              <li>Bagian syair meminta peserta menuliskan lima bait.</li>
            </ul>
          </section>
          <div className="adab-preparation-note">
            <strong>Persiapan bank soal</strong>
            <p>Struktur empat model sudah dipetakan. Daftar 10 kosakata, lima pertanyaan periode sastra, teks khutbah, dan lima pilihan syair akan dimasukkan sesuai kisi-kisi serta materi sumber agar tidak ada soal yang dibuat-buat.</p>
          </div>
          <div className="course-start-area">
            <div><strong>Materi ujian Adab</strong><p>Halaman ujian akan diaktifkan setelah isi soal dari kisi-kisi dimasukkan dan diperiksa.</p></div>
            <button type="button" className="primary-button full" disabled>Bank soal sedang disiapkan</button>
          </div>
        </section>
      </div>
    </main>
  );
}
