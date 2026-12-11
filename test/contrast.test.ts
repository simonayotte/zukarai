import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { apca, deltaE, type Hex, wcag } from "../src/color.ts";
import { accents, palettes } from "../src/palette.ts";

const atLeast = (min: number, fg: Hex, bg: Hex) => assert.ok(wcag(fg, bg) >= min, `${fg} on ${bg}: WCAG ${wcag(fg, bg).toFixed(2)} < ${min}`);

for (const p of palettes) {
  describe(p.name, () => {
    test("foreground reads as body text (WCAG AAA ≥ 7, APCA Lc ≥ 75)", () => {
      atLeast(7, p.fg, p.bg);
      assert.ok(apca(p.fg, p.bg) >= 75, `APCA Lc ${apca(p.fg, p.bg).toFixed(0)}`);
    });

    test("accents read as text (WCAG AA ≥ 4.5)", () => {
      for (const n of accents) atLeast(4.5, p.accent[n], p.bg), atLeast(4.5, p.bright[n], p.bg);
    });

    test("dim text and comments stay legible (WCAG ≥ 3)", () => {
      atLeast(3, p.dim, p.bg);
      atLeast(3, p.comment, p.bg);
      atLeast(3, p.comment, p.chrome);
    });

    test("orange stays apart from red and yellow (OKLab ΔE ≥ 6)", () => {
      atLeast(4.5, p.accent.orange, p.bg);
      for (const n of ["red", "yellow"] as const) assert.ok(deltaE(p.accent.orange, p.accent[n]) >= 6, `orange/${n} ΔE ${deltaE(p.accent.orange, p.accent[n]).toFixed(1)}`);
    });

    test("text reads on the darker chrome too", () => {
      atLeast(7, p.fg, p.chrome);
      for (const n of accents) atLeast(4.5, p.accent[n], p.chrome);
    });

    test("selection is visible and keeps text readable", () => {
      assert.ok(deltaE(p.selection, p.bg) >= 6, `selection ΔE ${deltaE(p.selection, p.bg).toFixed(1)} from background`);
      atLeast(4.5, p.fg, p.selection);
    });

    test("accents stay apart (OKLab ΔE ≥ 8)", () => {
      const close = accents.flatMap((a, i) =>
        accents.slice(i + 1).flatMap((b) => (deltaE(p.accent[a], p.accent[b]) < 8 ? [`${a}/${b} ${deltaE(p.accent[a], p.accent[b]).toFixed(1)}`] : [])),
      );
      assert.deepEqual(close, []);
    });

    test("bright accents stand apart from normal ones on dark themes", { skip: p.appearance === "light" }, () => {
      assert.deepEqual(accents.filter((n) => deltaE(p.accent[n], p.bright[n]) < 4), []);
    });

  });
}

