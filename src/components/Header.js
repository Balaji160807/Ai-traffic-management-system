// Header.js
import React, { useState, useEffect } from 'react';
import { useTraffic } from '../context/TrafficContext';

export default function Header({ activePage, setActivePage }) {
  const { connected, trafficState } = useTraffic();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const nav = [
    { id: 'dashboard', label: 'DASHBOARD', icon: '⬡' },
    { id: 'map', label: 'LIVE MAP', icon: '◈' },
    { id: 'incidents', label: 'INCIDENTS', icon: '⚡' },
    { id: 'analytics', label: 'ANALYTICS', icon: '◇' },
    { id: 'ai-chat', label: 'ARIA AI', icon: '◎' },
  ];

  const congestion = trafficState?.stats?.congestionIndex ?? 0;

  return (
    <header style={styles.header}>
      {/* Scan line effect */}
      <div style={styles.scanBar} />

      <div style={styles.inner}>
        {/* Logo */}
        <div style={styles.logo}>
          <div style={styles.logoIcon}>
            <div style={styles.logoRing} />
            <span style={styles.logoText}>TM</span>
          </div>
          <div>
            <div style={styles.logoTitle}>AI TRAFFIC CONTROL</div>
            <div style={styles.logoSub}>SALEM CITY — NEURAL GRID v2.4</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={styles.nav}>
          {nav.map(item => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              style={{
                ...styles.navBtn,
                ...(activePage === item.id ? styles.navActive : {}),
              }}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              {item.label}
              {item.id === 'incidents' && trafficState?.incidents?.filter(i => i.status === 'active').length > 0 && (
                <span style={styles.badge}>
                  {trafficState.incidents.filter(i => i.status === 'active').length}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Status bar */}
        <div style={styles.statusBar}>
          <div style={styles.statusItem}>
            <div style={{
              ...styles.dot,
              background: congestion > 0.7 ? 'var(--accent-red)' : congestion > 0.5 ? 'var(--accent-orange)' : 'var(--accent-green)',
              boxShadow: `0 0 8px ${congestion > 0.7 ? 'var(--accent-red)' : congestion > 0.5 ? 'var(--accent-orange)' : 'var(--accent-green)'}`,
            }} className="pulse" />
            <span style={styles.statusLabel}>
              {congestion > 0.7 ? 'CRITICAL' : congestion > 0.5 ? 'HEAVY' : congestion > 0.3 ? 'MODERATE' : 'CLEAR'}
            </span>
          </div>
          <div style={styles.divider} />
          <div style={styles.statusItem}>
            <div style={{
              ...styles.dot,
              background: connected ? 'var(--accent-green)' : 'var(--accent-red)',
              boxShadow: `0 0 8px ${connected ? 'var(--accent-green)' : 'var(--accent-red)'}`,
            }} />
            <span style={styles.statusLabel}>{connected ? 'LIVE' : 'OFFLINE'}</span>
          </div>
          <div style={styles.divider} />
          <div style={styles.clock}>
            {time.toLocaleTimeString('en-IN', { hour12: false })}
          </div>
        </div>
      </div>
    </header>
  );
}

const styles = {
  header: {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
    background: 'rgba(2, 11, 24, 0.95)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid var(--border)',
    height: 64,
    overflow: 'hidden',
  },
  scanBar: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 2,
    background: 'linear-gradient(90deg, transparent, var(--accent-cyan), transparent)',
    animation: 'shimmer 3s ease-in-out infinite',
  },
  inner: {
    maxWidth: 1600, margin: '0 auto', height: '100%',
    display: 'flex', alignItems: 'center', gap: 32, padding: '0 24px',
  },
  logo: { display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 },
  logoIcon: {
    width: 40, height: 40, position: 'relative',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  logoRing: {
    position: 'absolute', inset: 0, borderRadius: '50%',
    border: '2px solid var(--accent-cyan)',
    boxShadow: 'var(--glow-cyan)',
    animation: 'rotate-slow 8s linear infinite',
  },
  logoText: {
    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14,
    color: 'var(--accent-cyan)', zIndex: 1,
  },
  logoTitle: {
    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16,
    color: 'var(--text-primary)', letterSpacing: 2,
  },
  logoSub: {
    fontFamily: 'var(--font-mono)', fontSize: 10,
    color: 'var(--text-muted)', letterSpacing: 1,
  },
  nav: { display: 'flex', gap: 4, flex: 1, justifyContent: 'center' },
  navBtn: {
    background: 'transparent', border: '1px solid transparent',
    color: 'var(--text-secondary)', fontFamily: 'var(--font-display)',
    fontWeight: 600, fontSize: 12, letterSpacing: 1.5,
    padding: '6px 16px', borderRadius: 4, cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: 6, position: 'relative',
    transition: 'all 0.2s', whiteSpace: 'nowrap',
  },
  navActive: {
    background: 'rgba(0, 229, 255, 0.08)',
    borderColor: 'var(--accent-cyan)',
    color: 'var(--accent-cyan)',
    boxShadow: 'inset 0 0 20px rgba(0,229,255,0.05)',
  },
  navIcon: { fontSize: 14 },
  badge: {
    position: 'absolute', top: -4, right: -4,
    background: 'var(--accent-red)', color: '#fff',
    borderRadius: '50%', width: 16, height: 16,
    fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700,
  },
  statusBar: { display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 },
  statusItem: { display: 'flex', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: '50%' },
  statusLabel: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)', letterSpacing: 1 },
  divider: { width: 1, height: 20, background: 'var(--border)' },
  clock: {
    fontFamily: 'var(--font-mono)', fontSize: 14,
    color: 'var(--accent-cyan)', letterSpacing: 2,
  },
};
