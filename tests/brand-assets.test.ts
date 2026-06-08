import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("brand assets", () => {
  it("keeps the MyNote logo as a reusable accessible SVG source", () => {
    const logo = readFileSync(join(process.cwd(), "public", "brand", "mynote-logo.svg"), "utf8");

    expect(logo).toContain('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"');
    expect(logo).toContain("<title");
    expect(logo).toContain("<desc");
    expect(logo).not.toMatch(/<image\b/i);
    expect(logo).not.toMatch(/\b(?:href|xlink:href)=/i);
  });

  it("uses base-aware logo paths for Electron file builds", () => {
    const appSource = readFileSync(join(process.cwd(), "src", "App.tsx"), "utf8");
    const htmlSource = readFileSync(join(process.cwd(), "index.html"), "utf8");

    expect(appSource).toContain("import.meta.env.BASE_URL");
    expect(htmlSource).toContain("%BASE_URL%brand/mynote-logo.svg");
    expect(appSource).not.toContain('src="/brand/mynote-logo.svg"');
    expect(htmlSource).not.toContain('href="/brand/mynote-logo.svg"');
  });
});
