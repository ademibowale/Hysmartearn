// verify_seed.js - simple HTTP smoke test to ensure seeding worked
const fetch = require('node-fetch');
const base = process.env.API_BASE || 'http://localhost:4000/api/user';

async function run(){
  try{
    console.log('Checking /dashboard...');
    let res = await fetch(base + '/dashboard'); let j = await res.json(); console.log('/dashboard:', j.ok ? 'OK' : 'FAIL', 'contains:', Object.keys(j.data || {}).join(','));
    console.log('Checking /tasks...');
    res = await fetch(base + '/tasks'); j = await res.json(); console.log('/tasks:', j.ok ? `OK (${j.tasks.length} tasks)` : 'FAIL');
    console.log('Checking /trades...');
    res = await fetch(base + '/trades'); j = await res.json(); console.log('/trades:', j.ok ? `OK (${j.trades.length} trades)` : 'FAIL');
    console.log('Checking /analytics/profit...');
    res = await fetch(base + '/analytics/profit'); j = await res.json(); console.log('/analytics/profit:', j.ok ? `OK` : 'FAIL', j.data || {});
    process.exit(0);
  }catch(e){ console.error('Smoke test failed', e); process.exit(2); }
}

run();