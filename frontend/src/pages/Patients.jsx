import { useEffect, useState } from 'react';

const empty = { firstName: '', lastName: '', birthDate: '', gender: 'MALE', phone: '' };

export default function Patients({ role }) {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/patients');
      if (!res.ok) return setError('Could not load patients');
      setPatients(await res.json());
    }
    load();
  }, []);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!res.ok) return setError((await res.json()).error);
    const patient = await res.json();
    setPatients([...patients, patient]);
    setForm(empty);
  }

  return (
    <section>
      <h2>Patients</h2>
      {role !== 'DOCTOR' && (
      <form className="entry" onSubmit={handleAdd}>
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
      )}
      {error && <p className="error">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Phone</th><th>Birth date</th></tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.id}>
                <td>{p.firstName} {p.lastName}</td>
                <td>{p.phone}</td>
                <td>{p.birthDate.slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
