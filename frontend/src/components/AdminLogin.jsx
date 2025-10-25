/* frontend/src/components/AdminLogin.jsx */
import React, { useState } from 'react';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
export default function AdminLogin({ onSuccess }){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const auth = getAuth();
  async function submit(e){
    e.preventDefault();
    setLoading(true); setError(null);
    try{
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await userCred.user.getIdToken(true);
      // post to server to set HttpOnly cookie
      const res = await fetch('/api/admin/session', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ idToken }) });
      const j = await res.json();
      if(!j.ok) throw new Error(j.error || 'Failed to create admin session');
      // store idToken in localStorage as fallback for API Authorization (not ideal, but cookie is HttpOnly)
      setAdminToken(idToken);
      if (onSuccess) onSuccess();
    }catch(e){ setError(e.message); } finally { setLoading(false); }
  }
  return (
    <div style={{padding:20, background:'#000', color:'#fff'}}>
      <h3 style={{color:'#FFD700'}}>Admin Login</h3>
      <form onSubmit={submit}>
        <div><input placeholder="admin email" value={email} onChange={e=>setEmail(e.target.value)} style={{padding:8}}/></div>
        <div><input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} style={{padding:8}}/></div>
        <div><button disabled={loading} style={{background:'#C8A951',color:'#000',padding:'8px 12px'}}>Sign in</button></div>
        {error && <div style={{color:'red'}}>{error}</div>}
      </form>
    </div>
  );
}
