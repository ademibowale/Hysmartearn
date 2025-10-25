/* frontend/src/components/AdminAffiliatePanel.jsx */
import React, { useEffect, useState } from 'react';

export default function AdminAffiliatePanel(){
  const [received, setReceived] = useState([]);
  const [payouts, setPayouts] = useState([]);
  useEffect(()=>{
    async function load(){
      try{
        const r1 = await fetch('/api/affiliate/received');
        const j1 = await r1.json();
        setReceived(j1.data || []);
        const r2 = await fetch('/api/affiliate/payouts');
        const j2 = await r2.json();
        setPayouts(j2.data || []);
      }catch(e){ console.error(e); }
    }
    load();
  },[]);
  return (
    <div style={{background:'#000',color:'#fff',padding:20}}>
      <h2 style={{color:'#FFD700'}}>Affiliate Receipts</h2>
      <div><strong>Received:</strong></div>
      <div>{received.map(r=> <div key={r._id} style={{border:'1px solid #333',padding:8,margin:6}}>{r.provider} {r.amount} {r.tokenAddress} {r.onchainTxHash}</div>)}</div>
      <h3 style={{color:'#FFD700'}}>Pending Payouts</h3>
      <div>{payouts.map(p=> <div key={p._id} style={{border:'1px solid #333',padding:8,margin:6}}>To: {p.userWallet} {p.userShare} {p.tokenAddress} Status: {p.status}</div>)}</div>
    </div>
  );
}
