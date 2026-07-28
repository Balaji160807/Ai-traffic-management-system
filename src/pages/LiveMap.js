// LiveMap.js
import React, { useState } from 'react';
import { useTraffic } from '../context/TrafficContext';

// Fixed positions for the 6 intersections on our SVG canvas
const INT_POSITIONS = {
  'INT-001': { x: 380, y: 250, label: 'Main & 1st' },
  'INT-002': { x: 550, y: 180, label: 'Park & Market' },
  'INT-003': { x: 220, y: 300, label: 'Ring & NH-44' },
  'INT-004': { x: 620, y: 310, label: 'East & Hospital' },
  'INT-005': { x: 160, y: 200, label: 'West & School' },
  'INT-006': { x: 480, y: 390, label: 'Industrial & Port' },
};

// Road connections
const ROADS = [
  ['INT-001', 'INT-002'], ['INT-001', 'INT-003'], ['INT-001', 'INT-004'],
  ['INT-001', 'INT-006'], ['INT-002', 'INT-004'], ['INT-003', 'INT-005'],
  ['INT-003', 'INT-006'], ['INT-005', 'INT-001'], ['INT-002', 'INT-006'],
];

function SignalLight({ phase }) {
  return (
    <div style={styles.signal}>
      {['red', 'yellow', 'green'].map(c => (
        <div key={c} style={{
          ...styles.signalLight,
          background: phase === c
            ? (c === 'red' ? 'var(--signal-red)' : c === 'yellow' ? 'var(--signal-yellow)' : 'var(--signal-green)')
            : 'rgba(255,255,255,0.08)',
          boxShadow: phase === c
            ? `0 0 12px ${c === 'red' ? 'var(--signal-red)' : c === 'yellow' ? 'var(--signal-yellow)' : 'var(--signal-green)'}`
            : 'none',
        }} className={phase === c ? 'pulse' : ''} />
      ))}
    </div>
  );
}

export default function LiveMap() {
  const { trafficState, toggleAI } = useTraffic();
  const [selected, setSelected] = useState(null);

  if (!trafficState) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400, color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', letterSpacing: 2 }}>
      LOADING GRID...
    </div>
  );

  const { intersections, incidents } = trafficState;
  const activeIncidents = incidents.filter(i => i.status === 'active');

  const densityColor = (d) => {
    if (d > 0.7) return '#ff1744';
    if (d > 0.5) return '#ff9100';
    if (d > 0.3) return '#ffea00';
    return '#00e676';
  };

  const selectedInt = selected ? intersections[selected] : null;

  return (
    <div style={styles.page}>
      {/* SVG Map */}
      <div style={styles.mapWrapper}>
        <div style={styles.mapHeader}>
          <span style={styles.mapTitle}>◈ SALEM CITY TRAFFIC GRID — LIVE</span>
          <div style={styles.mapLegend}>
            {[['#00e676', 'FREE'], ['#ffea00', 'MODERATE'], ['#ff9100', 'HEAVY'], ['#ff1744', 'CRITICAL']].map(([c, l]) => (
              <div key={l} style={styles.legendItem}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
                <span style={styles.legendLabel}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 800 500" style={styles.svg}>
          {/* Grid lines */}
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 60} x2="800" y2={i * 60} stroke="rgba(13,58,110,0.2)" strokeWidth="1" />
          ))}
          {Array.from({ length: 14 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 60} y1="0" x2={i * 60} y2="500" stroke="rgba(13,58,110,0.2)" strokeWidth="1" />
          ))}

          {/* Roads */}
          {ROADS.map(([a, b], i) => {
            const pa = INT_POSITIONS[a], pb = INT_POSITIONS[b];
            const intA = intersections[a], intB = intersections[b];
            const avgDensity = ((intA?.density || 0) + (intB?.density || 0)) / 2;
            const color = densityColor(avgDensity);
            return (
              <g key={i}>
                <line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
                  stroke="rgba(13,58,110,0.4)" strokeWidth="8" />
                <line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
                  stroke={color} strokeWidth="3" strokeOpacity="0.7"
                  strokeDasharray={avgDensity > 0.6 ? "8,4" : "none"} />
              </g>
            );
          })}

          {/* Intersections */}
          {Object.entries(INT_POSITIONS).map(([id, pos]) => {
            const int = intersections[id];
            if (!int) return null;
            const color = densityColor(int.density);
            const isSelected = selected === id;
            const hasIncident = activeIncidents.some(i => i.intersectionId === id);
            return (
              <g key={id} onClick={() => setSelected(isSelected ? null : id)}
                style={{ cursor: 'pointer' }}>
                {/* Outer ring */}
                <circle cx={pos.x} cy={pos.y} r={isSelected ? 28 : 22}
                  fill="none" stroke={color} strokeWidth="2"
                  strokeOpacity={isSelected ? 1 : 0.6} />
                {/* Pulse ring on incident */}
                {hasIncident && (
                  <circle cx={pos.x} cy={pos.y} r="35"
                    fill="none" stroke="var(--accent-red)" strokeWidth="1.5"
                    strokeOpacity="0.5" className="pulse" />
                )}
                {/* Main node */}
                <circle cx={pos.x} cy={pos.y} r={isSelected ? 18 : 14}
                  fill={isSelected ? `${color}30` : 'var(--bg-card)'}
                  stroke={color} strokeWidth={isSelected ? 3 : 2} />
                {/* Signal phase dot */}
                <circle cx={pos.x} cy={pos.y} r="5"
                  fill={int.signalPhase === 'green' ? 'var(--signal-green)'
                    : int.signalPhase === 'yellow' ? 'var(--signal-yellow)' : 'var(--signal-red)'} />
                {/* AI indicator */}
                {int.aiControlled && (
                  <text x={pos.x + 16} y={pos.y - 14}
                    fill="var(--accent-cyan)" fontSize="10" fontFamily="var(--font-mono)">AI</text>
                )}
                {/* Incident indicator */}
                {hasIncident && (
                  <text x={pos.x - 5} y={pos.y - 20}
                    fill="var(--accent-red)" fontSize="14">⚠</text>
                )}
                {/* Label */}
                <text x={pos.x} y={pos.y + 32}
                  textAnchor="middle" fill="#90a4ae" fontSize="10"
                  fontFamily="var(--font-mono)">{pos.label}</text>
                {/* Vehicle count */}
                <text x={pos.x} y={pos.y + 44}
                  textAnchor="middle" fill={color} fontSize="11"
                  fontFamily="var(--font-mono)" fontWeight="bold">
                  {int.vehicleCount}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Side panel */}
      <div style={styles.sidebar}>
        {/* Selected intersection details */}
        {selectedInt && (
          <div style={styles.detailCard} className="slide-in">
            <div style={styles.detailTitle}>
              <span style={{ fontSize: 16 }}>◈</span> {selectedInt.name}
            </div>
            <SignalLight phase={selectedInt.signalPhase} />
            <div style={styles.detailGrid}>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>VEHICLES</span>
                <span style={styles.detailValue}>{selectedInt.vehicleCount}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>AVG SPEED</span>
                <span style={styles.detailValue}>{selectedInt.avgSpeed} km/h</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>DENSITY</span>
                <span style={{ ...styles.detailValue, color: densityColor(selectedInt.density) }}>
                  {(selectedInt.density * 100).toFixed(0)}%
                </span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>WAIT TIME</span>
                <span style={styles.detailValue}>{selectedInt.waitTime}s</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>ZONE</span>
                <span style={styles.detailValue}>{selectedInt.zone?.toUpperCase()}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>SIGNAL</span>
                <span style={{ ...styles.detailValue, color: selectedInt.signalPhase === 'green' ? 'var(--signal-green)' : selectedInt.signalPhase === 'yellow' ? 'var(--signal-yellow)' : 'var(--signal-red)' }}>
                  {selectedInt.signalPhase.toUpperCase()}
                </span>
              </div>
            </div>
            <div style={styles.laneBox}>
              <div style={styles.detailLabel}>LANE COUNTS</div>
              <div style={styles.laneGrid}>
                {Object.entries(selectedInt.lanes).map(([dir, cnt]) => (
                  <div key={dir} style={styles.laneItem}>
                    <span style={styles.laneDir}>{dir.toUpperCase()}</span>
                    <span style={styles.laneCnt}>{cnt}</span>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => toggleAI(selected)}
              style={{
                ...styles.toggleBtn,
                background: selectedInt.aiControlled ? 'rgba(0,230,118,0.1)' : 'rgba(41,121,255,0.1)',
                borderColor: selectedInt.aiControlled ? 'var(--accent-green)' : 'var(--accent-blue)',
                color: selectedInt.aiControlled ? 'var(--accent-green)' : 'var(--accent-blue)',
              }}
            >
              🤖 {selectedInt.aiControlled ? 'DISABLE AI CONTROL' : 'ENABLE AI CONTROL'}
            </button>
          </div>
        )}

        {/* Active incidents */}
        <div style={styles.incidentPanel}>
          <div style={styles.detailTitle}>⚡ ACTIVE INCIDENTS ({activeIncidents.length})</div>
          {activeIncidents.length === 0
            ? <div style={styles.noIncidents}>✅ All clear — no active incidents</div>
            : activeIncidents.map(inc => (
              <div key={inc.id} style={{
                ...styles.incidentItem,
                borderColor: inc.severity === 'critical' ? 'var(--accent-red)' : inc.severity === 'high' ? 'var(--accent-orange)' : 'var(--accent-yellow)',
              }}>
                <div style={styles.incidentHeader}>
                  <span style={{ ...styles.sevBadge, background: inc.severity === 'critical' ? 'rgba(255,23,68,0.2)' : 'rgba(255,145,0,0.15)', color: inc.severity === 'critical' ? 'var(--accent-red)' : 'var(--accent-orange)' }}>
                    {inc.severity.toUpperCase()}
                  </span>
                  <span style={styles.incidentType}>{inc.type}</span>
                </div>
                <div style={styles.incidentLoc}>{inc.intersectionName}</div>
                <div style={styles.incidentMeta}>
                  {inc.affectedVehicles} vehicles affected · ETA {inc.estimatedClearTime} min
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'flex', gap: 20, padding: 24, height: 'calc(100vh - 64px)', overflow: 'hidden' },
  mapWrapper: { flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  mapHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid var(--border)' },
  mapTitle: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'var(--text-secondary)', letterSpacing: 2 },
  mapLegend: { display: 'flex', gap: 16 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6 },
  legendLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' },
  svg: { flex: 1, width: '100%', background: 'var(--bg-secondary)', cursor: 'default' },
  sidebar: { width: 300, display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto' },
  detailCard: { background: 'var(--bg-card)', border: '1px solid var(--border-bright)', borderRadius: 8, padding: 18 },
  detailTitle: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--accent-cyan)', letterSpacing: 1, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 },
  signal: { display: 'flex', gap: 8, marginBottom: 16, justifyContent: 'center' },
  signalLight: { width: 20, height: 20, borderRadius: '50%', transition: 'all 0.3s' },
  detailGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 },
  detailItem: { display: 'flex', flexDirection: 'column', gap: 4 },
  detailLabel: { fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1 },
  detailValue: { fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' },
  laneBox: { background: 'var(--bg-secondary)', borderRadius: 6, padding: 10, marginBottom: 14 },
  laneGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 },
  laneItem: { display: 'flex', justifyContent: 'space-between' },
  laneDir: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' },
  laneCnt: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent-cyan)' },
  toggleBtn: { width: '100%', border: '1px solid', borderRadius: 6, padding: '10px', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 12, letterSpacing: 1, cursor: 'pointer', transition: 'all 0.2s' },
  incidentPanel: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 18, flex: 1 },
  incidentItem: { background: 'var(--bg-secondary)', borderLeft: '3px solid', borderRadius: 6, padding: 12, marginBottom: 10 },
  incidentHeader: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 },
  sevBadge: { fontFamily: 'var(--font-mono)', fontSize: 10, borderRadius: 3, padding: '2px 6px' },
  incidentType: { fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' },
  incidentLoc: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 },
  incidentMeta: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' },
  noIncidents: { fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-green)', padding: '16px 0', textAlign: 'center' },
};
