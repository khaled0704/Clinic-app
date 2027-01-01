import { useEffect, useState } from 'react';

export default function MovementHistory({ medicine, onClose }) {
  const [movements, setMovements] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/medicines/${medicine.id}/movements`);
      if (!res.ok) return setError('Could not load the history');
      setMovements(await res.json());
    }
    load();
  }, [medicine]);

  return (
    <div className="history">
      <div className="page-head">
        <h3>History of {medicine.name}</h3>
        <button className="quiet" onClick={onClose}>Close</button>
      </div>
      {error && <p className="error">{error}</p>}
      {movements?.length === 0 && <p>No movements yet.</p>}
      {movements?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Change</th><th>Reason</th><th>By</th></tr>
            </thead>
            <tbody>
              {movements.map((m, index) => (
                <tr key={index}>
                  <td>{new Date(m.createdAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td>{m.change > 0 ? `+${m.change}` : m.change}</td>
                  <td>{m.reason}</td>
                  <td>{m.user.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}