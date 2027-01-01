import { useEffect, useState } from 'react';
import Layout from './layouts/Layout';
import Login from './pages/Login';
import Appointments from './pages/Appointments';
import Patients from './pages/Patients';
import Invoices from './pages/Invoices';
import Stock from './pages/Stock';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('appointments');

  async function loadUser() {
    const res = await fetch('/api/me');
    if (res.ok) setUser(await res.json());
  }

  useEffect(() => {
    loadUser();
  }, []);

  async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' });
    setTab('appointments');
    setUser(null);
  }

  if (!user) return <Login onLogin={loadUser} />;

  return (
    <Layout user={user} tab={tab} onTabChange={setTab} onLogout={handleLogout}>
      {tab === 'appointments' && <Appointments role={user.role} />}
      {tab === 'patients' && <Patients role={user.role} />}
      {tab === 'invoices' && <Invoices />}
      {tab === 'stock' && <Stock />}
      {tab === 'dashboard' && <Dashboard />}
    </Layout>
  );
}