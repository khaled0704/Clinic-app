import { useEffect, useState } from 'react';
import Patients from './Patients';
import Appointments from './Appointments';
import Invoices from './Invoices';
import Stock from './Stock';
import Dashboard from './Dashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState('appointments');

  async function loadUser() {
    const res = await fetch('/api/me');
    if (res.ok) setUser(await res.json());
  }

  useEffect(() => {
    loadUser();
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) return setError('Invalid email or password');
    setPassword('');
    loadUser();
  }

  async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' });
    setTab('appointments');
    setUser(null);
  }

  if (!user) {
    return (
      <div className="login-page">
        <form className="login" onSubmit={handleLogin}>
          <h1>Clinic</h1>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <button type="submit">Log in</button>
          {error && <p className="error">{error}</p>}
        </form>
      </div>
    );
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-row">
          <h1>Clinic</h1>
          <div className="account">
            <span>{user.role.toLowerCase()}</span>
            <button className="quiet" onClick={handleLogout}>Log out</button>
          </div>
        </div>
        <nav className="tabs">
          <button className={tab === 'appointments' ? 'active' : ''} onClick={() => setTab('appointments')}>Appointments</button>
          <button className={tab === 'patients' ? 'active' : ''} onClick={() => setTab('patients')}>Patients</button>
          {user.role !== 'DOCTOR' && (
            <button className={tab === 'invoices' ? 'active' : ''} onClick={() => setTab('invoices')}>Invoices</button>
          )}
          {user.role !== 'DOCTOR' && (
            <button className={tab === 'stock' ? 'active' : ''} onClick={() => setTab('stock')}>Stock</button>
          )}
          {user.role !== 'DOCTOR' && (
            <button className={tab === 'dashboard' ? 'active' : ''} onClick={() => setTab('dashboard')}>Dashboard</button>
          )}
        </nav>
      </header>
      <main>
        {tab === 'appointments' && <Appointments role={user.role} />}
        {tab === 'patients' && <Patients role={user.role} />}
        {tab === 'invoices' && <Invoices />}
        {tab === 'stock' && <Stock />}
        {tab === 'dashboard' && <Dashboard />}
      </main>    </>
  );
}
