import { describe, expect, it } from "vitest";
import {
  STORAGE_KEY,
  THEME_STORAGE_KEY,
  THEMES,
  createNote,
  deleteNote,
  filterNotes,
  getNextTheme,
  getPreview,
  loadNotes,
  loadTheme,
  normalizeNotes,
  normalizeTheme,
  saveNotes,
  saveTheme,
  updateNote
} from "../src/core/notes";

describe("note core", () => {
  it("creates notes with stable fields", () => {
    const note = createNote(new Date("2026-06-08T01:02:03.000Z"));

    expect(note.id).toMatch(/^note-/);
    expect(note.title).toBe("无标题笔记");
    expect(note.content).toBe("");
    expect(note.createdAt).toBe("2026-06-08T01:02:03.000Z");
    expect(note.updatedAt).toBe("2026-06-08T01:02:03.000Z");
  });

  it("normalizes and sorts notes by updated time", () => {
    const notes = normalizeNotes([
      { id: "a", title: "", content: 1, updatedAt: "2026-06-08T00:00:00.000Z" },
      { id: "b", title: "晚些", content: "内容", updatedAt: "2026-06-08T02:00:00.000Z" },
      { title: "无效" }
    ]);

    expect(notes.map((note) => note.id)).toEqual(["b", "a"]);
    expect(notes[1].title).toBe("无标题笔记");
    expect(notes[1].content).toBe("");
  });

  it("updates note content while allowing in-progress empty titles", () => {
    const notes = [
      {
        id: "n1",
        title: "旧标题",
        content: "",
        createdAt: "2026-06-08T00:00:00.000Z",
        updatedAt: "2026-06-08T00:00:00.000Z"
      }
    ];
    const next = updateNote(notes, "n1", { title: " ", content: "新的内容" }, new Date("2026-06-08T03:00:00.000Z"));

    expect(next[0].title).toBe(" ");
    expect(next[0].content).toBe("新的内容");
    expect(next[0].updatedAt).toBe("2026-06-08T03:00:00.000Z");

    expect(normalizeNotes(next)[0].title).toBe("无标题笔记");
  });

  it("deletes notes and filters by title or content", () => {
    const notes = [
      {
        id: "a",
        title: "会议",
        content: "周一计划",
        createdAt: "2026-06-08T01:00:00.000Z",
        updatedAt: "2026-06-08T01:00:00.000Z"
      },
      {
        id: "b",
        title: "灵感",
        content: "产品设计",
        createdAt: "2026-06-08T02:00:00.000Z",
        updatedAt: "2026-06-08T02:00:00.000Z"
      }
    ];

    expect(deleteNote(notes, "a").map((note) => note.id)).toEqual(["b"]);
    expect(filterNotes(notes, "设计").map((note) => note.id)).toEqual(["b"]);
  });

  it("stores and restores notes from storage safely", () => {
    const storage = createMemoryStorage();
    const notes = [
      {
        id: "n1",
        title: "存储",
        content: "文本",
        createdAt: "2026-06-08T00:00:00.000Z",
        updatedAt: "2026-06-08T00:00:00.000Z"
      }
    ];

    saveNotes(storage, notes);
    expect(storage.getItem(STORAGE_KEY)).toContain("存储");
    expect(loadNotes(storage)).toEqual(normalizeNotes(notes));

    storage.setItem(STORAGE_KEY, "not json");
    expect(loadNotes(storage)).toEqual([]);
  });

  it("creates readable previews", () => {
    expect(getPreview("  第一行\n第二行  ")).toBe("第一行 第二行");
    expect(getPreview("")).toBe("暂无内容");
  });

  it("normalizes, toggles, and persists theme preference", () => {
    const storage = createMemoryStorage();

    expect(normalizeTheme("unexpected")).toBe(THEMES.LIGHT);
    expect(getNextTheme(THEMES.LIGHT)).toBe(THEMES.DARK);
    expect(getNextTheme(THEMES.DARK)).toBe(THEMES.LIGHT);
    expect(loadTheme(storage)).toBe(THEMES.LIGHT);

    saveTheme(storage, THEMES.DARK);
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe(THEMES.DARK);
    expect(loadTheme(storage)).toBe(THEMES.DARK);
  });
});

function createMemoryStorage() {
  const state = new Map<string, string>();
  return {
    getItem(key: string) {
      return state.has(key) ? state.get(key) ?? null : null;
    },
    setItem(key: string, value: string) {
      state.set(key, String(value));
    }
  };
}
