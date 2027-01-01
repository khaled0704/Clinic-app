import { useEffect, useState } from 'react';

export default function InvoiceForm({ onCreated }) {
  const [toBill, setToBill] = useState([]);
  const [appointmentId, setAppointmentId] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/appointments');
      if (res.ok) setToBill((await res.json()).filter((a) => a.status === 'DONE' && !a.invoice));
    }
    load();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointmentId, amount }),
    });
    if (!res.ok) return setError((await res.json()).error);
    onCreated();
  }

  return (
    <>
      <form className="entry" onSubmit={handleSubmit}>
        <select aria-label="Visit" value={appointmentId} onChange={(e) => setAppointmentId(e.target.value)} required>
          <option value="">Choose a finished visit</option>
          {toBill.map((a) => (
            <option key={a.id} value={a.id}>
              {a.patient.firstName} {a.patient.lastName}, {new Date(a.date).toLocaleDateString('fr-FR')}
            </option>
          ))}
        </select>
        <input type="number" step="0.001" min="0.001" placeholder="Amount (DT)" aria-label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        <button type="submit">Create invoice</button>
      </form>
      {error && <p className="error">{error}</p>}
    </>
  );
}