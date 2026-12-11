import { oklch, wcag, type Hex } from "./color.ts";

export const accents = ["red", "green", "yellow", "blue", "magenta", "cyan"] as const;
export type Accent = (typeof accents)[number];
// Orange is a syntax-only accent; it has no ANSI slot.
type Syntax = Accent | "orange";

export type Palette = {
  name: string;
  slug: string;
  appearance: "dark" | "light";
  bg: Hex;
  // Sidebars, panels and the terminal sit one step darker than the editor, as in the original theme.
  chrome: Hex;
  fg: Hex;
  // Punctuation and operators: a notch quieter than body text, as in the original theme.
  subtle: Hex;
  dim: Hex;
  comment: Hex;
  black: Hex;
  white: Hex;
  selection: Hex;
  accent: Record<Syntax, Hex>;
  bright: Record<Accent, Hex>;
};

const build = <K extends string>(keys: readonly K[], fn: (n: K) => Hex) => Object.fromEntries(keys.map((n) => [n, fn(n)])) as Record<K, Hex>;
const syntax = [...accents, "orange"] as const;

// Dark: [lightness, chroma, hue]. Hues and chroma come from the original VS Code theme.
const dark: Record<Syntax, [number, number, number]> = {
  red: [0.68, 0.145, 17],
  orange: [0.74, 0.095, 60],
  yellow: [0.83, 0.097, 85],
  green: [0.77, 0.11, 133],
  cyan: [0.75, 0.085, 190],
  blue: [0.72, 0.125, 250],
  magenta: [0.7, 0.14, 310],
};

type Shades = Pick<Palette, "name" | "slug" | "bg" | "chrome" | "black" | "selection">;
const night = (shades: Shades): Palette => ({
  ...shades,
  appearance: "dark",
  fg: oklch(0.86, 0.018, 262),
  subtle: oklch(0.76, 0.026, 263),
  dim: oklch(0.6, 0.022, 260),
  comment: oklch(0.59, 0.022, 260),
  white: oklch(0.82, 0.02, 262),
  accent: build(syntax, (n) => oklch(...dark[n])),
  bright: build(accents, (n) => oklch(dark[n][0] + 0.06, dark[n][1], dark[n][2])),
});

// Light: [hue, chroma, minimum WCAG on the light chrome]. Each accent is as light as that contrast allows,
// measured on the darker chrome so it also passes on the page.
const light: Record<Syntax, [number, number, number]> = {
  red: [20, 0.16, 4.6],
  orange: [45, 0.14, 4.6],
  yellow: [90, 0.13, 4.6],
  green: [140, 0.13, 4.6],
  cyan: [205, 0.1, 4.6],
  blue: [250, 0.16, 4.6],
  magenta: [310, 0.17, 4.6],
};

const warm: Hex = "#f7f6f3";
const warmChrome = oklch(0.95, 0.005, 85);
const lightest = (h: number, c: number, min: number) => {
  let l = 0.85;
  while (wcag(oklch(l, c, h), warmChrome) < min) l -= 0.002;
  return oklch(l, c, h);
};
const lightAccents = build(syntax, (n) => lightest(...light[n]));

const day = (name: string, slug: string, bg: Hex, chrome: Hex): Palette => ({
  name,
  slug,
  appearance: "light",
  bg,
  chrome,
  fg: oklch(0.32, 0.025, 260),
  subtle: oklch(0.45, 0.025, 260),
  dim: lightest(260, 0.02, 4.6),
  comment: lightest(260, 0.02, 3.4),
  black: oklch(0.36, 0.025, 260),
  white: oklch(0.8, 0.015, 260),
  selection: oklch(0.88, 0.03, 250),
  accent: lightAccents,
  bright: lightAccents,
});

export const palettes: Palette[] = [
  night({ name: "Zukarai Night", slug: "zukarai-night", bg: "#161b21", chrome: "#0d1117", black: oklch(0.33, 0.015, 255), selection: oklch(0.33, 0.02, 255) }),
  night({ name: "Zukarai", slug: "zukarai", bg: "#1a2229", chrome: "#161b21", black: oklch(0.36, 0.015, 255), selection: oklch(0.36, 0.022, 255) }),
  day("Zukarai Light", "zukarai-light", warm, warmChrome),
  day("Zukarai Paper", "zukarai-paper", "#ffffff", oklch(0.97, 0.003, 260)),
];
