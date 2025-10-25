/* frontend/src/pages/SmartEarn.jsx */
import React, { useEffect, useState } from 'react';

export default function SmartEarn(){
  const [tasks, setTasks] = useState([]);
  useEffect(()=>{
    async function load(){ 
      try{ const res = await fetch('/api/tasks/active'); const j = await res.json(); setTasks(j); }catch(e){ console.error(e); }
    }
    load();
  },[]);
  return (
    <div style={{background:'#000', color:'#fff', padding:20}}>
      <h2 style={{color:'#FFD700'}}>SmartEarn Tasks</h2>
      <div>These tasks are paid via affiliate partners and payouts are distributed from HySmartEarn wallet.</div>
      <div style={{marginTop:12}}>
        {tasks && tasks.length ? tasks.map((t,i)=> (
          <div key={i} style={{border:'1px solid #C8A951',padding:12,marginBottom:8}}>
            <div style={{fontWeight:700}}>{t.title}</div>
            <div>{t.description}</div>
            <div>Reward: {t.reward} {t.payoutToken || 'USDT'}</div>
            <div style={{marginTop:8}}><a href={t.affiliateLink} target="_blank" rel="noreferrer" style={{color:'#FFD700'}}>Start Task</a></div>
          </div>
        )) : <div>No tasks available</div>}
      </div>
    </div>
  );
}
