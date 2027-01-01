import { useEffect, useState } from 'react';
import InvoiceForm from '../components/InvoiceForm';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    const res = await fetch('/api/invoices');
    if (!res.ok) return setError('Could not load invoices');
    setInvoices(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  function handleCreated() {
    setShowForm(false);
    load();
  }

  async function pay(id) {
    setError('');
    const res = await fetch(`/api/invoices/${id}/pay`, { method: 'PATCH' });
    if (!res.ok) return setError((await res.json()).error);
    load();
  }

  const unpaid = invoices
    .filter((i) => i.status !== 'PAID')
    .reduce((sum, i) => sum + Number(i.amount), 0);

  return (
    <section>
      <div className="page-head">
        <h2>Invoices</h2>
        <button onClick={() => setShowForm(!showForm)}>{showForm ? 'Close' : 'New invoice'}</button>
      </div>
      {showForm && <InvoiceForm onCreated={handleCreated} />}
      {error && <p className="error">{error}</p>}
      <p>Waiting for payment: <strong>{unpaid.toFixed(3)} DT</strong></p>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Patient</th><th>Visit</th><th>Amount</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {invoices.map((i) => (
              <tr key={i.id}>
                <td>{i.appointment.patient.firstName} {i.appointment.patient.lastName}</td>
                <td>{new Date(i.appointment.date).toLocaleDateString('fr-FR')}</td>
                <td>{Number(i.amount).toFixed(3)} DT</td>
                <td>
                  <span className={i.status === 'PAID' ? 'badge ok' : 'badge warn'}>
                    {i.status === 'PAID' ? 'Paid' : 'Unpaid'}
                  </span>
                </td>
                <td>
                  {i.status !== 'PAID' && <button className="quiet" onClick={() => pay(i.id)}>Mark as paid</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {invoices.length === 0 && <p>No invoices yet.</p>}
    </section>
  );
}