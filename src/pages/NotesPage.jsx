import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileText, Pin, PinOff, Plus, Pencil, Trash2, X } from 'lucide-react';
import { getCategories } from '../api/categories.js';
import { createNote, deleteNote, getNotes, toggleNotePin, updateNote } from '../api/Note.js';

const emptyForm = { title: '', content: '', categoryId: '' };

export default function NotesPage() {
  const queryClient = useQueryClient();
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  const { data: categories = [], isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const {
    data: notes = [],
    isLoading: isNotesLoading,
    isError: isNotesError,
    error: notesError,
  } = useQuery({
    queryKey: ['notes', categoryFilter],
    queryFn: () => getNotes({ categoryId: categoryFilter || undefined }),
  });

  function refreshNotes() {
    queryClient.invalidateQueries({ queryKey: ['notes'] });
    queryClient.invalidateQueries({ queryKey: ['notes-count'] });
  }

  const saveMutation = useMutation({
    mutationFn: (payload) => editingNote
      ? updateNote(editingNote.id, payload)
      : createNote(payload),
    onSuccess: () => {
      refreshNotes();
      setIsFormOpen(false);
      setEditingNote(null);
      setForm(emptyForm);
      setFormError('');
    },
    onError: (error) => setFormError(
      error?.response?.data?.message || error?.response?.data?.title || error?.message || 'Could not save note.'
    ),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: refreshNotes,
  });

  const pinMutation = useMutation({
    mutationFn: toggleNotePin,
    onSuccess: refreshNotes,
  });

  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [String(category.id), category.name])),
    [categories]
  );

  function openCreateForm() {
    setEditingNote(null);
    setForm(emptyForm);
    setFormError('');
    setIsFormOpen(true);
  }

  function openEditForm(note) {
    setEditingNote(note);
    setForm({
      title: note.title || '',
      content: note.content || '',
      categoryId: String(note.categoryId ?? ''),
    });
    setFormError('');
    setIsFormOpen(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.content.trim() || !form.categoryId) {
      setFormError('Title, content, and category are required.');
      return;
    }
    saveMutation.mutate({
      title: form.title.trim(),
      content: form.content.trim(),
      categoryId: Number(form.categoryId),
    });
  }

  function handleDelete(note) {
    if (window.confirm(`Delete “${note.title}”?`)) deleteMutation.mutate(note.id);
  }

  const mutationError = deleteMutation.error || pinMutation.error;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Notes</h1>
          <p className="mt-1 text-slate-500">View, organize, and pin your notes.</p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-4 font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" /> Add new note
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <label htmlFor="note-category-filter" className="text-sm font-semibold text-slate-700">Filter by category</label>
        <select
          id="note-category-filter"
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          disabled={isCategoriesLoading}
          className="h-10 min-w-56 rounded-lg border border-slate-300 bg-white px-3 text-slate-800 outline-none focus:border-indigo-500"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        <span className="text-sm text-slate-500">{notes.length} {notes.length === 1 ? 'note' : 'notes'}</span>
      </div>

      {mutationError && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {mutationError?.response?.data?.message || mutationError?.message || 'The note action failed.'}
        </p>
      )}

      {isNotesLoading ? (
        <p className="mt-8 text-slate-500">Loading notes...</p>
      ) : isNotesError ? (
        <p className="mt-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {notesError?.response?.data?.message || notesError?.message || 'Failed to load notes.'}
        </p>
      ) : notes.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 font-semibold text-slate-800">No notes found</p>
          <p className="mt-1 text-sm text-slate-500">Add a note or choose another category filter.</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {notes.map((note) => {
            const categoryName = note.categoryName || categoryNames.get(String(note.categoryId)) || 'Uncategorized';
            return (
              <article key={note.id} className="flex min-h-56 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words text-lg font-semibold text-slate-900">{note.title}</h2>
                    <span className="mt-2 inline-flex rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">{categoryName}</span>
                  </div>
                  {note.isPinned && <Pin className="h-4 w-4 shrink-0 text-amber-500" fill="currentColor" aria-label="Pinned" />}
                </div>
                <p className="mt-4 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">{note.content}</p>
                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button type="button" onClick={() => pinMutation.mutate(note.id)} disabled={pinMutation.isPending} title={note.isPinned ? 'Unpin note' : 'Pin note'} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-amber-50 hover:text-amber-600 disabled:opacity-50">
                    {note.isPinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                  </button>
                  <button type="button" onClick={() => openEditForm(note)} title="Edit note" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(note)} disabled={deleteMutation.isPending} title="Delete note" className="grid h-9 w-9 place-items-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => setIsFormOpen(false)}>
          <section role="dialog" aria-modal="true" aria-labelledby="note-form-title" onClick={(event) => event.stopPropagation()} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 id="note-form-title" className="text-xl font-bold text-slate-900">{editingNote ? 'Edit note' : 'Add new note'}</h2>
              <button type="button" onClick={() => setIsFormOpen(false)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="note-title" className="mb-1.5 block text-sm font-medium text-slate-700">Title</label>
                <input id="note-title" required maxLength={100} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-indigo-500" placeholder="Note title" />
              </div>
              <div>
                <label htmlFor="note-content" className="mb-1.5 block text-sm font-medium text-slate-700">Content</label>
                <textarea id="note-content" required maxLength={1000} rows={6} value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} className="w-full resize-y rounded-lg border border-slate-300 p-3 outline-none focus:border-indigo-500" placeholder="Write your note..." />
              </div>
              <div>
                <label htmlFor="note-category" className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
                <select id="note-category" required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} disabled={isCategoriesLoading || categories.length === 0} className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 outline-none focus:border-indigo-500 disabled:bg-slate-100">
                  <option value="">{isCategoriesLoading ? 'Loading categories...' : categories.length ? 'Select category...' : 'Create a category first'}</option>
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </div>
              {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsFormOpen(false)} className="h-10 rounded-lg border border-slate-300 px-4 font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saveMutation.isPending || categories.length === 0} className="h-10 rounded-lg bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{saveMutation.isPending ? 'Saving...' : editingNote ? 'Save changes' : 'Add note'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
