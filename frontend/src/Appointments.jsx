import { useEffect, useState } from 'react';

const empty = { patientId: '', doctorId: '', date: '' };
const labels = { DONE: 'Done', NO_SHOW: 'No-show', CANCELLED: 'Cancelled' };

export default function Appointments({ role }) {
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

  async function setStatus(id, status) {
    setError('');
    const res = await fetch(`/api/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return setError((await res.json()).error);
    get('/api/appointments', setAppointments);
  }

  // group the appointments by day
  const days = {};
  for (const a of appointments) {
    const day = new Date(a.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    if (!days[day]) days[day] = [];
    days[day].push(a);
  }

  return (
    <section>
      <h2>Appointments</h2>
      {role !== 'DOCTOR' && (
      <form className="entry" onSubmit={handleBook}>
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
      )}
      {error && <p className="error">{error}</p>}
      {appointments.length === 0 && <p>No appointments yet. Book the first one above.</p>}

      {Object.entries(days).map(([day, list]) => (
        <div key={day}>
          <h3 className="day">{day}</h3>
          <ul className="agenda">
            {list.map((a) => (
              <li key={a.id} className={`visit ${a.status}`}>
                <time>{new Date(a.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</time>
                <div className="who">
                  <strong>{a.patient.firstName} {a.patient.lastName}</strong>
                  <span>with {a.doctor.name}</span>
                </div>
                {a.risk?.high_risk && <span className="risk">⚠ High risk</span>}
                {a.status === 'SCHEDULED' ? (
                  <div className="actions">
                    <button className="quiet" onClick={() => setStatus(a.id, 'DONE')}>Done</button>
                    <button className="quiet" onClick={() => setStatus(a.id, 'NO_SHOW')}>No-show</button>
                    <button className="quiet" onClick={() => setStatus(a.id, 'CANCELLED')}>Cancel</button>
                  </div>
                ) : (
                  <span className="state">{labels[a.status]}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
