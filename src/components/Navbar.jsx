import { NavLink } from "react-router-dom";

const links = [
  { to: "/",             label: "Accueil" },
  { to: "/recherche",    label: "Recherche" },
  { to: "/statistiques", label: "Statistiques", },
];

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">▲</span>
        <span className="brand-name">Marchés<span style={{color:"#c8e6c8"}}>DZ</span></span>
        <span className="brand-tag">DASHBOARD</span>
      </div>
      <ul className="navbar-links">
        {links.map(({ to, label }) => (
          <li key={to}>
            <NavLink to={to} end={to === "/"}
              className={({ isActive }) => `nav-link ${isActive ? "nav-link--active" : ""}`}>
             {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}