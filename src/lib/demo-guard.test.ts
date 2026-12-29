import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MOCK = /__LIBREGET_MOCK__|mock-fixtures|lint-ui|dev-demo|buildTauriMock/;

describe("sample data of `dev:demo`", () => {
  it("is not reachable from anything the build reads", () => {
    const app = readdirSync("src", { recursive: true, encoding: "utf8" })
      .filter((name) => /\.(svelte|ts|js|html|css)$/.test(name) && !name.endsWith(".test.ts"))
      .map((name) => join("src", name));
    const files = [...app, "vite.config.js", "svelte.config.js"];
    expect(files.filter((path) => MOCK.test(readFileSync(path, "utf8")))).toEqual([]);
  });

  it("says that the data is not real, in the browser's language", async () => {
    try {
    const { demoHead } = await import("../../scripts/dev-demo.mjs");
    expect(demoHead("en-GB,en")).toContain("Sample data");
    expect(demoHead("es-ES,es;q=0.9")).toContain("Datos de ejemplo");
    expect(demoHead()).toContain("__LIBREGET_MOCK__");
    } catch (error) {
      console.error("Demo guard language diagnostic:", error instanceof Error ? error.stack : error);
      throw error;
    }
  });
});
