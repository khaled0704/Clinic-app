const labels = { DONE: 'Done', NO_SHOW: 'No-show', CANCELLED: 'Cancelled' };

export default function VisitList({ visits, onStatus }) {
  return (
    <ul className="agenda">
      {visits.map((a) => (
        <li key={a.id} className={`visit ${a.status}`}>
          <time>{new Date(a.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</time>
          <div className="who">
            <strong>{a.patient.firstName} {a.patient.lastName}</strong>
            <span>with {a.doctor.name}</span>
          </div>
          {a.risk?.high_risk && <span className="risk">⚠ High risk</span>}
          {a.status === 'SCHEDULED' ? (
            <div className="actions">
              <button className="quiet" onClick={() => onStatus(a.id, 'DONE')}>Done</button>
              <button className="quiet" onClick={() => onStatus(a.id, 'NO_SHOW')}>No-show</button>
              <button className="quiet" onClick={() => onStatus(a.id, 'CANCELLED')}>Cancel</button>
            </div>
          ) : (
            <span className="state">{labels[a.status]}</span>
          )}
        </li>
      ))}
    </ul>
  );
}