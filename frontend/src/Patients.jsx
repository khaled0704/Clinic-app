import { useEffect, useState } from "react";

export default function Patients(){
    const [patients, setPatients ] = useState([]);
    const [error,setError] = useState('');

    useEffect(()=>{
        async function load(){
            const res = await fetch('/api/patients');
            if(!res.ok) return setError('Could not oad patients');
            setPatients(await res.json());
        }
        load();
    }, []);
    return(
        <div>
            <h2>Patients</h2>
            {error && <p>{error}</p>}
            <table>
                <thead>
                    <tr><th>Name</th><th>Phone</th><th>Birth Date</th></tr>
                </thead>
                <tbody>
                    {patients.map((p)=>(
                        <tr key={p.id}>
                            <td>{p.firstName} {p.lastName}</td>
                            <td>{p.phone}</td>
                            <td>{p.birthDate.slice(0,10)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}