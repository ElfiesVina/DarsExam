# LatihanSoal

Website responsif untuk latihan dan ujian mata kuliah. Dibangun dengan Next.js, React, dan TypeScript.

## Fitur
- Form identitas peserta: nama, kelas, dan qism.
- Dashboard empat mata kuliah: Al-Qur’an, Adab, Qirā’ah, dan Fiqih.
- Ujian interaktif Al-Qur’an dengan 50 soal berbahasa Arab dari materi Dars 1–15.
- Ujian Fiqih tingkat empat dengan 50 soal pilihan ganda berbahasa Arab dari 15 pelajaran, pembahasan, dan rujukan halaman.
- Jenis soal: pilihan ganda, benar/salah, dan isian singkat.
- Navigasi nomor soal, indikator progres, serta kemampuan mengubah jawaban sebelum dikumpulkan.
- Penilaian otomatis: 2 poin per jawaban benar, total 100 poin.
- Riwayat ujian lintas mata kuliah, koreksi jawaban, penjelasan, dan rujukan halaman materi.
- Rekap hasil Fiqih dapat dicetak atau disimpan sebagai PDF dari detail riwayat.
- Sertifikat hasil ujian yang dapat dicetak atau disimpan sebagai PDF.
- Layout responsif untuk ponsel dan desktop.

## Mata kuliah pertama
**القرآن الكريم — المستوى الرابع**

**الفقه — المستوى الرابع**

Bank soal Fiqih tersimpan di `lib/fiqh-questions.ts` dan diambil dari berkas ujian yang disediakan.

Sumber soal: *دروس من القرآن الكريم، المستوى الرابع* (148 halaman), Dars 1–15. Cakupan bacaan meliputi Surah An-Naba, An-Nazi'at, 'Abasa, At-Takwir, Al-Infitar, Al-Hujurat, Ali 'Imran, Al-Ma'idah, At-Tawbah, dan Al-Hajj, beserta kosakata, pemahaman, latihan bahasa, dan tajwid sesuai bagian masing-masing.

Bank soal tersimpan di `lib/questions.ts`. Setiap soal memiliki nomor Dars, jawaban benar, pembahasan singkat, dan rujukan halaman buku.

## Menjalankan secara lokal
Persyaratan: Node.js 20.9+.

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

Untuk memeriksa hasil produksi:

```bash
npm run build
```

## Deployment
Hubungkan repository ini ke Vercel dan gunakan pengaturan standar Next.js.

## Catatan penyimpanan dan sertifikat
Profil dan riwayat saat ini tersimpan di `localStorage`, sehingga hanya tersedia pada browser/perangkat yang sama dan belum tersinkron antarperangkat. Sertifikat merupakan dokumen hasil dari aplikasi, bukan sertifikat akademik yang diterbitkan atau disahkan oleh kampus. Untuk ujian resmi multi-peserta, diperlukan backend, autentikasi, serta mekanisme verifikasi penerbit.
