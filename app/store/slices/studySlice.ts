import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type NoteSaveStatus = "idle" | "saving" | "savedDb" | "savedLocal";

export interface StudyState {
  bookmarksByRealm: Record<string, string[]>;
  notesByRealm: Record<string, Record<string, string>>;
  noteStatusByRealm: Record<string, NoteSaveStatus>;
  sidebarCollapsedByRealm: Record<string, boolean>;
  hydratedRealms: Record<string, boolean>;
}

const CLIENT_ID = "default-learner";

function bookmarksStorageKey(realmSlug: string): string {
  return realmSlug === "anatomy" ? "wow-saved-organs" : `wow-saved-${realmSlug}`;
}

function notesStorageKey(realmSlug: string): string {
  return realmSlug === "anatomy" ? "wow-organ-notes" : `wow-notes-${realmSlug}`;
}

function sidebarStorageKey(realmSlug: string): string {
  return `world.sidebar.collapsed.${realmSlug}`;
}

function readLocalBookmarks(realmSlug: string, defaultSlugs: string[] = []): string[] {
  if (typeof window === "undefined") return defaultSlugs;
  try {
    const raw = window.localStorage.getItem(bookmarksStorageKey(realmSlug));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((v): v is string => typeof v === "string");
    }
  } catch {
    // Ignore storage errors in restricted contexts.
  }
  return defaultSlugs;
}

function writeLocalBookmarks(realmSlug: string, slugs: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(bookmarksStorageKey(realmSlug), JSON.stringify(slugs));
  } catch {
    // Ignore storage errors.
  }
}

function readLocalNotes(realmSlug: string): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(notesStorageKey(realmSlug));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const clean: Record<string, string> = {};
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof v === "string") clean[k] = v;
        }
        return clean;
      }
    }
  } catch {
    // Ignore storage errors.
  }
  return {};
}

function writeLocalNotes(realmSlug: string, notes: Record<string, string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(notesStorageKey(realmSlug), JSON.stringify(notes));
  } catch {
    // Ignore storage errors.
  }
}

function readLocalSidebar(realmSlug: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(sidebarStorageKey(realmSlug)) === "true";
  } catch {
    return false;
  }
}

const initialState: StudyState = {
  bookmarksByRealm: {
    anatomy: ["heart"],
  },
  notesByRealm: {},
  noteStatusByRealm: {},
  sidebarCollapsedByRealm: {},
  hydratedRealms: {},
};

export const hydrateRealmStudy = createAsyncThunk(
  "study/hydrateRealmStudy",
  async ({ realmSlug, defaultBookmarks = [] }: { realmSlug: string; defaultBookmarks?: string[] }) => {
    const localBookmarks = readLocalBookmarks(realmSlug, defaultBookmarks);
    const localNotes = readLocalNotes(realmSlug);
    const sidebarCollapsed = readLocalSidebar(realmSlug);

    let bookmarks = localBookmarks;
    let notes = { ...localNotes };

    try {
      const [bmRes, notesRes] = await Promise.all([
        fetch(`/api/bookmarks?clientId=${CLIENT_ID}&realmSlug=${encodeURIComponent(realmSlug)}`),
        fetch(`/api/notes?clientId=${CLIENT_ID}&realmSlug=${encodeURIComponent(realmSlug)}`),
      ]);

      if (bmRes.ok) {
        const data = (await bmRes.json()) as {
          persisted?: boolean;
          bookmarks?: Array<{ specimenSlug: string }>;
        };
        if (data.persisted && Array.isArray(data.bookmarks)) {
          const remoteSlugs = data.bookmarks.map((b) => b.specimenSlug);
          if (remoteSlugs.length > 0 || localBookmarks.length === 0) {
            bookmarks = remoteSlugs;
            writeLocalBookmarks(realmSlug, bookmarks);
          }
        }
      }

      if (notesRes.ok) {
        const data = (await notesRes.json()) as {
          persisted?: boolean;
          notes?: Array<{ specimenSlug: string; content: string }>;
        };
        if (data.persisted && Array.isArray(data.notes) && data.notes.length > 0) {
          for (const row of data.notes) {
            notes[row.specimenSlug] = row.content;
          }
          writeLocalNotes(realmSlug, notes);
        }
      }
    } catch {
      // Offline / fallback mode keeps localStorage values.
    }

    return { realmSlug, bookmarks, notes, sidebarCollapsed };
  },
);

export const toggleRealmBookmark = createAsyncThunk(
  "study/toggleRealmBookmark",
  async ({ realmSlug, specimenSlug }: { realmSlug: string; specimenSlug: string }) => {
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: CLIENT_ID, realmSlug, specimenSlug }),
      });
      if (res.ok) {
        const data = (await res.json()) as { persisted?: boolean };
        return { realmSlug, persisted: Boolean(data.persisted) };
      }
    } catch {
      // Fall back to optimistic localStorage update.
    }
    return { realmSlug, persisted: false };
  },
);

export const saveRealmNote = createAsyncThunk(
  "study/saveRealmNote",
  async ({
    realmSlug,
    specimenSlug,
    content,
  }: {
    realmSlug: string;
    specimenSlug: string;
    content: string;
  }) => {
    try {
      const res = await fetch("/api/notes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: CLIENT_ID, realmSlug, specimenSlug, content }),
      });
      if (res.ok) {
        const data = (await res.json()) as { persisted?: boolean };
        return { realmSlug, persisted: Boolean(data.persisted) };
      }
    } catch {
      // Fall back to optimistic localStorage update.
    }
    return { realmSlug, persisted: false };
  },
);

const studySlice = createSlice({
  name: "study",
  initialState,
  reducers: {
    setSidebarCollapsed(
      state,
      action: PayloadAction<{ realmSlug: string; collapsed: boolean }>,
    ) {
      const { realmSlug, collapsed } = action.payload;
      state.sidebarCollapsedByRealm[realmSlug] = collapsed;
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(sidebarStorageKey(realmSlug), String(collapsed));
        } catch {
          // Keep current preference in memory.
        }
      }
    },
    resetNoteStatus(state, action: PayloadAction<string>) {
      state.noteStatusByRealm[action.payload] = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateRealmStudy.fulfilled, (state, action) => {
        const { realmSlug, bookmarks, notes, sidebarCollapsed } = action.payload;
        state.bookmarksByRealm[realmSlug] = bookmarks;
        state.notesByRealm[realmSlug] = notes;
        state.sidebarCollapsedByRealm[realmSlug] = sidebarCollapsed;
        state.hydratedRealms[realmSlug] = true;
      })
      .addCase(toggleRealmBookmark.pending, (state, action) => {
        const { realmSlug, specimenSlug } = action.meta.arg;
        const current = state.bookmarksByRealm[realmSlug] ?? [];
        const next = current.includes(specimenSlug)
          ? current.filter((s) => s !== specimenSlug)
          : [...current, specimenSlug];
        state.bookmarksByRealm[realmSlug] = next;
        writeLocalBookmarks(realmSlug, next);
      })
      .addCase(saveRealmNote.pending, (state, action) => {
        const { realmSlug, specimenSlug, content } = action.meta.arg;
        const next = { ...(state.notesByRealm[realmSlug] ?? {}), [specimenSlug]: content };
        state.notesByRealm[realmSlug] = next;
        state.noteStatusByRealm[realmSlug] = "saving";
        writeLocalNotes(realmSlug, next);
      })
      .addCase(saveRealmNote.fulfilled, (state, action) => {
        const { realmSlug, persisted } = action.payload;
        state.noteStatusByRealm[realmSlug] = persisted ? "savedDb" : "savedLocal";
      })
      .addCase(saveRealmNote.rejected, (state, action) => {
        state.noteStatusByRealm[action.meta.arg.realmSlug] = "savedLocal";
      });
  },
});

export const { setSidebarCollapsed, resetNoteStatus } = studySlice.actions;
export default studySlice.reducer;
