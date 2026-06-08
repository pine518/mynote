import { expect, test, _electron as electron } from "@playwright/test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

test("desktop app supports core Markdown note workflow", async () => {
  test.setTimeout(60_000);
  const userDataDir = mkdtempSync(path.join(tmpdir(), "mynote-e2e-"));
  const app = await electron.launch({
    args: [path.resolve(".")],
    env: {
      ...process.env,
      NODE_ENV: "test",
      MYNOTE_USER_DATA_DIR: userDataDir
    }
  });

  try {
    const page = await app.firstWindow();
    await expect(page.getByRole("heading", { name: "MyNote" })).toBeVisible();
    await expect(page.getByLabel("笔记标题")).toHaveValue("欢迎使用 MyNote");

    await page.getByRole("button", { name: "新建笔记" }).click();
    await page.getByLabel("笔记标题").fill("桌面 Markdown 测试");
    await page.getByLabel("笔记内容").fill("# 桌面预览\n\n- Electron 正常\n- Markdown 正常");
    await expect(page.locator(".markdown-highlight")).toContainText("Markdown 正常");
    await expect(page.locator(".markdown-textarea")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

    await expect(page.getByRole("option", { name: /桌面 Markdown 测试/ })).toBeVisible();
    await page.getByRole("button", { name: "预览模式" }).click();
    const preview = page.getByLabel("Markdown 预览");
    await expect(preview.getByRole("heading", { name: "桌面预览", level: 1 })).toBeVisible();
    await expect(preview.getByText("Markdown 正常")).toBeVisible();

    await page.getByRole("button", { name: "编辑模式" }).click();
    await expect(page.getByLabel("笔记内容")).toHaveValue("# 桌面预览\n\n- Electron 正常\n- Markdown 正常");

    await page.getByPlaceholder("搜索标题或内容").fill("Markdown");
    await expect(page.getByRole("option", { name: /桌面 Markdown 测试/ })).toBeVisible();

    await page.getByRole("button", { name: "浅色模式" }).click();
    await expect(page.getByRole("button", { name: "深色模式" })).toBeVisible();

    await page.getByRole("button", { name: "删除" }).click();
    await expect(page.getByRole("option", { name: /桌面 Markdown 测试/ })).toHaveCount(0);
  } finally {
    await app.close();
    rmSync(userDataDir, { recursive: true, force: true });
  }
});
