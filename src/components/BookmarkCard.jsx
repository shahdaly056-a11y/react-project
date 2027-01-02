import { Pencil, Trash2, Star, Link2, FileText, Calendar } from 'lucide-react';
import { useState } from 'react';

function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

export default function BookmarkCard({
  bookmark,
  categoryName,
  onSelect,
  onEdit,
  onDelete,
  onToggleFavorite,
}) {
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  const domain = getDomain(bookmark.url);
  const faviconUrl = domain
    ? `https://www.google.com/s2/favicons?domain=${domain}&sz=64`
    : '';

  async function handleCopy(e) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(bookmark.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }

  return (

    <div
      onClick={() => onSelect?.(bookmark)}
      className="flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
    >
      <div className="flex items-start gap-3.5">
        <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          {faviconUrl && !imgError ? (
            <img
              src={faviconUrl}
              alt={domain || 'site'}
              onError={() => setImgError(true)}
              className="h-6 w-6 object-contain"
            />
          ) : (
            <span className="text-sm font-bold text-slate-700">
              {(bookmark.title || bookmark.url || 'B').charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-slate-900">
            {bookmark.title || bookmark.url}
          </h3>
          <a
            href={bookmark.url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="mt-0.5 block truncate text-sm text-slate-500 hover:text-indigo-600 hover:underline"
          >
            {bookmark.url}
          </a>
        </div>
      </div>

      <div className="mt-4">
        <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
          {categoryName || bookmark.categoryName || 'Uncategorized'}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <FileText className="h-3.5 w-3.5" />
            {bookmark.notesCount ?? 0} Notes
          </span>
          {bookmark.createdAt && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(bookmark.createdAt).toLocaleDateString()}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(bookmark);
            }}
            title="Edit"
            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(bookmark.id);
            }}
            title="Delete"
            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.(bookmark);
            }}
            title="Favorite"
            className={`grid h-8 w-8 place-items-center rounded-lg border transition ${
              bookmark.isFavorite
                ? 'border-amber-200 bg-amber-50 text-amber-500'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-amber-500'
            }`}
          >
            <Star
              className="h-4 w-4"
              fill={bookmark.isFavorite ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            title={copied ? 'Copied!' : 'Copy link'}
            className={`grid h-8 w-8 place-items-center rounded-lg border transition ${
              copied
                ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
            }`}
          >
            <Link2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}