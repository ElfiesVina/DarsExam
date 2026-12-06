import type { Metadata } from "next";
import "./globals.css";
import ThemeSync from "../components/theme-sync";

export const metadata: Metadata = {
  title: "LatihanSoal — Portal Latihan & Ujian",
  description: "Website latihan dan ujian dengan penilaian otomatis, riwayat hasil, dan cetak PDF.",
  applicationName: "LatihanSoal",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><ThemeSync />{children}</body></html>;
}
