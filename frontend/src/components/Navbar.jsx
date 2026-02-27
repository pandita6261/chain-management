import { NavLink, Link } from "react-router-dom";

const navStyle = ({ isActive }) => ({
  padding: "10px 12px",
  borderRadius: 8,
  textDecoration: "none",
  color: isActive ? "white" : "black",
  background: isActive ? "black" : "transparent"
});

export default function Navbar() {
  return (
    <div style={{ display: "flex", gap: 10, padding: 12, borderBottom: "1px solid #ddd" }}>
      <Link to="/" style={{ fontWeight: 700, textDecoration: "none", color: "black" }}>
        Chain Management
      </Link>

      <div style={{ display: "flex", gap: 8, marginLeft: 16 }}>
        <NavLink to="/chains" style={navStyle}>Chains</NavLink>
        <NavLink to="/stores" style={navStyle}>Stores</NavLink>
        <NavLink to="/products" style={navStyle}>Products</NavLink>
        <NavLink to="/inventory" style={navStyle}>Inventory</NavLink>
      </div>
    </div>
  );
}