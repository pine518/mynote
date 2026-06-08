import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "../src/App";

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("renders the default welcome note and saves Markdown edits", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { name: "MyNote" })).toBeInTheDocument();
    expect(screen.getByDisplayValue("欢迎使用 MyNote")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "编辑模式" })).toHaveAttribute("aria-pressed", "true");

    await user.clear(screen.getByLabelText("笔记标题"));
    await user.type(screen.getByLabelText("笔记标题"), "项目计划");
    await user.clear(screen.getByLabelText("笔记内容"));
    await user.type(screen.getByLabelText("笔记内容"), "# 标题\n\n**重点** 内容");

    expect(screen.getByRole("option", { name: /项目计划/ })).toBeInTheDocument();
    expect(window.localStorage.getItem("mynote.notes.v1")).toContain("**重点** 内容");
  });

  it("switches between Markdown edit and preview modes", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.clear(screen.getByLabelText("笔记内容"));
    await user.type(screen.getByLabelText("笔记内容"), "# 一级标题\n\n- 任务 A\n- 任务 B");
    await user.click(screen.getByRole("button", { name: "预览模式" }));

    expect(screen.getByRole("button", { name: "预览模式" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { name: "一级标题", level: 1 })).toBeInTheDocument();
    expect(screen.getByText("任务 A")).toBeInTheDocument();
    expect(screen.queryByLabelText("笔记内容")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "编辑模式" }));
    expect(screen.getByLabelText("笔记内容")).toHaveValue("# 一级标题\n\n- 任务 A\n- 任务 B");
  });

  it("creates notes, filters by Markdown content, and deletes the active note", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "新建笔记" }));
    await user.clear(screen.getByLabelText("笔记标题"));
    await user.type(screen.getByLabelText("笔记标题"), "会议纪要");
    await user.type(screen.getByLabelText("笔记内容"), "## 预算审批");

    expect(screen.getByTestId("note-count")).toHaveTextContent("2 条笔记");

    await user.type(screen.getByPlaceholderText("搜索标题或内容"), "预算");
    expect(screen.getByRole("option", { name: /会议纪要/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /欢迎使用 MyNote/ })).not.toBeInTheDocument();

    await user.clear(screen.getByPlaceholderText("搜索标题或内容"));
    await user.click(screen.getByRole("button", { name: "删除" }));

    expect(screen.getByTestId("note-count")).toHaveTextContent("1 条笔记");
    expect(screen.queryByRole("option", { name: /会议纪要/ })).not.toBeInTheDocument();
  });

  it("shows empty state after deleting all notes and can recover", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "删除" }));
    expect(screen.getByRole("heading", { name: "选择或新建一条笔记" })).toBeInTheDocument();

    const emptyState = screen.getByText("左侧用于管理笔记列表，右侧用于编辑当前笔记内容。").closest(".empty-state");
    expect(emptyState).not.toBeNull();

    await user.click(within(emptyState as HTMLElement).getByRole("button", { name: "新建笔记" }));
    expect(screen.getByDisplayValue("无标题笔记")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "编辑模式" })).toHaveAttribute("aria-pressed", "true");
  });

  it("toggles and persists theme", async () => {
    const user = userEvent.setup();
    render(<App />);

    const button = screen.getByRole("button", { name: "浅色模式" });
    await user.click(button);

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem("mynote.theme.v1")).toBe("dark");
    expect(screen.getByRole("button", { name: "深色模式" })).toHaveAttribute("aria-pressed", "true");
  });
});
