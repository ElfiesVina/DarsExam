# LatihanSoal

Website responsif untuk latihan dan ujian mata kuliah. Proyek ini menggunakan Next.js, React, dan TypeScript.

## Fitur fondasi
- Form identitas peserta (nama, kelas, qism).
- Dashboard mata kuliah.
- Navigasi Home, Ujian, Hasil, dan Cetak.
- Penyimpanan profil dan riwayat hasil menggunakan localStorage.
- Tampilan koreksi jawaban dan cetak / simpan sebagai PDF.
- Layout responsif untuk ponsel dan desktop.

## Mata kuliah pertama
**القرآن الكريم — المستوى الرابع**

Rencana ujian: 50 soal dari Dars 1–15, nilai maksimal 100 (2 poin per soal). Bank soal di `lib/questions.ts` sengaja belum diisi sampai PDF sumber resmi tersedia. Soal tidak boleh direka atau diambil dari materi di luar PDF.

## Menjalankan secara lokal
Persyaratan: Node.js 20.9+.

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Deployment
Repository ini dapat dihubungkan ke Vercel. Gunakan perintah build standar Next.js.

## Catatan penyimpanan
Profil dan hasil saat ini tersimpan di localStorage browser. Artinya, data hanya tersedia pada browser/perangkat yang sama dan belum tersinkron antar pengguna atau perangkat. Untuk penggunaan ujian resmi multi-peserta, diperlukan backend dan autentikasi.
