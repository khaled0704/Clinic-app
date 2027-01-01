import { useState } from 'react';

export default function MovementForm({ medicine, onSaved, onCancel }) {
  const [change, setChange] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const res = await fetch(`/api/medicines/${medicine.id}/movements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ change, reason }),
    });
    if (!res.ok) return setError((await res.json()).error);
    onSaved();
  }

  return (
    <>
      <form className="entry" onSubmit={handleSubmit}>
        <strong>{medicine.name}</strong>
        <input type="number" aria-label="Change" placeholder="+ in, - out" value={change} onChange={(e) => setChange(e.target.value)} required />
        <input aria-label="Reason" placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} required />
        <button type="submit">Save</button>
        <button type="button" className="quiet" onClick={onCancel}>Cancel</button>
      </form>
      {error && <p className="error">{error}</p>}
    </>
  );
}