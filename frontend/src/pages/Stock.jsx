import { useEffect, useState } from 'react';

export default function Stock() {
  const [medicines, setMedicines] = useState([]);
  const [newMed, setNewMed] = useState({ name: '', minQuantity: 10 });
  const [move, setMove] = useState({ id: '', change: '', reason: '' });
  const [error, setError] = useState('');

  async function load() {
    const res = await fetch('/api/medicines');
    if (res.ok) setMedicines(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function send(url, body) {
    setError('');
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      setError((await res.json()).error);
      return false;
    }
    load();
    return true;
  }

  async function addMedicine(e) {
    e.preventDefault();
    if (await send('/api/medicines', newMed)) setNewMed({ name: '', minQuantity: 10 });
  }

  async function addMovement(e) {
    e.preventDefault();
    const ok = await send(`/api/medicines/${move.id}/movements`, { change: move.change, reason: move.reason });
    if (ok) setMove({ id: '', change: '', reason: '' });
  }

  return (
    <section>
      <h2>Stock</h2>

      <form className="entry" onSubmit={addMedicine}>
        <input aria-label="Medicine name" placeholder="New medicine" value={newMed.name} onChange={(e) => setNewMed({ ...newMed, name: e.target.value })} required />
        <input type="number" min="0" aria-label="Minimum quantity" value={newMed.minQuantity} onChange={(e) => setNewMed({ ...newMed, minQuantity: e.target.value })} required />
        <button type="submit">Add medicine</button>
      </form>

      <form className="entry" onSubmit={addMovement}>
        <select aria-label="Medicine" value={move.id} onChange={(e) => setMove({ ...move, id: e.target.value })} required>
          <option value="">Choose a medicine</option>
          {medicines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <input type="number" aria-label="Change" placeholder="+ in, - out" value={move.change} onChange={(e) => setMove({ ...move, change: e.target.value })} required />
        <input aria-label="Reason" placeholder="Reason" value={move.reason} onChange={(e) => setMove({ ...move, reason: e.target.value })} required />
        <button type="submit">Update stock</button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Medicine</th><th>Quantity</th><th>Minimum</th><th></th></tr>
          </thead>
          <tbody>
            {medicines.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.quantity}</td>
                <td>{m.minQuantity}</td>
                <td>{m.quantity < m.minQuantity && <span className="risk">Low stock</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}