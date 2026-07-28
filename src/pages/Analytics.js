// Analytics.js
import React from 'react';
import { useTraffic } from '../context/TrafficContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts';

export default function Analytics() {
  const { trafficState } = useTraffic();
  if (!trafficState) return null;

  const { intersections, stats, history } = trafficState;
  const intArr = Object.values(intersections);

  // Bar chart: vehicles per intersection
  const vehicleData = intArr.map(i => ({ name: i.name.split('&')[0].trim(), vehicles: i.vehicleCount, speed: i.avgSpeed }));

  // Line chart: historical data
  const histData = history.slice(-20).map((h, i) => ({
    t: i, congestion: (h.congestion * 100).toFixed(1), speed: h.speed, vehicles: h.vehicles,
  }));

  // Radar chart: performance by zone
  const zoneMap = {};
  intArr.forEach(i => {
    if (!zoneMap[i.zone]) zoneMap[i.zone] = { zone: i.zone, speed: 0, capacity: 0, safety: 0, count: 0 };
    zoneMap[i.zone].speed += i.avgSpeed;
    zoneMap[i.zone].capacity += (1 - i.density) * 100;
    zoneMap[i.zone].safety += i.density < 0.5 ? 80 : 40;
    zoneMap[i.zone].count++;
  });
  const radarData = Object.values(zoneMap).map(z => ({
    zone: z.zone, Speed: (z.speed / z.count).toFixed(0),
    Capacity: (z.capacity / z.count).toFixed(0),
    Safety: (z.safety / z.count).toFixed(0),
  }));

  const TT = ({ active, payload, label }) => {
    if (!active || !payload) return null;
    return (
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, padding: 10 }}>
        {payload.map((p, i) => (
          <div key={i} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: p.color }}>
            {p.name}: {p.value}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={styles.page}>
      <div style={styles.title}>◈ TRAFFIC ANALYTICS — REAL-TIME OVERVIEW</div>

      {/* KPI row */}
      <div style={styles.kpiRow}>
        {[
          { label: 'AVG SPEED', value: `${stats.averageSpeed} km/h`, trend: '↑', color: 'var(--accent-cyan)' },
          { label: 'CONGESTION INDEX', value: `${(stats.congestionIndex * 100).toFixed(0)}%`, trend: stats.congestionIndex > 0.5 ? '↑' : '↓', color: stats.congestionIndex > 0.5 ? 'var(--accent-red)' : 'var(--accent-green)' },
          { label: 'AI OPTIMIZATIONS', value: stats.signalOptimizations, trend: '↑', color: 'var(--accent-green)' },
          { label: 'CO₂ SAVED', value: `${stats.co2Saved?.toFixed(1)} kg`, trend: '↑', color: '#69f0ae' },
        ].map(k => (
          <div key={k.label} style={{ ...styles.kpi, borderColor: k.color }}>
            <div style={{ ...styles.kpiVal, color: k.color }}>{k.value} <span style={{ fontSize: 18 }}>{k.trend}</span></div>
            <div style={styles.kpiLbl}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div style={styles.grid}>
        <div style={styles.chart}>
          <div style={styles.chartTitle}>◈ VEHICLES PER INTERSECTION</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={vehicleData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(13,58,110,0.4)" />
              <XAxis dataKey="name" tick={{ fill: '#546e7a', fontSize: 10 }} />
              <YAxis tick={{ fill: '#546e7a', fontSize: 10 }} />
              <Tooltip content={<TT />} />
              <Bar dataKey="vehicles" fill="#2979ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.chart}>
          <div style={styles.chartTitle}>◈ SPEED BY INTERSECTION</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={vehicleData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(13,58,110,0.4)" />
              <XAxis dataKey="name" tick={{ fill: '#546e7a', fontSize: 10 }} />
              <YAxis tick={{ fill: '#546e7a', fontSize: 10 }} unit=" km/h" />
              <Tooltip content={<TT />} />
              <Bar dataKey="speed" fill="#00e676" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.chart}>
          <div style={styles.chartTitle}>◈ HISTORICAL CONGESTION & SPEED</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={histData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(13,58,110,0.4)" />
              <XAxis dataKey="t" tick={{ fill: '#546e7a', fontSize: 10 }} />
              <YAxis yAxisId="c" orientation="left" tick={{ fill: '#546e7a', fontSize: 10 }} unit="%" />
              <YAxis yAxisId="s" orientation="right" tick={{ fill: '#546e7a', fontSize: 10 }} unit=" km/h" />
              <Tooltip content={<TT />} />
              <Legend wrapperStyle={{ fontFamily: 'var(--font-mono)', fontSize: 11 }} />
              <Line yAxisId="c" type="monotone" dataKey="congestion" stroke="#ff1744" strokeWidth={2} dot={false} name="Congestion %" />
              <Line yAxisId="s" type="monotone" dataKey="speed" stroke="#00e5ff" strokeWidth={2} dot={false} name="Speed km/h" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.chart}>
          <div style={styles.chartTitle}>◈ ZONE PERFORMANCE RADAR</div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(13,58,110,0.5)" />
              <PolarAngleAxis dataKey="zone" tick={{ fill: '#90a4ae', fontSize: 10 }} />
              <Radar name="Speed" dataKey="Speed" stroke="#00e5ff" fill="#00e5ff" fillOpacity={0.15} />
              <Radar name="Capacity" dataKey="Capacity" stroke="#00e676" fill="#00e676" fillOpacity={0.15} />
              <Tooltip content={<TT />} />
              <Legend wrapperStyle={{ fontFamily: 'var(--font-mono)', fontSize: 11 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: 24, display: 'flex', flexDirection: 'column', gap: 20 },
  title: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: 'var(--text-secondary)', letterSpacing: 2 },
  kpiRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 },
  kpi: { background: 'var(--bg-card)', border: '1px solid', borderRadius: 8, padding: 20 },
  kpiVal: { fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700 },
  kpiLbl: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, marginTop: 6 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  chart: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 },
  chartTitle: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--text-secondary)', letterSpacing: 2, marginBottom: 16 },
};
