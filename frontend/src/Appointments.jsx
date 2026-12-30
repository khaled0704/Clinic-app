import { useEffect, useState } from 'react';

const empty = { patientId: '', doctorId: '', date: '' };

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  async function get(url, save) {
    const res = await fetch(url);
    if (res.ok) save(await res.json());
  }

  useEffect(() => {
    get('/api/appointments', setAppointments);
    get('/api/patients', setPatients);
    get('/api/doctors', setDoctors);
  }, []);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleBook(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, date: new Date(form.date).toISOString() }),
    });
    if (!res.ok) return setError((await res.json()).error);
    setForm(empty);
    get('/api/appointments', setAppointments);
  }
  async function setStatus(id,status){
    setError('');
    const res = await fetch(`/api/appointments/${id}/status`,{
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if(!res.ok) return setError((await res.json()).error);
    get('/api/appointments',setAppointments);
  }
  return (
    <div>
      <h2>Appointments</h2>
      <form onSubmit={handleBook}>
        <select name="patientId" value={form.patientId} onChange={change} required>
          <option value="">Choose a patient</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
          ))}
        </select>
        <select name="doctorId" value={form.doctorId} onChange={change} required>
          <option value="">Choose a doctor</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <input name="date" type="datetime-local" value={form.date} onChange={change} required />
        <button type="submit">Book</button>
      </form>
      {error && <p>{error}</p>}
      <table>
        <thead>
          <tr><th>Date</th><th>Patient</th><th>Doctor</th><th>Status</th></tr>
        </thead>
        <tbody>
          {appointments.map((a) => (
            <tr key={a.id}>
              <td>{new Date(a.date).toLocaleString('fr-FR')}</td>
              <td>{a.patient.firstName} {a.patient.lastName}</td>
              <td>{a.doctor.name}</td>
              <td>{a.status}</td>
              <td>
                {a.status === 'SCHEDULED' && (
                  <>
                    <button onClick={() => setStatus(a.id, 'DONE')}>Done</button>
                    <button onClick={() => setStatus(a.id, 'NO_SHOW')}>No-show</button>
                    <button onClick={() => setStatus(a.id, 'CANCELLED')}>Cancel</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
