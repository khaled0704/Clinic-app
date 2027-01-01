import { useState } from 'react';

const empty = { firstName: '', lastName: '', birthDate: '', gender: 'MALE', phone: '' };

export default function PatientForm({ onAdded }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!res.ok) return setError((await res.json()).error);
    onAdded(await res.json());
    setForm(empty);
  }

  return (
    <>
      <form className="entry" onSubmit={handleSubmit}>
        <input name="firstName" aria-label="First name" placeholder="First name" value={form.firstName} onChange={change} required />
        <input name="lastName" aria-label="Last name" placeholder="Last name" value={form.lastName} onChange={change} required />
        <input name="birthDate" type="date" aria-label="Birth date" value={form.birthDate} onChange={change} required />
        <select name="gender" aria-label="Gender" value={form.gender} onChange={change}>
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
        </select>
        <input name="phone" aria-label="Phone" placeholder="Phone" value={form.phone} onChange={change} required />
        <button type="submit">Add patient</button>
      </form>
      {error && <p className="error">{error}</p>}
    </>
  );
}