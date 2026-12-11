import { accents, type Palette } from "./palette.ts";

export const ghostty = (p: Palette) =>
  [
    `# ${p.name}`,
    ...[p.black, ...accents.map((n) => p.accent[n]), p.white, p.dim, ...accents.map((n) => p.bright[n]), p.fg].map((c, i) => `palette = ${i}=${c}`),
    `background = ${p.bg}`,
    `foreground = ${p.fg}`,
    `cursor-color = ${p.fg}`,
    `cursor-text = ${p.bg}`,
    `selection-background = ${p.selection}`,
    `selection-foreground = ${p.fg}`,
    "",
  ].join("\n");
