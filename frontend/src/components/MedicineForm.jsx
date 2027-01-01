import { useState } from 'react';

export default function MedicineForm({ onAdded }) {
  const [name, setName] = useState('');
  const [minQuantity, setMinQuantity] = useState(10);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/medicines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, minQuantity }),
    });
    if (!res.ok) return setError((await res.json()).error);
    onAdded();
  }

  return (
    <>
      <form className="entry" onSubmit={handleSubmit}>
        <input aria-label="Medicine name" placeholder="Medicine name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="number" min="0" aria-label="Minimum quantity" value={minQuantity} onChange={(e) => setMinQuantity(e.target.value)} required />
        <button type="submit">Add medicine</button>
      </form>
      {error && <p className="error">{error}</p>}
    </>
  );
}