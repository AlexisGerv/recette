// Petit client HTTP pour l'API Express (/api/recipes).

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || `Erreur HTTP ${res.status}`);
  }
  return data;
}

export const CATEGORIES = [
  'Entrée',
  'Plat principal',
  'Dessert',
  'Pâtisserie',
  'Pâte',
  'Sauce',
  'Pain',
  'Apéritif',
  'Cocktails/Boisson',
];

export function listRecipes({ category, q } = {}) {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (q) params.set('q', q);
  const qs = params.toString();
  return request(`/api/recipes${qs ? `?${qs}` : ''}`);
}

export function getRecipe(id) {
  return request(`/api/recipes/${id}`);
}

export function createRecipe(payload) {
  return request('/api/recipes', { method: 'POST', body: JSON.stringify(payload) });
}

export function updateRecipe(id, payload) {
  return request(`/api/recipes/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export function deleteRecipe(id) {
  return request(`/api/recipes/${id}`, { method: 'DELETE' });
}
