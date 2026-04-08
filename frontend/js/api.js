const API = "/api";

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw err;
  }
  return res.json();
}

export const api = {
  // Game
  getCategories: () => fetchJSON(`${API}/game/categories`),
  getCategory: (id) => fetchJSON(`${API}/game/categories/${id}`),
  getModes: () => fetchJSON(`${API}/game/modes`),
  getQuestion: (data) =>
    fetchJSON(`${API}/game/question`, { method: "POST", body: JSON.stringify(data) }),
  validateAnswer: (data) =>
    fetchJSON(`${API}/game/validate`, { method: "POST", body: JSON.stringify(data) }),
  getSettings: () => fetchJSON(`${API}/game/settings`),
  saveSettings: (data) =>
    fetchJSON(`${API}/game/settings`, { method: "PUT", body: JSON.stringify(data) }),

  // Admin
  createCategory: (data) =>
    fetchJSON(`${API}/admin/categories`, { method: "POST", body: JSON.stringify(data) }),
  updateCategory: (id, data) =>
    fetchJSON(`${API}/admin/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCategory: (id) =>
    fetchJSON(`${API}/admin/categories/${id}`, { method: "DELETE" }),
  addSong: (catId, data) =>
    fetchJSON(`${API}/admin/songs/${catId}`, { method: "POST", body: JSON.stringify(data) }),
  updateSong: (catId, songId, data) =>
    fetchJSON(`${API}/admin/songs/${catId}/${songId}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteSong: (catId, songId) =>
    fetchJSON(`${API}/admin/songs/${catId}/${songId}`, { method: "DELETE" }),
  exportCategory: (id) => fetchJSON(`${API}/admin/export/${id}`),
  importCategory: (data) =>
    fetchJSON(`${API}/admin/import`, { method: "POST", body: JSON.stringify(data) }),
};
