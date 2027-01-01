import { useEffect, useState } from 'react';
import PatientForm from '../components/PatientForm';

function age(birthDate) {
  const birth = new Date(birthDate);
  const now = new Date();
  const years = now.getFullYear() - birth.getFullYear();
  const hadBirthday =
    now.getMonth() > birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() >= birth.getDate());
  return hadBirthday ? years : years - 1;
}

export default function Patients({ role }) {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/patients');
      if (!res.ok) return setError('Could not load patients');
      setPatients(await res.json());
    }
    load();
  }, []);

  function handleAdded(patient) {
    setPatients([...patients, patient]);
    setShowForm(false);
  }

  const query = search.trim().toLowerCase();
  const found = patients.filter(
    (p) => `${p.firstName} ${p.lastName}`.toLowerCase().includes(query) || p.phone.includes(query)
  );

  return (
    <section>
      <div className="page-head">
        <h2>Patients</h2>
        {role !== 'DOCTOR' && (
          <button onClick={() => setShowForm(!showForm)}>{showForm ? 'Close' : 'New patient'}</button>
        )}
      </div>
      {showForm && <PatientForm onAdded={handleAdded} />}
      {error && <p className="error">{error}</p>}

      <input
        className="search"
        type="search"
        aria-label="Search patients"
        placeholder="Search by name or phone"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Phone</th><th>Birth date</th><th>Age</th></tr>
          </thead>
          <tbody>
            {found.map((p) => (
              <tr key={p.id}>
                <td>{p.firstName} {p.lastName}</td>
                <td>{p.phone}</td>
                <td>{p.birthDate.slice(0, 10)}</td>
                <td>{age(p.birthDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {found.length === 0 && <p>No patient found.</p>}
    </section>
  );
}