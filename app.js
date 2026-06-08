import {
  createNote,
  deleteNote,
  filterNotes,
  formatNoteTime,
  getNextTheme,
  getPreview,
  loadTheme,
  loadNotes,
  saveNotes,
  saveTheme,
  updateNote
} from "./app-core.js";

const elements = {
  noteCount: document.querySelector("#noteCount"),
  newNoteButton: document.querySelector("#newNoteButton"),
  emptyNewNoteButton: document.querySelector("#emptyNewNoteButton"),
  searchInput: document.querySelector("#searchInput"),
  notesList: document.querySelector("#notesList"),
  themeToggleButton: document.querySelector("#themeToggleButton"),
  themeToggleLabel: document.querySelector("#themeToggleLabel"),
  emptyState: document.querySelector("#emptyState"),
  editorForm: document.querySelector("#editorForm"),
  savedStatus: document.querySelector("#savedStatus"),
  deleteNoteButton: document.querySelector("#deleteNoteButton"),
  titleInput: document.querySelector("#titleInput"),
  contentInput: document.querySelector("#contentInput")
};

let notes = loadNotes(window.localStorage);
let activeNoteId = notes[0]?.id ?? null;
let saveTimer = null;
let activeTheme = loadTheme(window.localStorage);

if (notes.length === 0) {
  const firstNote = createNote();
  firstNote.title = "欢迎使用 MyNote";
  firstNote.content = "在右侧编辑内容，左侧会自动保存并展示笔记列表。";
  notes = [firstNote];
  activeNoteId = firstNote.id;
  persist();
}

render();

elements.newNoteButton.addEventListener("click", addNote);
elements.emptyNewNoteButton.addEventListener("click", addNote);
elements.searchInput.addEventListener("input", renderList);
elements.themeToggleButton.addEventListener("click", toggleTheme);
elements.deleteNoteButton.addEventListener("click", removeActiveNote);
elements.titleInput.addEventListener("input", handleEditorInput);
elements.contentInput.addEventListener("input", handleEditorInput);

function addNote() {
  const note = createNote();
  notes = [note, ...notes];
  activeNoteId = note.id;
  elements.searchInput.value = "";
  persist();
  render();
  elements.titleInput.focus();
  elements.titleInput.select();
}

function removeActiveNote() {
  if (!activeNoteId) {
    return;
  }

  notes = deleteNote(notes, activeNoteId);
  activeNoteId = notes[0]?.id ?? null;
  persist();
  render();
}

function handleEditorInput() {
  if (!activeNoteId) {
    return;
  }

  notes = updateNote(notes, activeNoteId, {
    title: elements.titleInput.value,
    content: elements.contentInput.value
  });
  persist();
  renderList();
  setSavedStatus("已保存");
}

function render() {
  renderTheme();
  renderList();
  renderEditor();
}

function toggleTheme() {
  activeTheme = getNextTheme(activeTheme);
  saveTheme(window.localStorage, activeTheme);
  renderTheme();
}

function renderTheme() {
  const isDark = activeTheme === "dark";
  document.documentElement.dataset.theme = activeTheme;
  elements.themeToggleButton.setAttribute("aria-pressed", String(isDark));
  elements.themeToggleButton.title = isDark ? "切换到浅色模式" : "切换到深色模式";
  elements.themeToggleLabel.textContent = isDark ? "深色模式" : "浅色模式";
}

function renderList() {
  const visibleNotes = filterNotes(notes, elements.searchInput.value);
  elements.noteCount.textContent = `${notes.length} 条笔记`;
  elements.notesList.innerHTML = "";

  if (visibleNotes.length === 0) {
    const empty = document.createElement("p");
    empty.className = "note-preview";
    empty.textContent = "没有匹配的笔记";
    elements.notesList.append(empty);
    return;
  }

  visibleNotes.forEach((note) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = `note-item${note.id === activeNoteId ? " active" : ""}`;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", String(note.id === activeNoteId));
    item.addEventListener("click", () => {
      activeNoteId = note.id;
      render();
    });

    const title = document.createElement("span");
    title.className = "note-title";
    title.textContent = note.title;

    const preview = document.createElement("span");
    preview.className = "note-preview";
    preview.textContent = getPreview(note.content);

    const meta = document.createElement("span");
    meta.className = "note-meta";
    meta.textContent = `更新于 ${formatNoteTime(note.updatedAt)}`;

    item.append(title, preview, meta);
    elements.notesList.append(item);
  });
}

function renderEditor() {
  const activeNote = notes.find((note) => note.id === activeNoteId);
  const hasActiveNote = Boolean(activeNote);
  elements.emptyState.hidden = hasActiveNote;
  elements.editorForm.classList.toggle("is-hidden", !hasActiveNote);

  if (!activeNote) {
    elements.titleInput.value = "";
    elements.contentInput.value = "";
    return;
  }

  if (document.activeElement !== elements.titleInput) {
    elements.titleInput.value = activeNote.title;
  }

  if (document.activeElement !== elements.contentInput) {
    elements.contentInput.value = activeNote.content;
  }

  setSavedStatus(`已保存 · ${formatNoteTime(activeNote.updatedAt)}`);
}

function persist() {
  saveNotes(window.localStorage, notes);
}

function setSavedStatus(message) {
  window.clearTimeout(saveTimer);
  elements.savedStatus.textContent = message;
  saveTimer = window.setTimeout(() => {
    const activeNote = notes.find((note) => note.id === activeNoteId);
    elements.savedStatus.textContent = activeNote ? `已保存 · ${formatNoteTime(activeNote.updatedAt)}` : "已保存";
  }, 900);
}
