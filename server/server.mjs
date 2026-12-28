// Servidor standalone do Simulado Guarda Municipal de Imperatriz.
// Zero dependências: só Node 24 (node:http + node:sqlite).
// - Serve o frontend (bundle React do espaço) em /
// - POST /actions {action, args} -> {data} | {error}
// - GET /_viewer -> {ok:true, result:null} (o SDK do cliente sonda esse
//   endpoint; num site público não há viewer logado)
// - GET /healthz -> {ok:true} (healthcheck da Coolify)

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { dispatchAction } from "./actions.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = join(here, "..", "public");
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
  });
  res.end(body);
}

async function serveStatic(req, res) {
  let urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (urlPath === "/") urlPath = "/index.html";
  const filePath = normalize(join(PUBLIC_DIR, urlPath));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  try {
    const st = await stat(filePath);
    if (!st.isFile()) throw new Error("not a file");
    const data = await readFile(filePath);
    const ext = extname(filePath);
    res.writeHead(200, {
      "content-type": MIME[ext] || "application/octet-stream",
      "content-length": data.length,
      // Assets com hash no nome podem ser cacheados por muito tempo;
      // o index.html, nunca (é a porta de entrada do app).
      "cache-control":
        urlPath === "/index.html"
          ? "no-cache"
          : "public, max-age=31536000, immutable",
    });
    res.end(data);
  } catch {
    // SPA: qualquer rota desconhecida volta para o index.
    if (req.method === "GET" && !urlPath.startsWith("/api")) {
      try {
        const data = await readFile(join(PUBLIC_DIR, "index.html"));
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": data.length,
          "cache-control": "no-cache",
        });
        res.end(data);
        return;
      } catch {
        // cai no 404 abaixo
      }
    }
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x");
    if (req.method === "GET" && url.pathname === "/healthz") {
      sendJson(res, 200, { ok: true });
      return;
    }
    if (req.method === "GET" && url.pathname === "/_viewer") {
      sendJson(res, 200, { ok: true, result: null });
      return;
    }
    if (req.method === "POST" && url.pathname === "/actions") {
      let body;
      try {
        body = JSON.parse(await readBody(req));
      } catch {
        sendJson(res, 400, { error: "JSON inválido." });
        return;
      }
      try {
        const data = dispatchAction(body?.action, body?.args ?? {});
        sendJson(res, 200, { data });
      } catch (err) {
        const status = err.status || 500;
        console.error(`[actions] ${body?.action} -> ${status}: ${err.message}`);
        sendJson(res, status, { error: err.message || "Erro interno." });
      }
      return;
    }
    if (req.method === "GET") {
      await serveStatic(req, res);
      return;
    }
    res.writeHead(405);
    res.end("Method not allowed");
  } catch (err) {
    console.error("[server]", err);
    if (!res.headersSent) sendJson(res, 500, { error: "Erro interno." });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Simulado Guarda Municipal no ar em http://${HOST}:${PORT}`);
  console.log(`DATA_DIR=${process.env.DATA_DIR || join(process.cwd(), "data")}`);
});
