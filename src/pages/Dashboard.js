// Dashboard.js
import React from 'react';
import { useTraffic } from '../context/TrafficContext';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadialBarChart, RadialBar, PieChart, Pie, Cell
} from 'recharts';

function StatCard({ label, value, unit, icon, color, sub, pulse }) {
  return (
    <div style={{ ...styles.statCard, borderColor: color }}>
      <div style={{ ...styles.statGlow, background: color }} />
      <div style={styles.statHeader}>
        <span style={styles.statIcon}>{icon}</span>
        <span style={{ ...styles.statLabel }}>{label}</span>
      </div>
      <div style={{ ...styles.statValue, color }}>
        {pulse ? <span className="pulse">{value}</span> : value}
        {unit && <span style={styles.statUnit}>{unit}</span>}
      </div>
      {sub && <div style={styles.statSub}>{sub}</div>}
    </div>
  );
}

function IntersectionRow({ int }) {
  const densityPct = (int.density * 100).toFixed(0);
  const signalColor = int.signalPhase === 'green' ? 'var(--signal-green)'
    : int.signalPhase === 'yellow' ? 'var(--signal-yellow)' : 'var(--signal-red)';

  return (
    <div style={styles.intRow}>
      <div style={styles.intName}>
        <div style={{ ...styles.signalDot, background: signalColor, boxShadow: `0 0 8px ${signalColor}` }} className="pulse" />
        <span>{int.name}</span>
      </div>
      <div style={styles.intStats}>
        <span style={styles.intStat}>{int.vehicleCount} veh</span>
        <span style={styles.intStat}>{int.avgSpeed} km/h</span>
        <div style={styles.densityBar}>
          <div style={{
            ...styles.densityFill,
            width: `${densityPct}%`,
            background: int.density > 0.7 ? 'var(--accent-red)'
              : int.density > 0.5 ? 'var(--accent-orange)' : 'var(--accent-green)',
          }} />
        </div>
        <span style={{ ...styles.intStat, minWidth: 40 }}>{densityPct}%</span>
        <span style={{
          ...styles.aiChip,
          background: int.aiControlled ? 'rgba(0,230,118,0.15)' : 'rgba(144,164,174,0.1)',
          borderColor: int.aiControlled ? 'var(--accent-green)' : 'var(--text-muted)',
          color: int.aiControlled ? 'var(--accent-green)' : 'var(--text-muted)',
        }}>
          {int.aiControlled ? 'AI ON' : 'MANUAL'}
        </span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { trafficState, triggerIncident } = useTraffic();
  if (!trafficState) return (
    <div style={styles.loading}>
      <div style={styles.loadingDot} className="pulse" />
      <span>CONNECTING TO TRAFFIC GRID...</span>
    </div>
  );

  const { stats, intersections, incidents, aiDecisions, history } = trafficState;
  const activeIncidents = incidents.filter(i => i.status === 'active');
  const histData = history.slice(-20).map((h, i) => ({
    t: i, congestion: (h.congestion * 100).toFixed(0),
    vehicles: h.vehicles, speed: h.speed,
  }));

  const zoneData = Object.values(intersections).reduce((acc, int) => {
    const z = int.zone || 'other';
    if (!acc[z]) acc[z] = { zone: z, count: 0 };
    acc[z].count += int.vehicleCount;
    return acc;
  }, {});
  const pieData = Object.values(zoneData);
  const PIE_COLORS = ['#00e5ff', '#2979ff', '#00e676', '#ff9100', '#e040fb', '#ff1744'];

  return (
    <div style={styles.page}>
      {/* Stats */}
      <div style={styles.statsGrid}>
        <StatCard label="TOTAL VEHICLES" value={stats.totalVehicles} icon="🚗" color="var(--accent-cyan)" sub="On monitored roads" pulse />
        <StatCard label="AVG SPEED" value={stats.averageSpeed} unit=" km/h" icon="⚡" color="var(--accent-blue)" sub="Network average" />
        <StatCard label="CONGESTION" value={(stats.congestionIndex * 100).toFixed(0)} unit="%" icon="📊" color={stats.congestionIndex > 0.7 ? 'var(--accent-red)' : stats.congestionIndex > 0.5 ? 'var(--accent-orange)' : 'var(--accent-green)'} sub={stats.congestionIndex > 0.7 ? 'CRITICAL — Action needed' : 'Within parameters'} />
        <StatCard label="ACTIVE INCIDENTS" value={activeIncidents.length} icon="🚨" color={activeIncidents.length > 0 ? 'var(--accent-red)' : 'var(--accent-green)'} sub={`${stats.incidentsToday} total today`} pulse={activeIncidents.length > 0} />
        <StatCard label="AI OPTIMIZATIONS" value={stats.signalOptimizations} icon="🤖" color="var(--accent-green)" sub="Signal cycles adjusted" />
        <StatCard label="CO₂ SAVED" value={stats.co2Saved?.toFixed(1)} unit=" kg" icon="🌿" color="#69f0ae" sub="Via signal optimization" />
      </div>

      {/* Charts */}
      <div style={styles.chartsRow}>
        <div style={styles.chartCard}>
          <div style={styles.cardTitle}>◈ CONGESTION TIMELINE</div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={histData}>
              <defs>
                <linearGradient id="cGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(13,58,110,0.5)" />
              <XAxis dataKey="t" tick={{ fill: '#546e7a', fontSize: 10 }} />
              <YAxis tick={{ fill: '#546e7a', fontSize: 10 }} domain={[0, 100]} unit="%" />
              <Tooltip contentStyle={{ background: '#041428', border: '1px solid #0d3a6e', borderRadius: 4 }} labelStyle={{ color: '#90a4ae' }} itemStyle={{ color: '#00e5ff' }} />
              <Area type="monotone" dataKey="congestion" stroke="#00e5ff" fill="url(#cGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.chartCard}>
          <div style={styles.cardTitle}>◈ VEHICLES BY ZONE</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} dataKey="count" nameKey="zone" cx="50%" cy="50%" outerRadius={80} label={({ zone, percent }) => `${zone} ${(percent * 100).toFixed(0)}%`} labelLine={{ stroke: '#546e7a' }}>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#041428', border: '1px solid #0d3a6e', borderRadius: 4 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Intersections + AI Decisions */}
      <div style={styles.bottomRow}>
        <div style={styles.tableCard}>
          <div style={styles.cardTitle}>◈ INTERSECTION STATUS</div>
          <div style={styles.intList}>
            {Object.values(intersections).map(int => <IntersectionRow key={int.id} int={int} />)}
          </div>
        </div>

        <div style={styles.aiCard}>
          <div style={styles.cardTitle}>◈ ARIA AI DECISIONS</div>
          <div style={styles.aiList}>
            {(aiDecisions || []).slice(0, 8).map((d, i) => (
              <div key={d.id} style={styles.aiDecision} className="fade-up">
                <div style={styles.aiDecHeader}>
                  <span style={{ ...styles.aiImpact, background: d.impact === 'high' ? 'rgba(255,23,68,0.2)' : 'rgba(255,145,0,0.2)', color: d.impact === 'high' ? 'var(--accent-red)' : 'var(--accent-orange)', borderColor: d.impact === 'high' ? 'var(--accent-red)' : 'var(--accent-orange)' }}>
                    {d.impact?.toUpperCase()}
                  </span>
                  <span style={styles.aiIntersection}>{d.intersectionName}</span>
                  <span style={styles.aiConf}>{(d.confidence * 100).toFixed(0)}%</span>
                </div>
                <div style={styles.aiAction}>{d.action}</div>
                <div style={styles.aiTime}>{new Date(d.timestamp).toLocaleTimeString()}</div>
              </div>
            ))}
            {(!aiDecisions || aiDecisions.length === 0) && (
              <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12, padding: 16, textAlign: 'center' }}>
                Monitoring... No optimizations needed
              </div>
            )}
          </div>
          <button onClick={triggerIncident} style={styles.triggerBtn}>
            ⚡ SIMULATE INCIDENT
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: 24, display: 'flex', flexDirection: 'column', gap: 20 },
  loading: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
    height: 400, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', letterSpacing: 2,
  },
  loadingDot: { width: 12, height: 12, borderRadius: '50%', background: 'var(--accent-cyan)' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 },
  statCard: {
    background: 'var(--bg-card)', border: '1px solid', borderRadius: 8,
    padding: 20, position: 'relative', overflow: 'hidden',
    transition: 'transform 0.2s',
  },
  statGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, opacity: 0.8 },
  statHeader: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 },
  statIcon: { fontSize: 18 },
  statLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1 },
  statValue: { fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700, lineHeight: 1 },
  statUnit: { fontSize: 16, fontWeight: 400 },
  statSub: { marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' },
  chartsRow: { display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 },
  chartCard: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 },
  cardTitle: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--text-secondary)', letterSpacing: 2, marginBottom: 16 },
  bottomRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  tableCard: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 },
  intList: { display: 'flex', flexDirection: 'column', gap: 8 },
  intRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: 'var(--bg-secondary)', borderRadius: 6 },
  intName: { display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 },
  signalDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
  intStats: { display: 'flex', alignItems: 'center', gap: 12 },
  intStat: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)', minWidth: 55 },
  densityBar: { width: 80, height: 4, background: 'var(--bg-primary)', borderRadius: 2, overflow: 'hidden' },
  densityFill: { height: '100%', borderRadius: 2, transition: 'width 0.5s' },
  aiChip: { fontFamily: 'var(--font-mono)', fontSize: 10, border: '1px solid', borderRadius: 3, padding: '2px 6px' },
  aiCard: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 },
  aiList: { display: 'flex', flexDirection: 'column', gap: 8, flex: 1, overflowY: 'auto', maxHeight: 340 },
  aiDecision: { background: 'var(--bg-secondary)', borderRadius: 6, padding: 12, borderLeft: '3px solid var(--accent-blue)' },
  aiDecHeader: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 },
  aiImpact: { fontFamily: 'var(--font-mono)', fontSize: 10, border: '1px solid', borderRadius: 3, padding: '1px 5px' },
  aiIntersection: { fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 12, color: 'var(--text-primary)', flex: 1 },
  aiConf: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent-cyan)' },
  aiAction: { fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-secondary)' },
  aiTime: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', marginTop: 4 },
  triggerBtn: {
    background: 'rgba(255,23,68,0.1)', border: '1px solid var(--accent-red)',
    color: 'var(--accent-red)', fontFamily: 'var(--font-display)', fontWeight: 600,
    fontSize: 12, letterSpacing: 1, padding: '10px 16px', borderRadius: 6,
    cursor: 'pointer', transition: 'all 0.2s',
  },
};
