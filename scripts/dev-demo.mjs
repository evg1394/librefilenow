// @ts-nocheck
/**
 * The interface with sample data in a normal browser: no Rust and no downloads.
 *
 * It is the usual dev server plus a mocked backend that this script writes into
 * the pages it serves. Nothing in src/ or in the Vite config knows about the
 * mock, so `pnpm build` cannot include it.
 */
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { buildTauriMockInitScript } from "./lint-ui.mjs";

const PORT = 1430;
const NOTE_HEIGHT = "24px";
const NOTES = {
  en: "Sample data. Nothing is downloaded or saved.",
  es: "Datos de ejemplo. No se descarga ni se guarda nada.",
};

/** What goes at the start of `<head>`: the mocked backend and a line that says so. */
export function demoHead(acceptLanguage = "") {
  const language = /^es\b/i.test(acceptLanguage) ? "es" : "en";
  const mock = buildTauriMockInitScript("system", { state: "populated", language });
  return `<script>${mock.replace(/<\/script/gi, "<\\/script")}</script>
    <style>
      body::after {
        content: ${JSON.stringify(NOTES[language])};
        position: fixed; inset: auto 0 0; height: ${NOTE_HEIGHT};
        padding-inline: 16px; box-sizing: border-box; overflow: hidden;
        background: var(--secondary); color: var(--primary);
        font: 500 12px/${NOTE_HEIGHT} var(--font-body); white-space: nowrap; text-overflow: ellipsis;
      }
      .shell { height: calc(100vh - ${NOTE_HEIGHT}) !important; }
      @media (min-width: 621px) { .shell-body { height: 100% !important; } }
    </style>`;
}

/** Adds `demoHead` to every page the dev server sends. */
function demoBackend() {
  return {
    name: "libreget-demo-backend",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.headers.accept?.includes("text/html")) return next();
        // The page has to arrive whole and readable to be changed.
        delete req.headers["accept-encoding"];
        delete req.headers["if-none-match"];
        const chunks = [];
        const end = res.end.bind(res);
        const writeHead = res.writeHead.bind(res);
        let head = null;
        res.writeHead = (...args) => ((head = args), res);
        res.write = (chunk) => (chunks.push(Buffer.from(chunk)), true);
        res.end = (chunk) => {
          if (chunk && typeof chunk !== "function") chunks.push(Buffer.from(chunk));
          const body = Buffer.concat(chunks).toString("utf8").replace("<head>", () => `<head>\n    ${demoHead(req.headers["accept-language"])}`);
          if (head) {
            for (const part of head) if (typeof part === "object") for (const [key, value] of Object.entries(part)) res.setHeader(key, value);
            res.statusCode = head[0];
          }
          res.removeHeader("content-length");
          res.removeHeader("etag");
          writeHead(res.statusCode);
          return end(body);
        };
        next();
      });
    },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = await createServer({
    plugins: [demoBackend()],
    // Its own cache, so it can run next to `pnpm dev`.
    cacheDir: "node_modules/.vite-demo",
    server: { port: PORT, strictPort: true },
  });
  await server.listen();
  console.log("\n  LibreGet with sample data. Nothing is downloaded or saved.");
  server.printUrls();
}
