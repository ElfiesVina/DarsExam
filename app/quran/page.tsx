import Link from "next/link";
import { questions, type Question } from "../../lib/questions";

const QUESTION_TYPES: { type: Question["type"]; label: string }[] = [
  { type: "single-choice", label: "Pilihan ganda" },
  { type: "word-form", label: "Bentuk kata" },
  { type: "fill", label: "Isian" },
  { type: "conjugation", label: "Konjugasi" },
  { type: "true-false", label: "Benar / salah" },
  { type: "fill-choice", label: "Isian pilihan" },
];

export default function QuranCoursePage() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link>
      </header>
      <div className="page-content">
        <section className="content-panel course-detail-panel">
          <Link className="back-button" href="/?tab=exam">← Kembali ke daftar ujian</Link>
          <div className="course-detail-hero">
            <p className="eyebrow">DETAIL MATA KULIAH</p>
            <h1 dir="rtl">القرآن الكريم</h1>
            <p className="muted">Al-Qur’an · المستوى الرابع</p>
          </div>
          <div className="course-detail-stats">
            <div><strong>15</strong><span>Dars yang diuji</span></div>
            <div><strong>{questions.length}</strong><span>Jumlah soal</span></div>
            <div><strong>100</strong><span>Nilai maksimal</span></div>
          </div>
          <section className="course-detail-section">
            <h2>Cakupan materi</h2>
            <p className="muted">Ujian mencakup seluruh materi Dars 1 sampai Dars 15.</p>
            <div className="dars-range"><span>Dars 1</span><div><i /></div><span>Dars 15</span></div>
          </section>
          <section className="course-detail-section">
            <h2>Jenis soal</h2>
            <p className="muted">Terdapat enam bentuk soal dalam latihan ini.</p>
            <div className="question-type-grid">
              {QUESTION_TYPES.map(({ type, label }) => {
                const count = questions.filter((question) => question.type === type).length;
                return count > 0 ? <div className="question-type-item" key={type}><span>{label}</span><strong>{count} soal</strong></div> : null;
              })}
            </div>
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
            <Link className="primary-button full" href="/?tab=take">Mulai ujian <span>→</span></Link>
          </div>
        </section>
      </div>
    </main>
  );
}
