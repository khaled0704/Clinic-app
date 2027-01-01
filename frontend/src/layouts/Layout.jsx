const TABS = [
  { id: 'appointments', label: 'Appointments' },
  { id: 'patients', label: 'Patients' },
  { id: 'invoices', label: 'Invoices', staffOnly: true },
  { id: 'stock', label: 'Stock', staffOnly: true },
  { id: 'dashboard', label: 'Dashboard', staffOnly: true },
];

export default function Layout({ user, tab, onTabChange, onLogout, children }) {
  const visible = TABS.filter((t) => !t.staffOnly || user.role !== 'DOCTOR');

  return (
    <>
      <header className="topbar">
        <div className="topbar-row">
          <h1>Clinic</h1>
          <div className="account">
            <span>{user.role.toLowerCase()}</span>
            <button className="quiet" onClick={onLogout}>Log out</button>
          </div>
        </div>
        <nav className="tabs">
          {visible.map((t) => (
            <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => onTabChange(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main>{children}</main>
    </>
  );
}