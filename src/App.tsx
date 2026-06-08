import { useEffect, useMemo, useState } from "react";
import { MarkdownEditor, MarkdownMode } from "./components/MarkdownEditor";
import {
  Note,
  ThemeMode,
  createNote,
  deleteNote,
  filterNotes,
  formatNoteTime,
  getNextTheme,
  getPreview,
  loadNotes,
  loadTheme,
  saveNotes,
  saveTheme,
  updateNote
} from "./core/notes";

const WELCOME_TITLE = "欢迎使用 MyNote";
const WELCOME_CONTENT = "# 欢迎使用 MyNote\n\n在右侧编辑内容，左侧会自动保存并展示笔记列表。\n\n- 支持 Markdown 编辑\n- 支持预览渲染\n- 支持浅色和深色主题";
const BRAND_LOGO_SRC = `${import.meta.env.BASE_URL}brand/mynote-logo.svg`;

export function App() {
  const [notes, setNotes] = useState<Note[]>(() => {
    const storedNotes = loadNotes(window.localStorage);
    if (storedNotes.length > 0) {
      return storedNotes;
    }

    return [
      {
        ...createNote(),
        title: WELCOME_TITLE,
        content: WELCOME_CONTENT
      }
    ];
  });
  const [activeNoteId, setActiveNoteId] = useState<string | null>(() => notes[0]?.id ?? null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTheme, setActiveTheme] = useState<ThemeMode>(() => loadTheme(window.localStorage));
  const [savedFlash, setSavedFlash] = useState(false);
  const [markdownMode, setMarkdownMode] = useState<MarkdownMode>("edit");

  const activeNote = notes.find((note) => note.id === activeNoteId) ?? null;
  const visibleNotes = useMemo(() => filterNotes(notes, searchQuery), [notes, searchQuery]);

  useEffect(() => {
    saveNotes(window.localStorage, notes);
  }, [notes]);

  useEffect(() => {
    saveTheme(window.localStorage, activeTheme);
    document.documentElement.dataset.theme = activeTheme;
  }, [activeTheme]);

  useEffect(() => {
    if (!savedFlash) {
      return;
    }

    const timer = window.setTimeout(() => setSavedFlash(false), 900);
    return () => window.clearTimeout(timer);
  }, [savedFlash]);

  function handleAddNote() {
    const note = createNote();
    setNotes((current) => [note, ...current]);
    setActiveNoteId(note.id);
    setSearchQuery("");
    setMarkdownMode("edit");
  }

  function handleUpdateActiveNote(patch: Partial<Pick<Note, "title" | "content">>) {
    if (!activeNoteId) {
      return;
    }

    setNotes((current) => updateNote(current, activeNoteId, patch));
    setSavedFlash(true);
  }

  function handleDeleteActiveNote() {
    if (!activeNoteId) {
      return;
    }

    setNotes((current) => {
      const next = deleteNote(current, activeNoteId);
      setActiveNoteId(next[0]?.id ?? null);
      return next;
    });
  }

  function handleThemeToggle() {
    setActiveTheme((current) => getNextTheme(current));
  }

  const isDark = activeTheme === "dark";
  const savedStatus = activeNote
    ? savedFlash
      ? "已保存"
      : `已保存 · ${formatNoteTime(activeNote.updatedAt)}`
    : "已保存";

  return (
    <main className="app-shell" aria-label="笔记软件">
      <aside className="notes-sidebar" aria-label="笔记列表">
        <div className="sidebar-header">
          <div className="brand-lockup">
            <img className="brand-logo" src={BRAND_LOGO_SRC} alt="" aria-hidden="true" />
            <div>
              <h1>MyNote</h1>
              <p data-testid="note-count">{notes.length} 条笔记</p>
            </div>
          </div>
          <button className="icon-button primary" type="button" aria-label="新建笔记" title="新建笔记" onClick={handleAddNote}>
            +
          </button>
        </div>

        <label className="search-box" htmlFor="searchInput">
          <span aria-hidden="true">⌕</span>
          <input
            id="searchInput"
            type="search"
            placeholder="搜索标题或内容"
            autoComplete="off"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </label>

        <div className="notes-list" role="listbox" aria-label="笔记列表">
          {visibleNotes.length === 0 ? (
            <p className="note-preview">没有匹配的笔记</p>
          ) : (
            visibleNotes.map((note) => (
              <button
                key={note.id}
                type="button"
                className={`note-item${note.id === activeNoteId ? " active" : ""}`}
                role="option"
                aria-selected={note.id === activeNoteId}
                onClick={() => setActiveNoteId(note.id)}
              >
                <span className="note-title">{note.title.trim() ? note.title : "无标题笔记"}</span>
                <span className="note-preview">{getPreview(note.content)}</span>
                <span className="note-meta">更新于 {formatNoteTime(note.updatedAt)}</span>
              </button>
            ))
          )}
        </div>

        <div className="sidebar-footer">
          <button
            className="theme-toggle"
            type="button"
            aria-pressed={isDark}
            title={isDark ? "切换到浅色模式" : "切换到深色模式"}
            onClick={handleThemeToggle}
          >
            <span className="theme-toggle-icon" aria-hidden="true"></span>
            <span>{isDark ? "深色模式" : "浅色模式"}</span>
          </button>
        </div>
      </aside>

      <section className="editor-panel" aria-label="编辑区域">
        {!activeNote ? (
          <div className="empty-state">
            <div className="empty-mark" aria-hidden="true">
              ✎
            </div>
            <h2>选择或新建一条笔记</h2>
            <p>左侧用于管理笔记列表，右侧用于编辑当前笔记内容。</p>
            <button className="text-button" type="button" onClick={handleAddNote}>
              新建笔记
            </button>
          </div>
        ) : (
          <form className="editor-form" autoComplete="off">
            <header className="editor-toolbar">
              <div>
                <p className="editor-label">当前笔记</p>
                <p className="saved-status" aria-live="polite">
                  {savedStatus}
                </p>
              </div>
              <div className="editor-actions">
                <div className="mode-switch" aria-label="Markdown 模式">
                  <button
                    className="mode-button"
                    type="button"
                    aria-pressed={markdownMode === "edit"}
                    onClick={() => setMarkdownMode("edit")}
                  >
                    编辑模式
                  </button>
                  <button
                    className="mode-button"
                    type="button"
                    aria-pressed={markdownMode === "preview"}
                    onClick={() => setMarkdownMode("preview")}
                  >
                    预览模式
                  </button>
                </div>
                <button className="text-button danger" type="button" onClick={handleDeleteActiveNote}>
                  删除
                </button>
              </div>
            </header>

            <input
              className="title-input"
              type="text"
              placeholder="无标题笔记"
              aria-label="笔记标题"
              value={activeNote.title}
              onChange={(event) => handleUpdateActiveNote({ title: event.target.value, content: activeNote.content })}
            />
            <MarkdownEditor
              mode={markdownMode}
              value={activeNote.content}
              onChange={(content) => handleUpdateActiveNote({ title: activeNote.title, content })}
            />
          </form>
        )}
      </section>
    </main>
  );
}
