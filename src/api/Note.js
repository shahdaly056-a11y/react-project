import { api } from './client';

function getNoteList(data) {
  if (Array.isArray(data)) return data;

  const nested = data?.items ?? data?.Items ?? data?.data ?? data?.Data ??
    data?.$values ?? data?.notes ?? data?.Notes;
  return nested && nested !== data ? getNoteList(nested) : [];
}

function normalizeNote(note) {
  const category = note.category ?? note.Category ?? null;
  const isPinned = note.isPinned ?? note.IsPinned ?? note.pinned ?? note.Pinned ?? false;

  return {
    ...note,
    id: note.id ?? note.Id ?? note.noteId ?? note.NoteId,
    title: note.title ?? note.Title ?? '',
    content: note.content ?? note.Content ?? '',
    categoryId: note.categoryId ?? note.CategoryId ?? category?.id ?? category?.Id,
    categoryName: note.categoryName ?? note.CategoryName ??
      category?.name ?? category?.Name ?? category?.categoryName ?? category?.CategoryName,
    isPinned: isPinned === true || String(isPinned).toLowerCase() === 'true',
    createdAt: note.createdAt ?? note.CreatedAt ?? note.createdOn ?? note.CreatedOn,
  };
}

export async function getNotes(filters = {}) {
  const params = {
    Category: filters.categoryId || undefined,
    Pinned: filters.pinned,
    searchWord: filters.search || undefined,
  };
  const { data } = await api.get('/notes', { params });
  return getNoteList(data).map(normalizeNote);
}

export async function createNote(payload) {
  const { data } = await api.post('/notes', {
    title: payload.title,
    content: payload.content,
    categoryId: Number(payload.categoryId),
  });
  return data ? normalizeNote(data) : data;
}

export async function updateNote(id, payload) {
  const { data } = await api.put(`/notes/${id}`, {
    title: payload.title,
    content: payload.content,
    categoryId: Number(payload.categoryId),
  });
  return data ? normalizeNote(data) : data;
}

export async function deleteNote(id) {
  const { data } = await api.delete(`/notes/${id}`);
  return data;
}

export async function toggleNotePin(id) {
  const { data } = await api.patch(`/notes/${id}/pin`);
  return data;
}

export async function getBookmarkNotes(bookmarkId) {
  const { data } = await api.get(`/bookmarks/${bookmarkId}/notes`);
  return getNoteList(data).map(normalizeNote);
}