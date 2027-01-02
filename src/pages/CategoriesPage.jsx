import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../api/categories';

export default function Categories() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const { data: categories = [], isLoading, isError } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setName('');
      setErrorMsg('');
    },
    onError: (err) =>
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          'Failed to create category.'
      ),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateCategory(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setEditingId(null);
      setName('');
      setErrorMsg('');
    },
    onError: (err) =>
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          'Failed to update category.'
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setErrorMsg('');
    },
    onError: (err) => {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          'Cannot delete this category.'
      );
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    if (editingId) {
      updateMutation.mutate({ id: editingId, payload: { categoryName: trimmed } });
    } else {
      createMutation.mutate({ categoryName: trimmed });
    }
  }

  function handleDelete(cat) {
    const confirmed = window.confirm(`هل أنتِ متأكدة من حذف "${cat.name}"؟`);
    if (!confirmed) return;
    deleteMutation.mutate(cat.id);
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Categories</h1>

      {errorMsg && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name..."
          className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 px-4 outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={createMutation.isPending || updateMutation.isPending}
          className="h-11 rounded-xl bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {editingId ? 'Save Edit' : '+ Add'}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setName('');
            }}
            className="h-11 rounded-xl border border-slate-300 px-4 text-slate-700"
          >
            Cancel
          </button>
        )}
      </form>

      {isLoading ? (
        <p className="mt-6 text-slate-500">Loading categories...</p>
      ) : isError ? (
        <p className="mt-6 text-red-600">Failed to load categories.</p>
      ) : categories.length === 0 ? (
        <p className="mt-6 text-slate-500">No categories yet.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {categories.map((cat) => (
            <li
              key={cat.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm"
            >
              <span className="font-medium text-slate-900">{cat.name}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(cat.id);
                    setName(cat.name);
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  disabled={deleteMutation.isPending}
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm text-red-600 hover:bg-red-600 hover:text-white disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}