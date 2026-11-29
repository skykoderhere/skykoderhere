import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = "0.0.0.0";

const MIME_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

const BLOCKED_FILES = new Set([
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "server.ts",
  "metadata.json",
]);

function renderPage(readmeHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>skykoderhere / README.md</title>
  <meta name="description" content="Live GitHub-style preview for skykoderhere profile README.md" />
  <meta property="og:title" content="skykoderhere / README.md" />
  <meta property="og:description" content="Live GitHub-style preview for skykoderhere profile README.md" />
  <style>
    :root, [data-theme="dark"] {
      color-scheme: dark;
      --bg: #0d1117;
      --bg-card: #0d1117;
      --bg-header: #161b22;
      --border: #30363d;
      --text: #e6edf3;
      --text-muted: #8b949e;
      --link: #58a6ff;
      --hr: #21262d;
      --table-border: #30363d;
      --btn-bg: #21262d;
      --btn-hover: #30363d;
    }

    [data-theme="light"] {
      color-scheme: light;
      --bg: #ffffff;
      --bg-card: #ffffff;
      --bg-header: #f6f8fa;
      --border: #d0d7de;
      --text: #1f2328;
      --text-muted: #656d76;
      --link: #0969da;
      --hr: #d8dee4;
      --table-border: #d0d7de;
      --btn-bg: #f6f8fa;
      --btn-hover: #eaeef2;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 24px 16px 48px;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
      font-size: 16px;
      line-height: 1.5;
    }

    .container {
      max-width: 920px;
      margin: 0 auto;
    }

    .readme-box {
      border: 1px solid var(--border);
      border-radius: 6px;
      background: var(--bg-card);
      overflow: hidden;
    }

    .readme-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 16px;
      background: var(--bg-header);
      border-bottom: 1px solid var(--border);
      font-size: 13px;
      color: var(--text-muted);
    }

    .readme-path {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      color: var(--text);
      font-weight: 600;
    }

    .theme-toggle {
      appearance: none;
      border: 1px solid var(--border);
      background: var(--btn-bg);
      color: var(--text);
      border-radius: 6px;
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
    }

    .theme-toggle:hover {
      background: var(--btn-hover);
    }

    .markdown-body {
      padding: 32px;
      word-wrap: break-word;
    }

    .markdown-body h1,
    .markdown-body h2,
    .markdown-body h3,
    .markdown-body h4 {
      margin-top: 24px;
      margin-bottom: 16px;
      font-weight: 600;
      line-height: 1.25;
    }

    .markdown-body h1 {
      font-size: 2em;
      padding-bottom: 0.3em;
      border-bottom: 1px solid var(--hr);
    }

    .markdown-body h3 {
      font-size: 1.25em;
    }

    .markdown-body h4 {
      font-size: 1em;
      margin-top: 0;
      margin-bottom: 8px;
    }

    .markdown-body p {
      margin-top: 0;
      margin-bottom: 16px;
    }

    .markdown-body a {
      color: var(--link);
      text-decoration: none;
    }

    .markdown-body a:hover {
      text-decoration: underline;
    }

    .markdown-body hr {
      height: 0.25em;
      padding: 0;
      margin: 24px 0;
      background-color: var(--hr);
      border: 0;
    }

    .markdown-body img {
      max-width: 100%;
      height: auto;
      background-color: transparent;
    }

    .markdown-body table {
      border-spacing: 0;
      border-collapse: collapse;
      width: 100%;
      margin-bottom: 16px;
    }

    .markdown-body table td,
    .markdown-body table th {
      padding: 12px 16px;
      border: 1px solid var(--table-border);
    }

    .markdown-body sub {
      font-size: 0.82em;
      color: var(--text-muted);
    }

    @media (max-width: 640px) {
      .markdown-body {
        padding: 20px 16px;
      }
      .markdown-body table td {
        display: block;
        width: 100% !important;
      }
    }
  </style>
</head>
<body>
  <main class="container">
    <section class="readme-box">
      <header class="readme-header">
        <span class="readme-path">skykoderhere / README.md</span>
        <button id="theme-toggle" class="theme-toggle" type="button">Light mode</button>
      </header>
      <article class="markdown-body">
        ${readmeHtml}
      </article>
    </section>
  </main>
  <script>
    const root = document.documentElement;
    const btn = document.getElementById("theme-toggle");
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      btn.textContent = next === "dark" ? "Light mode" : "Dark mode";
    });
  </script>
</body>
</html>`;
}

async function resolveStaticFile(urlPath: string): Promise<string | null> {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const cleanRel = decoded.replace(/^\/+/, "");
  if (!cleanRel || BLOCKED_FILES.has(cleanRel) || cleanRel.startsWith("node_modules/")) {
    return null;
  }

  const candidates = [
    path.resolve(__dirname, cleanRel),
    path.resolve(__dirname, "public", cleanRel),
  ];

  for (const fullPath of candidates) {
    if (!fullPath.startsWith(__dirname + path.sep)) {
      continue;
    }
    try {
      const stat = await fs.stat(fullPath);
      if (stat.isFile()) {
        return fullPath;
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  const reqUrl = req.url || "/";
  const pathname = reqUrl.split("?")[0];

  if (pathname === "/" || pathname === "/index.html") {
    try {
      const markdown = await fs.readFile(path.join(__dirname, "README.md"), "utf-8");
      const html = await marked.parse(markdown, { gfm: true });
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(renderPage(html));
    } catch (error) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(`Failed to render README.md: ${error instanceof Error ? error.message : String(error)}`);
    }
    return;
  }

  if (pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  const filePath = await resolveStaticFile(reqUrl);
  if (filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    try {
      const data = await fs.readFile(filePath);
      res.writeHead(200, { "Content-Type": contentType });
      res.end(data);
    } catch {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Internal Server Error");
    }
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not Found");
});

server.listen(PORT, HOST, () => {
  console.log(`README preview server listening at http://${HOST}:${PORT}`);
});
