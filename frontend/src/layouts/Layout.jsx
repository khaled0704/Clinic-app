import { NavLink } from 'react-router';

const PAGES = [
  { path: '/appointments', label: 'Appointments' },
  { path: '/patients', label: 'Patients' },
  { path: '/invoices', label: 'Invoices', staffOnly: true },
  { path: '/stock', label: 'Stock', staffOnly: true },
  { path: '/dashboard', label: 'Dashboard', staffOnly: true },
];

export default function Layout({ user, onLogout, children }) {
  const visible = PAGES.filter((p) => !p.staffOnly || user.role !== 'DOCTOR');

  return (
    <div className="shell">
      <aside className="sidebar">
        <h1>Clinic</h1>
        <nav className="menu">
          {visible.map((p) => (
            <NavLink key={p.path} to={p.path}>{p.label}</NavLink>
          ))}
        </nav>
        <div className="account">
          <span>{user.role.toLowerCase()}</span>
          <button className="quiet" onClick={onLogout}>Log out</button>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}