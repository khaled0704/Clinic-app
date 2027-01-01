import { useEffect, useState } from 'react';
import MedicineForm from '../components/MedicineForm';
import MovementForm from '../components/MovementForm';
import MovementHistory from '../components/MovementHistory';

const isLow = (m) => m.quantity < m.minQuantity;

export default function Stock() {
  const [medicines, setMedicines] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    const res = await fetch('/api/medicines');
    if (!res.ok) return setError('Could not load the stock');
    setMedicines(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  function handleSaved() {
    setShowForm(false);
    setSelected(null);
    load();
  }

  const sorted = [...medicines].sort((a, b) => isLow(b) - isLow(a) || a.name.localeCompare(b.name));

  return (
    <section>
      <div className="page-head">
        <h2>Stock</h2>
        <button onClick={() => setShowForm(!showForm)}>{showForm ? 'Close' : 'New medicine'}</button>
      </div>
      {showForm && <MedicineForm onAdded={handleSaved} />}
      {selected && (
        <MovementForm key={selected.id} medicine={selected} onSaved={handleSaved} onCancel={() => setSelected(null)} />
      )}
      {error && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Medicine</th><th>Quantity</th><th>Minimum</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {sorted.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.quantity}</td>
                <td>{m.minQuantity}</td>
                <td>
                  <span className={isLow(m) ? 'badge warn' : 'badge ok'}>{isLow(m) ? 'Low stock' : 'OK'}</span>
                </td>
                <td>
                  <button className="quiet" onClick={() => { setSelected(m); setHistory(null); }}>Update</button>{' '}
                  <button className="quiet" onClick={() => setHistory(m)}>History</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {medicines.length === 0 && <p>No medicines yet.</p>}
      {history && <MovementHistory key={history.id} medicine={history} onClose={() => setHistory(null)} />}
    </section>
  );
}