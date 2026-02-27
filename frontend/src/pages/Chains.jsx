import { useEffect, useState } from "react";
import { api } from "../api/client";
import Table from "../components/Table";

export default function Chains() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      setRows(await api.listChains());
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      if (editingId) await api.updateChain(editingId, form);
      else await api.createChain(form);

      setForm({ name: "", description: "" });
      setEditingId(null);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function del(id) {
    setError("");
    try {
      await api.deleteChain(id);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" },
    { key: "description", label: "Description" }
  ];

  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto" }}>
      <h2>Chains</h2>

      <form onSubmit={submit} style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 2fr auto", marginBottom: 16 }}>
        <input placeholder="Chain name" value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
        <input placeholder="Description" value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
        <button type="submit">{editingId ? "Update" : "Add"}</button>
      </form>

      {error ? <div style={{ color: "crimson", marginBottom: 10 }}>{error}</div> : null}

      <Table
        columns={columns}
        rows={rows}
        actions={(r) => (
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => { setEditingId(r.id); setForm({ name: r.name, description: r.description || "" }); }}>
              Edit
            </button>
            <button onClick={() => del(r.id)}>Delete</button>
          </div>
        )}
      />
    </div>
  );
}