import { createServer } from "node:http";
import { extname, join, relative, resolve } from "node:path";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const contentTypes = {
  ".html": "text/html;charset=utf-8",
  ".css": "text/css;charset=utf-8",
  ".js": "text/javascript;charset=utf-8"
};

export function createStaticServer({ root = process.cwd(), host = "127.0.0.1", port = 4173 } = {}) {
  const resolvedRoot = resolve(root);

  return createServer(async (request, response) => {
    const url = new URL(request.url || "/", `http://${host}:${port}`);
    const requestedPath = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.slice(1));
    const filePath = resolve(join(resolvedRoot, requestedPath));

    const relativePath = relative(resolvedRoot, filePath);

    if (relativePath.startsWith("..") || relativePath === ".." || resolve(relativePath) === relativePath) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    try {
      const data = await readFile(filePath);
      response.writeHead(200, {
        "Content-Type": contentTypes[extname(filePath)] || "application/octet-stream"
      });
      response.end(data);
    } catch {
      response.writeHead(404);
      response.end("Not found");
    }
  });
}

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isCli) {
  const port = Number(process.env.PORT || 4173);
  const host = process.env.HOST || "127.0.0.1";
  const server = createStaticServer({ root: process.cwd(), host, port });

  server.listen(port, host, () => {
    console.log(`MyNote is running at http://${host}:${port}`);
  });
}
