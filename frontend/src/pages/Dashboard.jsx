import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/dashboard');
      if (!res.ok) return setError('Could not load the dashboard');
      setData(await res.json());
    }
    load();
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading...</p>;

  const figures = [
    ['Visits today', data.today],
    ['Patients', data.patients],
    ['No-show rate', `${data.noShowRate}%`],
    ['Unpaid', `${data.unpaid.toFixed(3)} DT`],
    ['Medicines low in stock', data.lowStock],
  ];

  return (
    <section>
      <h2>Dashboard</h2>
      <dl className="figures">
        {figures.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}