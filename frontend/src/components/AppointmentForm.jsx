import { useEffect, useState } from 'react';

const empty = { patientId: '', doctorId: '', date: '' };

export default function AppointmentForm({ onBooked }) {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  async function get(url, save) {
    const res = await fetch(url);
    if (res.ok) save(await res.json());
  }

  useEffect(() => {
    get('/api/patients', setPatients);
    get('/api/doctors', setDoctors);
  }, []);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, date: new Date(form.date).toISOString() }),
    });
    if (!res.ok) return setError((await res.json()).error);
    setForm(empty);
    onBooked();
  }

  return (
    <>
      <form className="entry" onSubmit={handleSubmit}>
        <select name="patientId" aria-label="Patient" value={form.patientId} onChange={change} required>
          <option value="">Choose a patient</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
          ))}
        </select>
        <select name="doctorId" aria-label="Doctor" value={form.doctorId} onChange={change} required>
          <option value="">Choose a doctor</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <input name="date" type="datetime-local" aria-label="Date and time" value={form.date} onChange={change} required />
        <button type="submit">Book appointment</button>
      </form>
      {error && <p className="error">{error}</p>}
    </>
  );
}