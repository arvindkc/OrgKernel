import { NavLink } from "react-router-dom";

const links = [
  { to: "/directory", label: "Directory" },
  { to: "/agents", label: "Agent Directory" },
  { to: "/hierarchies", label: "Hierarchies" },
  { to: "/analytics/agents", label: "Agent Analytics" }
];

export function Nav() {
  return (
    <header className="topbar">
      <div className="brand">OrgKernel CoreHR</div>
      <nav className="navlinks">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => (isActive ? "navlink active" : "navlink")}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
