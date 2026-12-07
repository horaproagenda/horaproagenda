import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("barra de rolagem da página", () => {
  it("o <html> mantém barra visível para arrastar no notebook/tablet", () => {
    const css = readFileSync("src/index.css", "utf8");
    const htmlRule = (css.match(/\nhtml \{[^}]*\}/g) ?? []).join("\n");
    expect(htmlRule).toMatch(/scrollbar-width:\s*thin/);
    expect(css).not.toMatch(/html,\s*body\s*\{\s*scrollbar-width:\s*none/);
    expect(css).not.toMatch(/html::-webkit-scrollbar,\s*\n?\s*body::-webkit-scrollbar\s*\{[^}]*display:\s*none/);
  });
  it("sonner reexporta Toaster explicitamente (app não abria sem isso)", () => {
    expect(readFileSync("src/lib/toast.ts", "utf8")).toMatch(/export \{ Toaster/);
  });
});

describe("rolagem da janela com roda do mouse", () => {
  it("html e body não viram quadros roláveis (bloqueava a roda no notebook/tablet)", () => {
    const css = readFileSync("src/index.css", "utf8");
    expect(css).not.toMatch(/\nhtml \{\s*overflow-x:\s*(auto|hidden|scroll)/);
    expect(css).not.toMatch(/\n\s*body \{\s*overflow-x:\s*(auto|hidden|scroll)/);
  });
});
