
import { api } from './client';

function getBookmarkList(data) {
  if (Array.isArray(data)) return data;

  const nested = data?.items ?? data?.Items ?? data?.data ?? data?.Data ??
    data?.$values ?? data?.bookmarks ?? data?.Bookmarks;
  if (nested && nested !== data) return getBookmarkList(nested);
  return [];
}

function normalizeBookmark(bookmark) {
  if (!bookmark || typeof bookmark !== 'object') return bookmark;

  const category = bookmark.category ?? bookmark.Category ?? null;
  const isFavorite = bookmark.isFavorite ?? bookmark.IsFavorite ?? false;
  const isArchived = bookmark.isArchived ?? bookmark.IsArchived ?? false;
  return {
    ...bookmark,
    id: bookmark.id ?? bookmark.Id ?? bookmark.bookmarkId ?? bookmark.BookmarkId,
    title: bookmark.title ?? bookmark.Title ?? '',
    url: bookmark.url ?? bookmark.Url ?? '',
    categoryId: bookmark.categoryId ?? bookmark.CategoryId ?? category?.id ?? category?.Id,
    categoryName: bookmark.categoryName ?? bookmark.CategoryName ??
      category?.name ?? category?.Name ?? category?.categoryName ?? category?.CategoryName,
    category,
    isFavorite: isFavorite === true || String(isFavorite).toLowerCase() === 'true',
    isArchived: isArchived === true || String(isArchived).toLowerCase() === 'true',
    createdAt: bookmark.createdAt ?? bookmark.CreatedAt ?? bookmark.createdOn ?? bookmark.CreatedOn,
  };
}

export async function getBookmarks(filters = {}) {
  const params = {
    CategoryId: filters.categoryId,
    IsFavorite: filters.isFavorite,
    IsArchived: filters.isArchived,
    Search: filters.search,
  };

  Object.keys(params).forEach((key) => {
    if (
      params[key] === undefined ||
      params[key] === null ||
      params[key] === ''
    ) {
      delete params[key];
    }
  });

  const { data } = await api.get('/bookmarks', { params });
  return getBookmarkList(data).map(normalizeBookmark);
}

export async function getBookmarkById(id) {
  const { data } = await api.get(`/bookmarks/${id}`);
  return normalizeBookmark(data);
}

export async function createBookmark(payload) {
  const { data } = await api.post('/bookmarks', {
    url: payload.url,
    title: payload.title,
    categoryId: Number(payload.categoryId),
  });
  return normalizeBookmark(data);
}

export async function updateBookmark(id, payload) {
  const { data } = await api.put(`/bookmarks/${id}`, {
    url: payload.url,
    title: payload.title,
    categoryId: Number(payload.categoryId),
    isFavorite: Boolean(payload.isFavorite),
    isArchived: Boolean(payload.isArchived),
  });
  return normalizeBookmark(data);
}

export async function deleteBookmark(id) {
  const { data } = await api.delete(`/bookmarks/${id}`);
  return data;
}
