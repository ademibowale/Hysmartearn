/* frontend/src/pages/AdminPage.jsx */
import React from 'react';
import AdminLogin from '../components/AdminLogin';
import AdminDashboardFull from '../components/AdminDashboardFull';

export default function AdminPage(){
  const [loggedIn, setLoggedIn] = React.useState(false);
  return (
    <div style={{minHeight:'100vh', background:'#000', color:'#fff'}}>
      {!loggedIn ? <AdminLogin onSuccess={()=>setLoggedIn(true)} /> : <AdminDashboardFull />}
    </div>
  );
}
