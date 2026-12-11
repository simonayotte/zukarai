import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { ghostty } from "../src/ghostty.ts";
import { palettes } from "../src/palette.ts";

rmSync("themes/ghostty", { recursive: true, force: true });
mkdirSync("themes/ghostty", { recursive: true });
for (const p of palettes) writeFileSync(`themes/ghostty/${p.name}`, ghostty(p));
