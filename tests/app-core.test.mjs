import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  STORAGE_KEY,
  THEME_STORAGE_KEY,
  THEMES,
  createNote,
  deleteNote,
  filterNotes,
  getNextTheme,
  getPreview,
  loadTheme,
  loadNotes,
  normalizeTheme,
  normalizeNotes,
  saveNotes,
  saveTheme,
  updateNote
} from "../app-core.js";

describe("note core", () => {
  it("creates notes with stable fields", () => {
    const note = createNote(new Date("2026-06-08T01:02:03.000Z"));

    assert.match(note.id, /^note-/);
    assert.equal(note.title, "无标题笔记");
    assert.equal(note.content, "");
    assert.equal(note.createdAt, "2026-06-08T01:02:03.000Z");
    assert.equal(note.updatedAt, "2026-06-08T01:02:03.000Z");
  });

  it("normalizes and sorts notes by updated time", () => {
    const notes = normalizeNotes([
      { id: "a", title: "", content: 1, updatedAt: "2026-06-08T00:00:00.000Z" },
      { id: "b", title: "晚些", content: "内容", updatedAt: "2026-06-08T02:00:00.000Z" },
      { title: "无效" }
    ]);

    assert.deepEqual(
      notes.map((note) => note.id),
      ["b", "a"]
    );
    assert.equal(notes[1].title, "无标题笔记");
    assert.equal(notes[1].content, "");
  });

  it("updates note content and keeps empty title user friendly", () => {
    const notes = [{ id: "n1", title: "旧标题", content: "", updatedAt: "2026-06-08T00:00:00.000Z" }];
    const next = updateNote(notes, "n1", { title: " ", content: "新的内容" }, new Date("2026-06-08T03:00:00.000Z"));

    assert.equal(next[0].title, "无标题笔记");
    assert.equal(next[0].content, "新的内容");
    assert.equal(next[0].updatedAt, "2026-06-08T03:00:00.000Z");
  });

  it("deletes notes and filters by title or content", () => {
    const notes = [
      { id: "a", title: "会议", content: "周一计划", updatedAt: "2026-06-08T01:00:00.000Z" },
      { id: "b", title: "灵感", content: "产品设计", updatedAt: "2026-06-08T02:00:00.000Z" }
    ];

    assert.deepEqual(
      deleteNote(notes, "a").map((note) => note.id),
      ["b"]
    );
    assert.deepEqual(
      filterNotes(notes, "设计").map((note) => note.id),
      ["b"]
    );
  });

  it("stores and restores notes from storage safely", () => {
    const storage = createMemoryStorage();
    const notes = [{ id: "n1", title: "存储", content: "文本", updatedAt: "2026-06-08T00:00:00.000Z" }];

    saveNotes(storage, notes);
    assert.ok(storage.getItem(STORAGE_KEY).includes("存储"));
    assert.deepEqual(loadNotes(storage), normalizeNotes(notes));

    storage.setItem(STORAGE_KEY, "not json");
    assert.deepEqual(loadNotes(storage), []);
  });

  it("creates readable previews", () => {
    assert.equal(getPreview("  第一行\n第二行  "), "第一行 第二行");
    assert.equal(getPreview(""), "暂无内容");
  });

  it("normalizes, toggles, and persists theme preference", () => {
    const storage = createMemoryStorage();

    assert.equal(normalizeTheme("unexpected"), THEMES.LIGHT);
    assert.equal(getNextTheme(THEMES.LIGHT), THEMES.DARK);
    assert.equal(getNextTheme(THEMES.DARK), THEMES.LIGHT);
    assert.equal(loadTheme(storage), THEMES.LIGHT);

    saveTheme(storage, THEMES.DARK);
    assert.equal(storage.getItem(THEME_STORAGE_KEY), THEMES.DARK);
    assert.equal(loadTheme(storage), THEMES.DARK);
  });
});

function createMemoryStorage() {
  const state = new Map();
  return {
    getItem(key) {
      return state.has(key) ? state.get(key) : null;
    },
    setItem(key, value) {
      state.set(key, String(value));
    }
  };
}
