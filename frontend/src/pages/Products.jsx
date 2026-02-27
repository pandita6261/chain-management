import { useEffect, useState } from "react";
import { api } from "../api/client";
import Table from "../components/Table";

export default function Products() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ sku: "", name: "", unit: "pcs" });

  async function load() {
    setError("");
    try {
      setRows(await api.listProducts());
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      if (editingId) await api.updateProduct(editingId, form);
      else await api.createProduct(form);

      setEditingId(null);
      setForm({ sku: "", name: "", unit: "pcs" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function del(id) {
    setError("");
    try {
      await api.deleteProduct(id);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "sku", label: "SKU" },
    { key: "name", label: "Product Name" },
    { key: "unit", label: "Unit" }
  ];

  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto" }}>
      <h2>Products</h2>

      <form onSubmit={submit} style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 2fr 1fr auto", marginBottom: 16 }}>
        <input placeholder="SKU" value={form.sku} onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))} />
        <input placeholder="Product name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
        <input placeholder="Unit (pcs/kg/ltr)" value={form.unit} onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))} />
        <button type="submit">{editingId ? "Update" : "Add"}</button>
      </form>

      {error ? <div style={{ color: "crimson", marginBottom: 10 }}>{error}</div> : null}

      <Table
        columns={columns}
        rows={rows}
        actions={(r) => (
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => { setEditingId(r.id); setForm({ sku: r.sku, name: r.name, unit: r.unit || "pcs" }); }}>
              Edit
            </button>
            <button onClick={() => del(r.id)}>Delete</button>
          </div>
        )}
      />
    </div>
  );
}