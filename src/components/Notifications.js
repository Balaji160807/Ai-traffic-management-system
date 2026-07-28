// Notifications.js
import React from 'react';
import { useTraffic } from '../context/TrafficContext';

export default function Notifications() {
  const { notifications, dismissNotification } = useTraffic();
  if (!notifications.length) return null;

  return (
    <div style={styles.container}>
      {notifications.map(n => (
        <div key={n.id} style={{
          ...styles.notif,
          borderColor: n.type === 'danger' ? 'var(--accent-red)' : n.type === 'warning' ? 'var(--accent-orange)' : 'var(--accent-cyan)',
          background: n.type === 'danger' ? 'rgba(255,23,68,0.1)' : n.type === 'warning' ? 'rgba(255,145,0,0.1)' : 'rgba(0,229,255,0.08)',
        }} className="slide-in">
          <span style={styles.icon}>{n.icon}</span>
          <div style={styles.content}>
            <div style={styles.title}>{n.title}</div>
            <div style={styles.message}>{n.message}</div>
          </div>
          <button onClick={() => dismissNotification(n.id)} style={styles.close}>✕</button>
        </div>
      ))}
    </div>
  );
}

const styles = {
  container: { position: 'fixed', top: 80, right: 24, zIndex: 200, display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 360 },
  notif: { display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 14px', borderRadius: 8, border: '1px solid', backdropFilter: 'blur(8px)' },
  icon: { fontSize: 20, flexShrink: 0 },
  content: { flex: 1 },
  title: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--text-primary)', letterSpacing: 0.5 },
  message: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 },
  close: { background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12, padding: 2, flexShrink: 0 },
};
