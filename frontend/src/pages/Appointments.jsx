import { useEffect, useState } from 'react';
import AppointmentForm from '../components/AppointmentForm';
import VisitList from '../components/VisitList';

function groupByDay(list) {
  const days = {};
  for (const a of list) {
    const day = new Date(a.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    if (!days[day]) days[day] = [];
    days[day].push(a);
  }
  return Object.entries(days);
}

export default function Appointments({ role }) {
  const [appointments, setAppointments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    const res = await fetch('/api/appointments');
    if (res.ok) setAppointments(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(id, status) {
    setError('');
    const res = await fetch(`/api/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return setError((await res.json()).error);
    load();
  }

  function handleBooked() {
    setShowForm(false);
    load();
  }

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const today = appointments.filter((a) => new Date(a.date) >= start && new Date(a.date) < end);
  const upcoming = appointments.filter((a) => new Date(a.date) >= end);
  const past = appointments.filter((a) => new Date(a.date) < start).reverse();

  function renderDays(list) {
    return groupByDay(list).map(([day, visits]) => (
      <div key={day}>
        <h4 className="day">{day}</h4>
        <VisitList visits={visits} onStatus={setStatus} />
      </div>
    ));
  }

  return (
    <section>
      <div className="page-head">
        <h2>Appointments</h2>
        {role !== 'DOCTOR' && (
          <button onClick={() => setShowForm(!showForm)}>{showForm ? 'Close' : 'New appointment'}</button>
        )}
      </div>
      {showForm && <AppointmentForm onBooked={handleBooked} />}
      {error && <p className="error">{error}</p>}

      <h3 className="group">Today</h3>
      {today.length > 0 ? <VisitList visits={today} onStatus={setStatus} /> : <p>No visits today.</p>}

      <h3 className="group">Upcoming</h3>
      {upcoming.length > 0 ? renderDays(upcoming) : <p>Nothing booked after today.</p>}

      {past.length > 0 && (
        <details className="past">
          <summary>Past visits ({past.length})</summary>
          {renderDays(past)}
        </details>
      )}
    </section>
  );
}