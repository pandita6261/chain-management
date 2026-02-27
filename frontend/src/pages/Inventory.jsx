import { useEffect, useState } from "react";
import { api } from "../api/client";
import Table from "../components/Table";

export default function Inventory() {
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [rows, setRows] = useState([]);
  const [filterStoreId, setFilterStoreId] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    store_id: "",
    product_id: "",
    quantity: 0,
    min_level: 0
  });

  async function loadAll() {
    setError("");
    try {
      const [s, p] = await Promise.all([api.listStores(), api.listProducts()]);
      setStores(s);
      setProducts(p);
      await loadInventory("");
    } catch (e) {
      setError(e.message);
    }
  }

  async function loadInventory(storeId) {
    setError("");
    try {
      setRows(await api.listInventory(storeId || undefined));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { loadAll(); }, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.upsertInventory({
        store_id: Number(form.store_id),
        product_id: Number(form.product_id),
        quantity: Number(form.quantity),
        min_level: Number(form.min_level)
      });
      setForm({ store_id: "", product_id: "", quantity: 0, min_level: 0 });
      await loadInventory(filterStoreId);
    } catch (e) {
      setError(e.message);
    }
  }

  async function del(id) {
    setError("");
    try {
      await api.deleteInventory(id);
      await loadInventory(filterStoreId);
    } catch (e) {
      setError(e.message);
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "store_name", label: "Store" },
    { key: "sku", label: "SKU" },
    { key: "product_name", label: "Product" },
    { key: "quantity", label: "Qty" },
    { key: "min_level", label: "Min Level" },
    { key: "unit", label: "Unit" }
  ];

  return (
    <div style={{ padding: 16, maxWidth: 1200, margin: "0 auto" }}>
      <h2>Inventory</h2>

      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}>
        <label>Filter by Store:</label>
        <select
          value={filterStoreId}
          onChange={async (e) => {
            const v = e.target.value;
            setFilterStoreId(v);
            await loadInventory(v);
          }}
        >
          <option value="">All</option>
          {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <form onSubmit={submit} style={{ display: "grid", gap: 10, gridTemplateColumns: "2fr 2fr 1fr 1fr auto", marginBottom: 16 }}>
        <select value={form.store_id} onChange={(e) => setForm((p) => ({ ...p, store_id: e.target.value }))}>
          <option value="">Store</option>
          {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>

        <select value={form.product_id} onChange={(e) => setForm((p) => ({ ...p, product_id: e.target.value }))}>
          <option value="">Product</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.sku} - {p.name}</option>)}
        </select>

        <input type="number" placeholder="Quantity" value={form.quantity}
          onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))} />

        <input type="number" placeholder="Min level" value={form.min_level}
          onChange={(e) => setForm((p) => ({ ...p, min_level: e.target.value }))} />

        <button type="submit">Save</button>
      </form>

      {error ? <div style={{ color: "crimson", marginBottom: 10 }}>{error}</div> : null}

      <Table
        columns={columns}
        rows={rows}
        actions={(r) => <button onClick={() => del(r.id)}>Delete</button>}
      />
    </div>
  );
}