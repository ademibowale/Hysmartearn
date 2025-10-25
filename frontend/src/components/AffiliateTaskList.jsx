import React from 'react';

const styles = {
  section: { marginBottom: 20 },
  titleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { color: '#D4AF37', fontSize: 18, fontWeight: 700 },
  card: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(212,175,55,0.12)', padding: 12, borderRadius: 10, marginBottom: 10 },
  taskRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  taskInfo: { color: '#fff' },
  reward: { color: '#D4AF37', fontWeight: 700 },
  button: { background: '#D4AF37', color: '#000', padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 700 }
};

export default function AffiliateTaskList({ partner }) {
  const openTask = (task) => {
    // Open link in new tab / in-app browser
    window.open(task.link, '_blank', 'noopener');
    // Optionally record that task was started for tracking (fire and forget)
    fetch('/api/tasks/started', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ taskId: task.id, partner: partner.partner }) }).catch(()=>{});
  };

  return (
    <div style={styles.section}>
      <div style={styles.titleRow}>
        <div style={styles.title}>{partner.displayName || partner.partner}</div>
        <div style={{color:'rgba(212,175,55,0.8)'}}>{partner.tasks.length} tasks</div>
      </div>
      {partner.tasks.map(task => (
        <div key={task.id} style={styles.card}>
          <div style={styles.taskRow}>
            <div>
              <div style={styles.taskInfo}>{task.title}</div>
              <div style={{color:'rgba(255,255,255,0.6)', fontSize:12}}>{task.description}</div>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={styles.reward}>{task.reward}</div>
              <button style={styles.button} onClick={() => openTask(task)}>Start Task</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
