export default function Table({ columns, rows, actions }) {
  return (
    <div style={{ overflowX: "auto", border: "1px solid #ddd", borderRadius: 10 }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #ddd" }}>
                {c.label}
              </th>
            ))}
            {actions ? <th style={{ padding: 10, borderBottom: "1px solid #ddd" }}>Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              {columns.map((c) => (
                <td key={c.key} style={{ padding: 10, borderBottom: "1px solid #f0f0f0" }}>
                  {r[c.key]}
                </td>
              ))}
              {actions ? <td style={{ padding: 10 }}>{actions(r)}</td> : null}
            </tr>
          ))}

          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (actions ? 1 : 0)} style={{ padding: 12 }}>
                No records
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}