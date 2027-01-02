import { X, ExternalLink, Trash2, Copy, Check, Star, Archive } from 'lucide-react';
import { useState } from 'react';

export default function BookmarkDetailsModal({
  bookmark,
  categoryName,
  onClose,
  onDelete,
  isDeleting = false,
}) {
  const [copied, setCopied] = useState(false);

  if (!bookmark) return null;

  const isFavorite = bookmark.isFavorite ?? bookmark.IsFavorite ?? false;
  const isArchived = bookmark.isArchived ?? bookmark.IsArchived ?? false;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(bookmark.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-600">
              ID: {bookmark.id}
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              {bookmark.title || 'Untitled Bookmark'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Details */}
        <div className="mt-5 space-y-4 text-sm">
          <div>
            <p className="font-medium text-slate-500">URL</p>
            <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <a
                href={bookmark.url}
                target="_blank"
                rel="noreferrer"
                className="min-w-0 flex-1 truncate text-indigo-600 hover:underline"
              >
                {bookmark.url}
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="text-slate-500 hover:text-slate-800"
                title="Copy URL"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">Category</p>
              <p className="mt-1 font-semibold text-slate-900">
                {categoryName || bookmark.categoryName || 'Uncategorized'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">Notes Count</p>
              <p className="mt-1 font-semibold text-slate-900">
                {bookmark.notesCount ?? 0}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
              <Star
                className={`h-4 w-4 ${isFavorite ? 'text-amber-500' : 'text-slate-400'}`}
                fill={isFavorite ? 'currentColor' : 'none'}
              />
              <div>
                <p className="text-xs font-medium text-slate-500">Favorite</p>
                <p className="mt-1 font-semibold text-slate-900">{isFavorite ? 'Yes' : 'No'}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
              <Archive
                className={`h-4 w-4 ${isArchived ? 'text-indigo-600' : 'text-slate-400'}`}
              />
              <div>
                <p className="text-xs font-medium text-slate-500">Archive status</p>
                <p className="mt-1 font-semibold text-slate-900">{isArchived ? 'Archived' : 'Active'}</p>
              </div>
            </div>
          </div>

          {bookmark.description && (
            <div>
              <p className="font-medium text-slate-500">Description</p>
              <p className="mt-1 text-slate-700">{bookmark.description}</p>
            </div>
          )}

          {bookmark.createdAt && (
            <div>
              <p className="font-medium text-slate-500">Created At</p>
              <p className="mt-1 text-slate-700">
                {new Date(bookmark.createdAt).toLocaleString()}
              </p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onDelete?.(bookmark.id)}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" />
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Close
            </button>

            <a
              href={bookmark.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <ExternalLink className="h-4 w-4" />
              Open Link
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}