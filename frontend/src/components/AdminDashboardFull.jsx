import { getAdminToken } from '../utils/adminAuth';
/* frontend/src/components/AdminDashboardFull.jsx - Recharts version */
import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar } from 'recharts';

export default function AdminDashboardFull(){
  const [proj, setProj] = useState(null);
  const [hist, setHist] = useState([]);
  useEffect(()=>{
    async function load(){
      try{
        const r1 = await fetch('/api/admin/projections');
        const j1 = await r1.json();
        setProj(j1);
        const r2 = await fetch('/api/admin/history', { headers: { 'Authorization': getAdminToken() || '' } });
        const j2 = await r2.json();
        setHist(j2.data || []);
      }catch(e){ console.error(e); }
    }
    load();
  },[]);
  return (
    <div style={{padding:20, background:'#000', color:'#fff'}}>
      <h2 style={{color:'#FFD700'}}>Admin Dashboard</h2>
      {proj && proj.ok && (
        <div>
          <h3 style={{color:'#FFD700'}}>Projections</h3>
          <div>Daily Avg: ${proj.projections.dailyAvg}</div>
          <div>Weekly Total: ${proj.projections.weeklyTotal}</div>
          <div>Monthly Total: ${proj.projections.monthlyTotal}</div>
        </div>
      )}
      <hr style={{borderColor:'#C8A951'}} />
      <h3 style={{color:'#FFD700'}}>Historical (last 8 weeks)</h3>
      <div style={{background:'#111',padding:10}}>
        <BarChart width={600} height={250} data={hist.map((d,i)=>({ name: d.start || i+1, swaps: d.swaps || 0, total: d.total || 0 }))}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" stroke="#fff"/>
          <YAxis stroke="#fff"/>
          <Tooltip />
          <Legend />
          <Bar dataKey="swaps" fill="#C8A951" />
          <Bar dataKey="total" fill="#FFD700" />
        </BarChart>
      </div>
    </div>
  );
}
