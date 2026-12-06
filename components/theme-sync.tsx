"use client";

import { useEffect } from "react";

type ThemeSettings = {
  mode: "system" | "device" | "light" | "dark";
  accent: "green" | "blue" | "purple" | "rose" | "amber" | "custom";
  customHex: string;
  contrast: number;
};

const THEME_KEY = "latihansoal-theme";
const ACCENTS: Record<string, string> = {
  green: "#23694f",
  blue: "#2864b4",
  purple: "#7650a8",
  rose: "#b84f70",
  amber: "#a87524",
};

const DEFAULT_THEME: ThemeSettings = {
  mode: "system",
  accent: "green",
  customHex: "#23694f",
  contrast: 50,
};

export default function ThemeSync() {
  useEffect(() => {
    const root = document.documentElement;
    const deviceScheme = window.matchMedia("(prefers-color-scheme: dark)");
    let settings = DEFAULT_THEME;

    const readSettings = () => {
      try {
        const saved = localStorage.getItem(THEME_KEY);
        settings = saved ? { ...DEFAULT_THEME, ...JSON.parse(saved) } : DEFAULT_THEME;
      } catch {
        settings = DEFAULT_THEME;
      }
    };

    const applyTheme = () => {
      const fallback = ACCENTS[settings.accent] ?? ACCENTS.green;
      const custom = /^#[0-9a-fA-F]{6}$/.test(settings.customHex) ? settings.customHex : "#23694f";
      let activeColor = settings.accent === "custom" ? custom : fallback;

      if (settings.mode === "device" && window.CSS?.supports?.("color", "AccentColor")) {
        const probe = document.createElement("span");
        probe.style.color = "AccentColor";
        probe.style.position = "absolute";
        probe.style.visibility = "hidden";
        document.body.appendChild(probe);
        const deviceColor = window.getComputedStyle(probe).color;
        probe.remove();
        if (deviceColor) activeColor = deviceColor;
      }

      const isDark = settings.mode === "dark" ||
        (settings.mode === "device" && deviceScheme.matches);
      const contrast = Math.max(0, Math.min(100, settings.contrast ?? 50));
      const pageTintStrength = 5 + contrast * 0.09;
      const pageTint = isDark
        ? `color-mix(in srgb, ${activeColor} ${pageTintStrength}%, #101116)`
        : `color-mix(in srgb, ${activeColor} ${pageTintStrength * 0.55}%, #ffffff)`;
      const surface = isDark
        ? `color-mix(in srgb, ${activeColor} 5%, #191a20)`
        : `color-mix(in srgb, ${activeColor} 1.5%, #ffffff)`;
      const surfaceRaised = isDark
        ? `color-mix(in srgb, ${activeColor} 8%, #22232b)`
        : `color-mix(in srgb, ${activeColor} 2.5%, #ffffff)`;
      const surfaceSoftStrength = 4 + contrast * 0.1;
      const surfaceSoft = isDark
        ? `color-mix(in srgb, ${activeColor} ${surfaceSoftStrength + 5}%, #292a33)`
        : `color-mix(in srgb, ${activeColor} ${surfaceSoftStrength}%, #ffffff)`;
      const borderColor = isDark
        ? `color-mix(in srgb, ${activeColor} 13%, #3b3d46)`
        : `color-mix(in srgb, ${activeColor} 12%, #e5e7eb)`;

      root.style.setProperty("--green", activeColor);
      root.style.setProperty("--green-dark", `color-mix(in srgb, ${activeColor} 76%, #000)`);
      root.style.setProperty("--pale", `color-mix(in srgb, ${activeColor} 9%, white)`);
      root.style.setProperty("--paper", pageTint);
      root.style.setProperty("--surface", surface);
      root.style.setProperty("--surface-raised", surfaceRaised);
      root.style.setProperty("--surface-soft", surfaceSoft);
      root.style.setProperty("--line", borderColor);
      root.dataset.theme = isDark ? "dark" : "light";
    };

    const sync = () => {
      readSettings();
      applyTheme();
    };

    sync();
    deviceScheme.addEventListener("change", applyTheme);
    window.addEventListener("storage", sync);
    return () => {
      deviceScheme.removeEventListener("change", applyTheme);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return null;
}
