import React, { useEffect, useState } from 'react';
import AffiliateTaskList from '../components/AffiliateTaskList';

const styles = {
  container: { backgroundColor: '#000000', minHeight: '100vh', padding: 20, color: '#D4AF37' },
  header: { color: '#D4AF37', fontSize: 22, fontWeight: '700', marginBottom: 8 },
  subtitle: { color: 'rgba(212,175,55,0.9)', marginBottom: 12 }
};

export default function TasksScreen() {
  const [tasksByPartner, setTasksByPartner] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadTasks() {
    try {
      setLoading(true);
      const res = await fetch('/api/tasks/list');
      const json = await res.json();
      if (json && json.success) {
        setTasksByPartner(json.data);
      } else {
        setTasksByPartner([]);
      }
    } catch (e) {
      console.error(e);
      setTasksByPartner([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.header}>SmartEarn Tasks</div>
      <div style={styles.subtitle}>Complete partner tasks to earn rewards</div>
      {loading ? <div style={{color:'#D4AF37'}}>Loading...</div> : (
        tasksByPartner.map(partner => (
          <AffiliateTaskList key={partner.partner} partner={partner} />
        ))
      )}
    </div>
  );
}
