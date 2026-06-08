import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createStaticServer } from "../scripts/static-server.mjs";

describe("static server", () => {
  it("serves the app shell and static assets", async () => {
    const server = createStaticServer({ root: process.cwd(), port: 0 });
    await listen(server);

    try {
      const { port } = server.address();
      const baseUrl = `http://127.0.0.1:${port}`;
      const html = await fetchText(`${baseUrl}/`);
      const css = await fetchText(`${baseUrl}/styles.css`);
      const js = await fetchText(`${baseUrl}/app.js`);

      assert.match(html, /id="notesList"/);
      assert.match(html, /id="contentInput"/);
      assert.match(html, /id="themeToggleButton"/);
      assert.match(html, /type="module" src="\.\/app\.js"/);
      assert.match(css, /\.app-shell/);
      assert.match(css, /\[data-theme="dark"\]/);
      assert.match(js, /addEventListener\("click", addNote\)/);
      assert.match(js, /addEventListener\("click", toggleTheme\)/);
    } finally {
      await close(server);
    }
  });

  it("blocks paths outside the project root", async () => {
    const server = createStaticServer({ root: process.cwd(), port: 0 });
    await listen(server);

    try {
      const { port } = server.address();
      const response = await fetch(`http://127.0.0.1:${port}/..%5cpackage.json`);
      assert.equal(response.status, 403);
    } finally {
      await close(server);
    }
  });
});

function listen(server) {
  return new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
}

function close(server) {
  return new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}

async function fetchText(url) {
  const response = await fetch(url);
  assert.equal(response.status, 200);
  return response.text();
}
