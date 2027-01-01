import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router';
import Layout from './layouts/Layout';
import Login from './pages/Login';
import Appointments from './pages/Appointments';
import Patients from './pages/Patients';
import Invoices from './pages/Invoices';
import Stock from './pages/Stock';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();

  async function loadUser() {
    const res = await fetch('/api/me');
    if (res.ok) setUser(await res.json());
    setChecking(false);
  }

  useEffect(() => {
    loadUser();
  }, []);

  async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' });
    setUser(null);
    navigate('/');
  }

  if (checking) return null;
  if (!user) return <Login onLogin={loadUser} />;

  const isStaff = user.role !== 'DOCTOR';

  return (
    <Layout user={user} onLogout={handleLogout}>
      <Routes>
        <Route path="/appointments" element={<Appointments role={user.role} />} />
        <Route path="/patients" element={<Patients role={user.role} />} />
        {isStaff && <Route path="/invoices" element={<Invoices />} />}
        {isStaff && <Route path="/stock" element={<Stock />} />}
        {isStaff && <Route path="/dashboard" element={<Dashboard />} />}
        <Route path="*" element={<Navigate to="/appointments" replace />} />
      </Routes>
    </Layout>
  );
}