import type { Metadata } from "next";
import "./globals.css";
import ThemeSync from "../components/theme-sync";

const THEME_BOOTSTRAP = "(function () {\n" +
  "  try {\n" +
  "    var defaults = { mode: 'system', accent: 'green', customHex: '#23694f', contrast: 50 };\n" +
  "    var saved = localStorage.getItem('latihansoal-theme');\n" +
  "    var settings = saved ? Object.assign({}, defaults, JSON.parse(saved)) : defaults;\n" +
  "    var accents = { green: '#23694f', blue: '#2864b4', purple: '#7650a8', rose: '#b84f70', amber: '#a87524' };\n" +
  "    var activeColor = settings.accent === 'custom' ? (/^#[0-9a-fA-F]{6}$/.test(settings.customHex) ? settings.customHex : defaults.customHex) : (accents[settings.accent] || accents.green);\n" +
  "    if (settings.mode === 'device' && window.CSS && CSS.supports('color', 'AccentColor')) {\n" +
  "      var probe = document.createElement('span'); probe.style.cssText = 'position:absolute;visibility:hidden;color:AccentColor'; document.documentElement.appendChild(probe);\n" +
  "      var deviceColor = getComputedStyle(probe).color; probe.remove(); if (deviceColor) activeColor = deviceColor;\n" +
  "    }\n" +
  "    var dark = settings.mode === 'dark' || (settings.mode === 'device' && window.matchMedia('(prefers-color-scheme: dark)').matches);\n" +
  "    var contrast = Math.max(0, Math.min(100, Number(settings.contrast == null ? 50 : settings.contrast))); var tint = 5 + contrast * 0.09; var root = document.documentElement;\n" +
  "    root.style.setProperty('--green', activeColor); root.style.setProperty('--green-dark', 'color-mix(in srgb, ' + activeColor + ' 76%, #000)'); root.style.setProperty('--pale', 'color-mix(in srgb, ' + activeColor + ' 9%, white)');\n" +
  "    root.style.setProperty('--paper', dark ? 'color-mix(in srgb, ' + activeColor + ' ' + tint + '%, #101116)' : 'color-mix(in srgb, ' + activeColor + ' ' + (tint * 0.55) + '%, #ffffff)');\n" +
  "    root.style.setProperty('--surface', dark ? 'color-mix(in srgb, ' + activeColor + ' 5%, #191a20)' : 'color-mix(in srgb, ' + activeColor + ' 1.5%, #ffffff)');\n" +
  "    root.style.setProperty('--surface-raised', dark ? 'color-mix(in srgb, ' + activeColor + ' 8%, #22232b)' : 'color-mix(in srgb, ' + activeColor + ' 2.5%, #ffffff)');\n" +
  "    var soft = 4 + contrast * 0.1; root.style.setProperty('--surface-soft', dark ? 'color-mix(in srgb, ' + activeColor + ' ' + (soft + 5) + '%, #292a33)' : 'color-mix(in srgb, ' + activeColor + ' ' + soft + '%, #ffffff)');\n" +
  "    root.style.setProperty('--line', dark ? 'color-mix(in srgb, ' + activeColor + ' 13%, #3b3d46)' : 'color-mix(in srgb, ' + activeColor + ' 12%, #e5e7eb)'); root.dataset.theme = dark ? 'dark' : 'light';\n" +
  "  } catch (_) {}\n" +
  "})();";

export const metadata: Metadata = {
  title: "LatihanSoal — Portal Latihan & Ujian",
  description: "Website latihan dan ujian dengan penilaian otomatis, riwayat hasil, dan cetak PDF.",
  applicationName: "LatihanSoal",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} /></head>
      <body><ThemeSync />{children}</body>
    </html>
  );
}
