import { useEffect, useState } from "react";
const empty = { firstName: '', lastName: '', birthDate: '', gender: 'MALE', phone: '' };

export default function Patients(){
    const [patients, setPatients ] = useState([]);
    const [error,setError] = useState('');
    const [form, setForm] = useState(empty);

    useEffect(()=>{
        async function load(){
            const res = await fetch('/api/patients');
            if(!res.ok) return setError('Could not oad patients');
            setPatients(await res.json());
        }
        load();
    }, []);
    function change(e){
        setForm({ ...form,[e.target.name]: e.target.value});
    }

    async function handleAdd(e){
        e.preventDefault();
        setError('');
        const res = await fetch('/api/patients',{
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(form),
        });
        if(!res.ok) return setError((await res.json()).error);
        const patient = await res.json();
        setPatients([...patients, patient]);
        setForm(empty);
    }
    return(
        <div>
            <h2>Patients</h2>
            <form onSubmit={handleAdd}>
                <input name="firstName" placeholder="First name" value={form.firstName} onChange={change} required />
                <input name="lastName" placeholder="Last name" value={form.lastName} onChange={change} required />
                <input name="birthDate" type="date" value={form.birthDate} onChange={change} required />
                <select name="gender" value={form.gender} onChange={change}>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                </select>
                <input name="phone" placeholder="Phone" value={form.phone} onChange={change} required />
                <button type="submit">Add patient</button>
            </form>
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