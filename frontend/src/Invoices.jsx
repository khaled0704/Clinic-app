import { useEffect, useState } from 'react';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [toBill, setToBill] = useState([]);
  const [appointmentId, setAppointmentId] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  async function load() {
    const inv = await fetch('/api/invoices');
    if (inv.ok) setInvoices(await inv.json());
    const app = await fetch('/api/appointments');
    if (app.ok) setToBill((await app.json()).filter((a) => a.status === 'DONE' && !a.invoice));
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointmentId, amount }),
    });
    if (!res.ok) return setError((await res.json()).error);
    setAppointmentId('');
    setAmount('');
    load();
  }

  async function pay(id) {
    setError('');
    const res = await fetch(`/api/invoices/${id}/pay`, { method: 'PATCH' });
    if (!res.ok) return setError((await res.json()).error);
    load();
  }

  return (
    <section>
      <h2>Invoices</h2>
      <form className="entry" onSubmit={handleCreate}>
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
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Patient</th><th>Visit</th><th>Amount</th><th>Status</th></tr>
          </thead>
          <tbody>
            {invoices.map((i) => (
              <tr key={i.id}>
                <td>{i.appointment.patient.firstName} {i.appointment.patient.lastName}</td>
                <td>{new Date(i.appointment.date).toLocaleDateString('fr-FR')}</td>
                <td>{Number(i.amount).toFixed(3)} DT</td>
                <td>{i.status === 'PAID' ? 'Paid' : <button className="quiet" onClick={() => pay(i.id)}>Mark as paid</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}