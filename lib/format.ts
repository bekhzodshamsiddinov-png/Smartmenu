import type React from "react";
import type { Lang, T3 } from "./types";
export const money = (n: number, cur = "so'm") => `${Math.round(n).toLocaleString("ru-RU").replace(/,/g, " ")} ${cur}`;
export const tr = (t: T3 | undefined, l: Lang) => (t ? t[l] || t.uz : "");
export const ago = (ts: number) => {
  const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} daq`;
  return `${Math.floor(m / 60)} soat ${m % 60} daq`;
};

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const DAYS = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
export const uzDate = (d = new Date()) => `${DAYS[d.getDay()]}, ${d.getDate()}-${MONTHS[d.getMonth()]}`;
export const uzDayShort = (iso: string) => ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"][new Date(iso + "T12:00:00").getDay()];

/** CSS variables that re-colour the whole UI from one brand colour. */
export const accentVars = (accent?: string): React.CSSProperties | undefined =>
  accent && /^#[0-9a-f]{6}$/i.test(accent)
    ? ({
        "--color-brand": accent,
        "--color-brand-dark": `color-mix(in srgb, ${accent} 78%, black)`,
        "--color-brand-soft": `color-mix(in srgb, ${accent} 12%, white)`,
      } as React.CSSProperties)
    : undefined;

/** "10:00 – 23:00" -> open right now (Tashkent time)? null when it can't be parsed. */
export const openNow = (hours: string): boolean | null => {
  const m = hours.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const now = new Date(Date.now() + 5 * 3600000);
  const cur = now.getUTCHours() * 60 + now.getUTCMinutes();
  const a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4];
  return b > a ? cur >= a && cur < b : cur >= a || cur < b;
};
