import { useEffect, useState } from "react";
import { api } from "../api/client";
import Table from "../components/Table";

export default function Stores() {
  const [chains, setChains] = useState([]);
  const [rows, setRows] = useState([]);
  const [filterChainId, setFilterChainId] = useState("");
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    chain_id: "",
    name: "",
    address: "",
    city: "",
    state: "",
    pincode: ""
  });

  async function loadChains() {
    setChains(await api.listChains());
  }

  async function loadStores(chainId) {
    setRows(await api.listStores(chainId || undefined));
  }

  useEffect(() => {
    (async () => {
      try {
        await loadChains();
        await loadStores("");
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const payload = { ...form, chain_id: Number(form.chain_id) };

      if (editingId) await api.updateStore(editingId, payload);
      else await api.createStore(payload);

      setEditingId(null);
      setForm({ chain_id: "", name: "", address: "", city: "", state: "", pincode: "" });
      await loadStores(filterChainId);
    } catch (e) { setError(e.message); }
  }

  async function del(id) {
    setError("");
    try {
      await api.deleteStore(id);
      await loadStores(filterChainId);
    } catch (e) { setError(e.message); }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "chain_id", label: "Chain ID" },
    { key: "name", label: "Store Name" },
    { key: "city", label: "City" },
    { key: "state", label: "State" }
  ];

  return (
    <div style={{ padding: 16, maxWidth: 1100, margin: "0 auto" }}>
      <h2>Stores / Branches</h2>

      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}>
        <label>Filter by Chain:</label>
        <select
          value={filterChainId}
          onChange={async (e) => {
            const v = e.target.value;
            setFilterChainId(v);
            await loadStores(v);
          }}
        >
          <option value="">All</option>
          {chains.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <form onSubmit={submit} style={{ display: "grid", gap: 8, gridTemplateColumns: "1fr 2fr 2fr 1fr 1fr 1fr auto", marginBottom: 14 }}>
        <select value={form.chain_id} onChange={(e) => setForm((p) => ({ ...p, chain_id: e.target.value }))}>
          <option value="">Chain</option>
          {chains.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        <input placeholder="Store name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
        <input placeholder="Address" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
        <input placeholder="City" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
        <input placeholder="State" value={form.state} onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))} />
        <input placeholder="Pincode" value={form.pincode} onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))} />

        <button type="submit">{editingId ? "Update" : "Add"}</button>
      </form>

      {error ? <div style={{ color: "crimson", marginBottom: 10 }}>{error}</div> : null}

      <Table
        columns={columns}
        rows={rows}
        actions={(r) => (
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => {
              setEditingId(r.id);
              setForm({
                chain_id: String(r.chain_id),
                name: r.name || "",
                address: r.address || "",
                city: r.city || "",
                state: r.state || "",
                pincode: r.pincode || ""
              });
            }}>
              Edit
            </button>
            <button onClick={() => del(r.id)}>Delete</button>
          </div>
        )}
      />
    </div>
  );
}