import { api } from './client';

function getCategoryList(data) {
  if (Array.isArray(data)) return data;

  const nested = data?.items ?? data?.Items ?? data?.data ?? data?.Data ??
    data?.$values ?? data?.categories ?? data?.Categories;
  return nested && nested !== data ? getCategoryList(nested) : [];
}

function normalizeCategory(category) {
  return {
    ...category,
    id: category.id ?? category.Id ?? category.categoryId ?? category.CategoryId,
    name: category.name ?? category.Name ?? category.categoryName ?? category.CategoryName,
  };
}

export async function getCategories() {
  const { data } = await api.get('/categories');
  return getCategoryList(data)
    .map(normalizeCategory)
    .filter((category) => category.id != null && category.name);
}

export async function createCategory(payload) {
  const { data } = await api.post('/categories', {
    categoryName: payload.categoryName ?? payload.name,
    description: payload.description ?? null,
  });
  return data ? normalizeCategory(data) : data;
}

export async function updateCategory(id, payload) {
  const { data } = await api.put(`/categories/${id}`, {
    categoryName: payload.categoryName ?? payload.name,
    description: payload.description ?? null,
  });
  return data ? normalizeCategory(data) : data;
}

export async function deleteCategory(id) {
  const { data } = await api.delete(`/categories/${id}`);
  return data;
}

export async function editCategory(id, payload) {
  return updateCategory(id, payload);
}