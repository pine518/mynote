export const STORAGE_KEY = "mynote.notes.v1";
export const THEME_STORAGE_KEY = "mynote.theme.v1";

export const THEMES = {
  LIGHT: "light",
  DARK: "dark"
} as const;

export type ThemeMode = (typeof THEMES)[keyof typeof THEMES];

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoteStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const UNTITLED_NOTE = "无标题笔记";
const EMPTY_PREVIEW = "暂无内容";

export function createNote(now: Date | string = new Date()): Note {
  const timestamp = normalizeDate(now);
  return {
    id: createId(timestamp),
    title: UNTITLED_NOTE,
    content: "",
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

export function normalizeNotes(notes: unknown): Note[] {
  if (!Array.isArray(notes)) {
    return [];
  }

  return notes
    .filter((note): note is Partial<Note> => Boolean(note) && typeof note.id === "string")
    .map((note) => {
      const fallbackDate = normalizeDate(new Date());
      return {
        id: note.id as string,
        title: typeof note.title === "string" && note.title.trim() ? note.title : UNTITLED_NOTE,
        content: typeof note.content === "string" ? note.content : "",
        createdAt: note.createdAt || note.updatedAt || fallbackDate,
        updatedAt: note.updatedAt || note.createdAt || fallbackDate
      };
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function updateNote(
  notes: Note[],
  id: string,
  patch: Partial<Pick<Note, "title" | "content">>,
  now: Date | string = new Date()
): Note[] {
  const timestamp = normalizeDate(now);
  return notes
    .map((note) => {
      if (note.id !== id) {
        return note;
      }

      return {
        ...note,
        ...patch,
        updatedAt: timestamp
      };
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function deleteNote(notes: Note[], id: string): Note[] {
  return normalizeNotes(notes.filter((note) => note.id !== id));
}

export function filterNotes(notes: Note[], query: string): Note[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) {
    return normalizeNotes(notes);
  }

  return normalizeNotes(notes).filter((note) => {
    return `${note.title} ${note.content}`.toLowerCase().includes(keyword);
  });
}

export function getPreview(content: string): string {
  const normalized = content.replace(/\s+/g, " ").trim();
  return normalized || EMPTY_PREVIEW;
}

export function formatNoteTime(value: string, locale = "zh-CN"): string {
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

export function loadNotes(storage: NoteStorage): Note[] {
  try {
    return normalizeNotes(JSON.parse(storage.getItem(STORAGE_KEY) || "[]"));
  } catch {
    return [];
  }
}

export function saveNotes(storage: NoteStorage, notes: Note[]): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(normalizeNotes(notes)));
}

export function normalizeTheme(value: unknown): ThemeMode {
  return value === THEMES.DARK ? THEMES.DARK : THEMES.LIGHT;
}

export function getNextTheme(theme: ThemeMode): ThemeMode {
  return normalizeTheme(theme) === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
}

export function loadTheme(storage: NoteStorage): ThemeMode {
  return normalizeTheme(storage.getItem(THEME_STORAGE_KEY));
}

export function saveTheme(storage: NoteStorage, theme: ThemeMode): void {
  storage.setItem(THEME_STORAGE_KEY, normalizeTheme(theme));
}

function normalizeDate(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function createId(seed: string): string {
  const random = Math.random().toString(36).slice(2, 9);
  return `note-${Date.parse(seed).toString(36)}-${random}`;
}
