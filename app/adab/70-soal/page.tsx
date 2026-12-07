import Link from "next/link";
import { ADAB_70_QUESTIONS } from "../../../lib/adab-70-questions";

export default function Adab70DetailPage() {
  return (
    <main className="app-shell">
      <header className="topbar"><Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link></header>
      <div className="page-content"><section className="content-panel course-detail-panel adab-70-detail">
        <Link className="back-button" href="/adab">← Kembali ke pilihan paket Adab</Link>
        <div className="course-detail-hero adab-course-hero">
          <p className="eyebrow">DETAIL PAKET UJIAN · ADAB</p><h1 dir="rtl">اختبار الأدب العربي</h1>
          <p className="muted">Adab · المستوى الرابع · Paket 70 soal</p><span className="adab-course-tag">PILIHAN GANDA · PENILAIAN OTOMATIS</span>
        </div>
        <div className="course-detail-stats">
          <div><strong>{ADAB_70_QUESTIONS.length}</strong><span>Jumlah soal</span></div>
          <div><strong>70</strong><span>Nilai maksimal</span></div>
          <div><strong>4</strong><span>Pilihan per soal</span></div>
        </div>
        <section className="course-detail-section"><h2>Cakupan materi</h2><p className="muted">Soal membahas sejarah sastra Abbasiyah, para khalifah dan tokoh sastra, التوقيعات, الجاحظ, أبو العتاهية, ابن الرومي, kosakata, serta unsur balaghah.</p></section>
        <section className="course-detail-section"><h2>Ketentuan ujian</h2><ul>
          <li>Terdapat 70 soal pilihan ganda berbahasa Arab.</li><li>Setiap jawaban benar memperoleh 1 poin.</li><li>Nilai akhir dihitung otomatis dari 70 soal.</li><li>Urutan pilihan jawaban diacak agar posisi jawaban benar tidak selalu sama.</li><li>Jawaban tersimpan sebagai draf pada browser perangkat ini.</li>
        </ul></section>
        <div className="course-start-area"><div><strong>Siap mengerjakan paket 70 soal?</strong><p>Pastikan kamu sudah siap sebelum memulai.</p></div><Link className="primary-button full" href="/adab/70-soal/exam">Mulai ujian <span>→</span></Link></div>
      </section></div>
    </main>
  );
}
