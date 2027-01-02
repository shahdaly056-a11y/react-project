import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCategories } from '../api/categories.js';
import {
  getBookmarks,
  createBookmark,
  updateBookmark,
  deleteBookmark,
} from '../api/bookmarks.js';
import { getBookmarkNotes } from '../api/Note.js';
import SearchBar from '../components/SearchBar.jsx';
import BookmarkCard from '../components/BookmarkCard.jsx';
import BookmarkDetailModal from '../components/BookmarkDetailsModal.jsx';

export default function BookmarkPage() {
  const queryClient = useQueryClient();
  const [searchItem, setSearchItem] = useState('');
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [selectedBookmark, setSelectedBookmark] = useState(null);

  const deleteBookmarkMutation = useMutation({
    mutationFn: deleteBookmark,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      setSelectedBookmark(null);
    },
  });
   

  const updateBookmarkMutation = useMutation({
    mutationFn: ({ id, payload }) => updateBookmark(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookmarks'] }),
  });

  function handleDelete(id) {
    if (window.confirm('Delete this bookmark?')) {
      deleteBookmarkMutation.mutate(id);
    }
  }

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
    refetch: refetchCategories,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const {
    data: bookmarks = [],
    isLoading: isBookmarksLoading,
    isError: isBookmarksError,
    error: bookmarksError,
  } = useQuery({
    queryKey: ['bookmarks'],
    queryFn: getBookmarks,
  });

  const { data: notesCountByBookmark = {} } = useQuery({
    queryKey: ['notes-count', bookmarks.map((bookmark) => bookmark.id).join(',')],
    queryFn: async () => {
      const results = await Promise.allSettled(
        bookmarks.map(async (bookmark) => {
          const bookmarkNotes = await getBookmarkNotes(Number(bookmark.id));
          return [String(bookmark.id), bookmarkNotes.length];
        })
      );
      return Object.fromEntries(
        results
          .filter((result) => result.status === 'fulfilled')
          .map((result) => result.value)
      );
    },
    enabled: bookmarks.length > 0,
  });

  const notesCount = Object.values(notesCountByBookmark).reduce(
    (total, count) => total + count,
    0
  );

  const addBookmarkMutation = useMutation({
    mutationFn: createBookmark,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      setUrl('');
      setTitle('');
      setCategoryId('');
    },
  });

  const categoryNames = useMemo(() => {
    return new Map(
      categories.map((category) => [
        String(category.id),
        category.name ?? category.categoryName,
      ])
    );
  }, [categories]);

  const filteredBookmarks = useMemo(() => {
    const q = searchItem.trim().toLowerCase();
    const list = Array.isArray(bookmarks) ? bookmarks : [];
    if (!q) return list;
    return list.filter((bookmark) =>
      (bookmark.title ?? bookmark.url ?? '').toLowerCase().includes(q)
    );
  }, [bookmarks, searchItem]);

  function handleQuickSave(event) {
    event.preventDefault();
    if (!url.trim()) return;

    addBookmarkMutation.mutate({
      url: url.trim(),
      title: title.trim() || url.trim(),
      categoryId: Number(categoryId),
    });
  }

  function handleToggleFavorite(bookmark) {
    const resolvedCategoryId = Number(
      bookmark.categoryId ?? bookmark.category?.id
    );
    if (!bookmark.url || !Number.isInteger(resolvedCategoryId)) return;

    updateBookmarkMutation.mutate({
      id: bookmark.id,
      payload: {
        url: bookmark.url,
        title: bookmark.title || bookmark.url,
        categoryId: resolvedCategoryId,
        isFavorite: !bookmark.isFavorite,
        isArchived: Boolean(bookmark.isArchived),
      },
    });
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <SearchBar
        query={searchItem}
        onQueryChange={(value) => setSearchItem(value)}
      />

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-40 w-full rounded-xl border border-slate-200 bg-white p-6 font-medium shadow-sm">
          Total Bookmarks
          <p className="py-4 text-2xl font-bold">{bookmarks.length}</p>
        </div>

        <div className="h-40 w-full rounded-xl border border-slate-200 bg-white p-6 font-medium shadow-sm">
          Categories
          <p className="py-4 text-2xl font-bold">{categories.length}</p>
        </div>

        <div className="h-40 w-full rounded-xl border border-slate-200 bg-white p-6 font-medium shadow-sm">
          Notes
          <p className="py-4 text-2xl font-bold">{notesCount}</p>
        </div>
      </div>

      <div className="mt-9">
        <form
          onSubmit={handleQuickSave}
          className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-slate-900">Quick Save</h2>
          <div className="mt-4 grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <input
              type="url"
              required
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="Paste URL..."
              className="h-11 w-full rounded-lg border border-slate-300 px-4 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Title..."
              className="h-11 w-full rounded-lg border border-slate-300 px-4 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
            <select
              required
              disabled={isCategoriesLoading || isCategoriesError || categories.length === 0}
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="h-11 w-full rounded-lg border border-slate-300 px-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            >
              <option value="">
                {isCategoriesLoading
                  ? 'Loading categories...'
                  : isCategoriesError
                    ? 'Could not load categories'
                    : categories.length === 0
                      ? 'Create a category first'
                      : 'Select category...'}
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name ?? cat.categoryName}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={addBookmarkMutation.isPending}
              className="h-11 w-full rounded-lg bg-indigo-600 px-4 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {addBookmarkMutation.isPending ? 'Saving...' : '+ Add Bookmark'}
            </button>
          </div>
          {isCategoriesError && (
            <div className="mt-3 flex items-center gap-3 text-sm text-red-600">
              <span>Could not load categories. Check your API connection.</span>
              <button
                type="button"
                onClick={() => refetchCategories()}
                className="font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}
          {!isCategoriesLoading && !isCategoriesError && categories.length === 0 && (
            <p className="mt-3 text-sm text-slate-500">
              No categories are available. Add one from the Categories page first.
            </p>
          )}
          {addBookmarkMutation.isError && (
            <p className="mt-3 text-sm text-red-600">
              {addBookmarkMutation.error?.response?.data?.message ||
                addBookmarkMutation.error?.message ||
                'Could not save bookmark.'}
            </p>
          )}
        </form>
      </div>
      <section className="mt-8">
        {isBookmarksLoading && <p className="text-slate-500">Loading bookmarks...</p>}
        {isBookmarksError && (
          <p className="text-red-600">
            {bookmarksError?.response?.data?.message ||
              bookmarksError?.message ||
              'Failed to load bookmarks. Check API / token.'}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredBookmarks.map((b) => {
            const categoryName =
              b.categoryName ||
              b.category?.name ||
              b.category?.categoryName ||
              categoryNames.get(String(b.categoryId ?? b.category?.id)) ||
              'Uncategorized';
            const bookmarkWithNotes = {
              ...b,
              notesCount: notesCountByBookmark[String(b.id)] ?? b.notesCount ?? 0,
            };
            return (
              <BookmarkCard
                key={b.id}
                bookmark={bookmarkWithNotes}
                categoryName={categoryName}
                onSelect={(item) => setSelectedBookmark(item)}
                onEdit={(item) => setSelectedBookmark(item)}
                onDelete={handleDelete}
                onToggleFavorite={handleToggleFavorite}
              />
            );
          })}
        </div>
        {!isBookmarksLoading && !isBookmarksError && filteredBookmarks.length === 0 && (
          <p className="mt-6 text-center text-slate-500">
            {searchItem.trim() ? 'No bookmarks match your search.' : 'No bookmarks yet. Save your first link above.'}
          </p>
        )}
        {updateBookmarkMutation.isError && (
          <p className="mt-4 text-sm text-red-600">
            {updateBookmarkMutation.error?.response?.data?.message ||
              updateBookmarkMutation.error?.message ||
              'Could not update bookmark.'}
          </p>
        )}
      </section>

      <BookmarkDetailModal
        bookmark={selectedBookmark}
        categoryName={
          selectedBookmark?.category?.name ||
          selectedBookmark?.categoryName ||
          categoryNames.get(String(selectedBookmark?.categoryId ?? selectedBookmark?.category?.id)) ||
          'Uncategorized'
        }
        onClose={() => setSelectedBookmark(null)}
        onDelete={handleDelete}
        isDeleting={deleteBookmarkMutation.isPending}
      />
    </main>
  );
}