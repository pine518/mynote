export const STORAGE_KEY = "mynote.notes.v1";
export const THEME_STORAGE_KEY = "mynote.theme.v1";
export const THEMES = Object.freeze({
  LIGHT: "light",
  DARK: "dark"
});

export function createNote(now = new Date()) {
  const timestamp = normalizeDate(now);
  return {
    id: createId(timestamp),
    title: "无标题笔记",
    content: "",
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

export function normalizeNotes(notes) {
  if (!Array.isArray(notes)) {
    return [];
  }

  return notes
    .filter((note) => note && typeof note.id === "string")
    .map((note) => ({
      id: note.id,
      title: typeof note.title === "string" && note.title.trim() ? note.title : "无标题笔记",
      content: typeof note.content === "string" ? note.content : "",
      createdAt: note.createdAt || note.updatedAt || normalizeDate(new Date()),
      updatedAt: note.updatedAt || note.createdAt || normalizeDate(new Date())
    }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function updateNote(notes, id, patch, now = new Date()) {
  const timestamp = normalizeDate(now);
  return normalizeNotes(
    notes.map((note) => {
      if (note.id !== id) {
        return note;
      }

      return {
        ...note,
        ...patch,
        title: typeof patch.title === "string" && patch.title.trim() ? patch.title : "无标题笔记",
        updatedAt: timestamp
      };
    })
  );
}

export function deleteNote(notes, id) {
  return normalizeNotes(notes.filter((note) => note.id !== id));
}

export function filterNotes(notes, query) {
  const keyword = query.trim().toLowerCase();
  if (!keyword) {
    return normalizeNotes(notes);
  }

  return normalizeNotes(notes).filter((note) => {
    return `${note.title} ${note.content}`.toLowerCase().includes(keyword);
  });
}

export function getPreview(content) {
  const normalized = content.replace(/\s+/g, " ").trim();
  return normalized || "暂无内容";
}

export function formatNoteTime(value, locale = "zh-CN") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat(locale, {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

export function loadNotes(storage) {
  try {
    return normalizeNotes(JSON.parse(storage.getItem(STORAGE_KEY) || "[]"));
  } catch {
    return [];
  }
}

export function saveNotes(storage, notes) {
  storage.setItem(STORAGE_KEY, JSON.stringify(normalizeNotes(notes)));
}

export function normalizeTheme(value) {
  return value === THEMES.DARK ? THEMES.DARK : THEMES.LIGHT;
}

export function getNextTheme(theme) {
  return normalizeTheme(theme) === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
}

export function loadTheme(storage) {
  return normalizeTheme(storage.getItem(THEME_STORAGE_KEY));
}

export function saveTheme(storage, theme) {
  storage.setItem(THEME_STORAGE_KEY, normalizeTheme(theme));
}

function normalizeDate(value) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function createId(seed) {
  const random = Math.random().toString(36).slice(2, 9);
  return `note-${Date.parse(seed).toString(36)}-${random}`;
}
