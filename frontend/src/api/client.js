const API_BASE = import.meta.env.VITE_API_BASE;

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  // Chains
  listChains: () => request("/api/chains"),
  createChain: (body) => request("/api/chains", { method: "POST", body: JSON.stringify(body) }),
  updateChain: (id, body) => request(`/api/chains/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteChain: (id) => request(`/api/chains/${id}`, { method: "DELETE" }),

  // Stores
  listStores: (chain_id) => request(chain_id ? `/api/stores?chain_id=${chain_id}` : "/api/stores"),
  createStore: (body) => request("/api/stores", { method: "POST", body: JSON.stringify(body) }),
  updateStore: (id, body) => request(`/api/stores/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteStore: (id) => request(`/api/stores/${id}`, { method: "DELETE" }),

  // Products
  listProducts: () => request("/api/products"),
  createProduct: (body) => request("/api/products", { method: "POST", body: JSON.stringify(body) }),
  updateProduct: (id, body) => request(`/api/products/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: "DELETE" }),

  // Inventory
  listInventory: (store_id) => request(store_id ? `/api/inventory?store_id=${store_id}` : "/api/inventory"),
  upsertInventory: (body) => request("/api/inventory/upsert", { method: "POST", body: JSON.stringify(body) }),
  deleteInventory: (id) => request(`/api/inventory/${id}`, { method: "DELETE" })
};