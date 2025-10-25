/* frontend/src/components/AdminProfitDashboard.jsx */
import React, { useEffect, useState } from 'react';

export default function AdminProfitDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/admin/projections');
        const json = await res.json();
        if (!json.ok) throw new Error(json.error || 'Failed to load');
        setData(json);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div style={{padding:20,color:'#FFD700',background:'#000'}}>Loading projections...</div>;
  if (error) return <div style={{padding:20,color:'red'}}>Error: {error}</div>;

  const { usersCount, weeklyActiveTasks, weeklySwaps, monthlyAds, projections } = data;
  const { dailyAvg, weeklyTotal, monthlyTotal, breakdown } = projections;

  return (
    <div style={{padding:20, background:'#000', color:'#fff', minHeight:200}}>
      <h2 style={{color:'#FFD700'}}>Profit Projection Dashboard</h2>
      <div>Users count: {usersCount}</div>
      <div>Weekly active tasks: {weeklyActiveTasks}</div>
      <div>Weekly swaps: {weeklySwaps}</div>
      <div>Monthly Ads (baseline): ${monthlyAds}</div>
      <hr style={{borderColor:'#C8A951'}}/>
      <h3 style={{color:'#FFD700'}}>Projections</h3>
      <div>Daily Avg: ${dailyAvg}</div>
      <div>Weekly Total: ${weeklyTotal}</div>
      <div>Monthly Total: ${monthlyTotal}</div>
      <h4 style={{color:'#FFD700'}}>Breakdown (weekly)</h4>
      <div>Task revenue: ${breakdown.weeklyTaskRevenue}</div>
      <div>DeFi fees: ${breakdown.weeklyDefiFees}</div>
      <div>Ads: ${breakdown.weeklyAds}</div>
    </div>
  );
}
