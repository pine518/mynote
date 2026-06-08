import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MarkdownEditor } from "../src/components/MarkdownEditor";

describe("MarkdownEditor", () => {
  it("keeps edit text in the visible highlight layer while textarea handles input", () => {
    const { container } = render(<MarkdownEditor mode="edit" value={"# 标题\n\n普通内容"} onChange={vi.fn()} />);

    expect(screen.getByLabelText("笔记内容")).toHaveValue("# 标题\n\n普通内容");

    const highlight = container.querySelector(".markdown-highlight");
    const textarea = container.querySelector(".markdown-textarea");

    expect(highlight).not.toBeNull();
    expect(highlight).toHaveTextContent("# 标题");
    expect(highlight).toHaveTextContent("普通内容");
    expect(textarea).toHaveClass("markdown-textarea");
  });
});
