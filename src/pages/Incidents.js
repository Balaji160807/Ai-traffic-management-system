// Incidents.js
import React, { useState } from 'react';
import { useTraffic } from '../context/TrafficContext';

const SEV_CONFIG = {
  critical: { color: 'var(--accent-red)', bg: 'rgba(255,23,68,0.12)', icon: '🚨' },
  high:     { color: 'var(--accent-orange)', bg: 'rgba(255,145,0,0.12)', icon: '⚠️' },
  medium:   { color: 'var(--accent-yellow)', bg: 'rgba(255,234,0,0.12)', icon: '⚡' },
  low:      { color: 'var(--accent-green)', bg: 'rgba(0,230,118,0.1)', icon: 'ℹ️' },
};

export default function Incidents() {
  const { trafficState, triggerIncident } = useTraffic();
  const [filter, setFilter] = useState('all');

  if (!trafficState) return null;
  const { incidents, stats } = trafficState;

  const filtered = filter === 'all' ? incidents
    : filter === 'active' ? incidents.filter(i => i.status === 'active')
    : incidents.filter(i => i.status === 'resolved');

  const active = incidents.filter(i => i.status === 'active');
  const resolved = incidents.filter(i => i.status === 'resolved');

  return (
    <div style={styles.page}>
      {/* Header stats */}
      <div style={styles.statsRow}>
        {[
          { label: 'TOTAL TODAY', value: stats.incidentsToday, color: 'var(--accent-cyan)' },
          { label: 'ACTIVE NOW', value: active.length, color: active.length > 0 ? 'var(--accent-red)' : 'var(--accent-green)' },
          { label: 'RESOLVED', value: resolved.length, color: 'var(--accent-green)' },
          { label: 'CRITICAL', value: active.filter(i => i.severity === 'critical').length, color: 'var(--accent-red)' },
        ].map(s => (
          <div key={s.label} style={{ ...styles.statBox, borderColor: s.color }}>
            <div style={{ ...styles.statVal, color: s.color }}>{s.value}</div>
            <div style={styles.statLbl}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={styles.tabs}>
        {['all', 'active', 'resolved'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ ...styles.tab, ...(filter === f ? styles.tabActive : {}) }}>
            {f.toUpperCase()} ({f === 'all' ? incidents.length : f === 'active' ? active.length : resolved.length})
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button onClick={triggerIncident} style={styles.triggerBtn}>
          ⚡ SIMULATE INCIDENT
        </button>
      </div>

      {/* Incident list */}
      <div style={styles.list}>
        {filtered.length === 0 && (
          <div style={styles.empty}>
            <span style={{ fontSize: 40 }}>✅</span>
            <div>No incidents in this view</div>
          </div>
        )}
        {filtered.map(inc => {
          const cfg = SEV_CONFIG[inc.severity] || SEV_CONFIG.low;
          return (
            <div key={inc.id} style={{ ...styles.card, borderColor: cfg.color, background: cfg.bg }} className="slide-in">
              <div style={styles.cardTop}>
                <div style={styles.cardLeft}>
                  <span style={styles.incIcon}>{cfg.icon}</span>
                  <div>
                    <div style={styles.incType}>{inc.type}</div>
                    <div style={styles.incLocation}>{inc.intersectionName}</div>
                  </div>
                </div>
                <div style={styles.cardRight}>
                  <span style={{ ...styles.sevPill, color: cfg.color, borderColor: cfg.color }}>
                    {inc.severity.toUpperCase()}
                  </span>
                  <span style={{ ...styles.statusPill, color: inc.status === 'active' ? 'var(--accent-red)' : 'var(--accent-green)', borderColor: inc.status === 'active' ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                    {inc.status.toUpperCase()}
                  </span>
                </div>
              </div>
              <div style={styles.cardBody}>
                <div style={styles.incDesc}>{inc.description}</div>
                <div style={styles.incMeta}>
                  <span>🚗 {inc.affectedVehicles} vehicles affected</span>
                  <span>⏱ ETA: {inc.estimatedClearTime} min</span>
                  <span>🕐 {new Date(inc.timestamp).toLocaleTimeString()}</span>
                  {inc.resolvedAt && <span>✅ Cleared: {new Date(inc.resolvedAt).toLocaleTimeString()}</span>}
                </div>
              </div>
              {inc.status === 'active' && (
                <div style={styles.aiNote}>
                  🤖 ARIA AI is actively re-routing traffic around this incident
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  page: { padding: 24, display: 'flex', flexDirection: 'column', gap: 20 },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 },
  statBox: { background: 'var(--bg-card)', border: '1px solid', borderRadius: 8, padding: 20, textAlign: 'center' },
  statVal: { fontFamily: 'var(--font-display)', fontSize: 42, fontWeight: 700 },
  statLbl: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: 1, marginTop: 4 },
  tabs: { display: 'flex', gap: 8, alignItems: 'center' },
  tab: { background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 12, letterSpacing: 1, padding: '8px 20px', borderRadius: 4, cursor: 'pointer', transition: 'all 0.2s' },
  tabActive: { background: 'rgba(0,229,255,0.08)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan)' },
  triggerBtn: { background: 'rgba(255,23,68,0.1)', border: '1px solid var(--accent-red)', color: 'var(--accent-red)', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 12, letterSpacing: 1, padding: '8px 20px', borderRadius: 4, cursor: 'pointer' },
  list: { display: 'flex', flexDirection: 'column', gap: 14 },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: 60, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 14 },
  card: { border: '1px solid', borderRadius: 8, padding: 20, transition: 'all 0.3s' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  cardLeft: { display: 'flex', gap: 14, alignItems: 'flex-start' },
  incIcon: { fontSize: 28 },
  incType: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)' },
  incLocation: { fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 },
  cardRight: { display: 'flex', gap: 8, alignItems: 'center' },
  sevPill: { fontFamily: 'var(--font-mono)', fontSize: 11, border: '1px solid', borderRadius: 4, padding: '3px 10px' },
  statusPill: { fontFamily: 'var(--font-mono)', fontSize: 11, border: '1px solid', borderRadius: 4, padding: '3px 10px' },
  cardBody: { paddingLeft: 42 },
  incDesc: { fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-secondary)', marginBottom: 10 },
  incMeta: { display: 'flex', gap: 20, flexWrap: 'wrap', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' },
  aiNote: { marginTop: 12, marginLeft: 42, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent-cyan)', background: 'rgba(0,229,255,0.06)', borderRadius: 4, padding: '6px 12px', borderLeft: '2px solid var(--accent-cyan)' },
};
