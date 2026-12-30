import { useEffect, useState } from 'react'
import Patients from './Patients';
import Appointments from './Appointments';

export default function app(){
  const [user, setUser] = useState(null);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [error,setError] = useState('');

  async function loadUser(){
    const res = await fetch('/api/me');
    if (res.ok) setUser(await res.json());
  }

  useEffect(()=>{
    loadUser();
  }, []);

  async function handleLogin(e){
    e.preventDefault();
    setError('');
    const res = await fetch('/api/login',{
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({email,password}),
    });
    if (!res.ok) return setError('Invalid email or password');
    setPassword('');
    loadUser();
  }
  async function handleLogout(){
    await fetch('/api/logout', {method: 'POST'});
    setUser(null);
  }

  if(user){
    return(
      <div>
        <h1>Clinic</h1>
        <p>Logged in as {user.role}</p>
        <button onClick={handleLogout}>LogOut</button>
        <Patients />
        <Appointments />
      </div>
    );
  }

  return(
    <form onSubmit={handleLogin}>
      <h1>Clinic Login</h1>
      <input type="email" placeholder='Email' value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit">Login In</button>
      {error && <p>{error}</p>}
    </form>
  );
}