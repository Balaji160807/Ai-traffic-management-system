// AIChat.js
import React, { useState, useRef, useEffect } from 'react';
import { useTraffic } from '../context/TrafficContext';

const SUGGESTIONS = [
  "What's the current traffic situation?",
  "Which intersections need urgent attention?",
  "Suggest the best route from West Gate to East Ave",
  "How can we reduce congestion on Main Street?",
  "Give me an environmental impact report",
  "What's causing the highest congestion right now?",
  "Predict traffic for the next hour",
  "Recommend signal timing optimizations",
];

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{ ...styles.msgRow, justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
      {!isUser && (
        <div style={styles.avatar}>
          <div style={styles.avatarRing} />
          <span style={styles.avatarText}>AI</span>
        </div>
      )}
      <div style={{
        ...styles.bubble,
        ...(isUser ? styles.userBubble : styles.aiBubble),
      }}>
        {msg.content.split('\n').map((line, i) => (
          <p key={i} style={{ margin: line === '' ? '4px 0' : '2px 0' }}>{line}</p>
        ))}
        <div style={styles.msgTime}>{new Date(msg.timestamp).toLocaleTimeString()}</div>
      </div>
    </div>
  );
}

export default function AIChat() {
  const { trafficState } = useTraffic();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello! I'm ARIA — Artificial Road Intelligence Assistant. I have real-time access to Salem City's traffic grid across all 6 monitored intersections.\n\nI can help you with:\n• Live traffic status & route recommendations\n• Congestion analysis and predictions\n• Incident impact assessment\n• Signal optimization strategies\n• Environmental impact reports\n\nHow can I assist you today?`,
      timestamp: Date.now(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const content = (text || input).trim();
    if (!content || loading) return;
    setInput('');
    setError(null);

    const userMsg = { role: 'user', content, timestamp: Date.now() };
    const history = messages.filter(m => m.role !== 'system');

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          conversationHistory: history.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI service error');

      setMessages(prev => [...prev, { role: 'assistant', content: data.reply, timestamp: Date.now() }]);
    } catch (err) {
      setError(err.message);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ I'm unable to connect to the AI service right now. Please check your ANTHROPIC_API_KEY in backend/.env and ensure the backend is running.\n\nError: ${err.message}`,
        timestamp: Date.now(),
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const congestion = trafficState?.stats?.congestionIndex ?? 0;

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.ariaInfo}>
          <div style={styles.ariaAvatar}>
            <div style={styles.ariaRing} className="pulse" />
            <span style={styles.ariaInitial}>A</span>
          </div>
          <div>
            <div style={styles.ariaName}>ARIA — AI ROAD INTELLIGENCE ASSISTANT</div>
            <div style={styles.ariaStatus}>
              <div style={styles.statusDot} className="pulse" />
              Online · Real-time grid access · Salem City Traffic Network
            </div>
          </div>
        </div>
        <div style={styles.liveStats}>
          <div style={styles.liveStat}>
            <span style={styles.liveLabel}>VEHICLES</span>
            <span style={styles.liveValue}>{trafficState?.stats?.totalVehicles ?? '—'}</span>
          </div>
          <div style={styles.liveStat}>
            <span style={styles.liveLabel}>CONGESTION</span>
            <span style={{ ...styles.liveValue, color: congestion > 0.7 ? 'var(--accent-red)' : congestion > 0.5 ? 'var(--accent-orange)' : 'var(--accent-green)' }}>
              {(congestion * 100).toFixed(0)}%
            </span>
          </div>
          <div style={styles.liveStat}>
            <span style={styles.liveLabel}>INCIDENTS</span>
            <span style={styles.liveValue}>{trafficState?.incidents?.filter(i => i.status === 'active').length ?? 0}</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={styles.chatArea}>
        {messages.map((msg, i) => <Message key={i} msg={msg} />)}
        {loading && (
          <div style={styles.typing}>
            <div style={styles.avatar}>
              <div style={styles.avatarRing} />
              <span style={styles.avatarText}>AI</span>
            </div>
            <div style={styles.typingDots}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ ...styles.dot, animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      <div style={styles.suggestions}>
        {SUGGESTIONS.slice(0, 4).map(s => (
          <button key={s} onClick={() => sendMessage(s)} style={styles.suggestion}>
            {s}
          </button>
        ))}
      </div>

      {/* Input */}
      <div style={styles.inputRow}>
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          placeholder="Ask ARIA about traffic, routes, incidents, optimizations..."
          style={styles.input}
          disabled={loading}
        />
        <button
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          style={{ ...styles.sendBtn, opacity: loading || !input.trim() ? 0.5 : 1 }}
        >
          {loading ? '⏳' : '▶'}
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: {
    height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column',
    padding: 24, gap: 16, overflow: 'hidden',
  },
  header: {
    background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
    borderRadius: 8, padding: '16px 20px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    flexShrink: 0,
  },
  ariaInfo: { display: 'flex', alignItems: 'center', gap: 14 },
  ariaAvatar: {
    width: 48, height: 48, position: 'relative',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  ariaRing: {
    position: 'absolute', inset: 0, borderRadius: '50%',
    border: '2px solid var(--accent-cyan)', boxShadow: 'var(--glow-cyan)',
  },
  ariaInitial: {
    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20,
    color: 'var(--accent-cyan)', zIndex: 1,
  },
  ariaName: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', letterSpacing: 1.5 },
  ariaStatus: { display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' },
  statusDot: { width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-green)', flexShrink: 0 },
  liveStats: { display: 'flex', gap: 24 },
  liveStat: { textAlign: 'center' },
  liveLabel: { display: 'block', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1 },
  liveValue: { display: 'block', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, color: 'var(--accent-cyan)', marginTop: 2 },
  chatArea: { flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16, padding: '4px 0' },
  msgRow: { display: 'flex', gap: 12, alignItems: 'flex-end' },
  avatar: {
    width: 32, height: 32, position: 'relative', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  avatarRing: { position: 'absolute', inset: 0, borderRadius: '50%', border: '1.5px solid var(--accent-cyan)' },
  avatarText: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--accent-cyan)', zIndex: 1 },
  bubble: { maxWidth: '75%', borderRadius: 8, padding: '12px 16px', lineHeight: 1.7, fontFamily: 'var(--font-body)', fontSize: 14 },
  aiBubble: { background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', borderBottomLeftRadius: 2 },
  userBubble: { background: 'rgba(41,121,255,0.15)', border: '1px solid rgba(41,121,255,0.4)', color: 'var(--text-primary)', borderBottomRightRadius: 2 },
  msgTime: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', marginTop: 8, textAlign: 'right' },
  typing: { display: 'flex', gap: 12, alignItems: 'flex-end' },
  typingDots: { display: 'flex', gap: 6, padding: '14px 16px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, alignItems: 'center' },
  dot: {
    width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-cyan)',
    animation: 'pulse-glow 1s ease-in-out infinite',
  },
  suggestions: { display: 'flex', gap: 8, flexWrap: 'wrap', flexShrink: 0 },
  suggestion: {
    background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.2)',
    color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', fontSize: 12,
    padding: '6px 14px', borderRadius: 20, cursor: 'pointer', transition: 'all 0.2s',
    whiteSpace: 'nowrap',
  },
  inputRow: { display: 'flex', gap: 12, flexShrink: 0 },
  input: {
    flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
    borderRadius: 8, padding: '14px 18px', color: 'var(--text-primary)',
    fontFamily: 'var(--font-body)', fontSize: 14,
    outline: 'none', transition: 'border-color 0.2s',
  },
  sendBtn: {
    background: 'rgba(41,121,255,0.2)', border: '1px solid var(--accent-blue)',
    color: 'var(--accent-blue)', borderRadius: 8, width: 52, fontSize: 18,
    cursor: 'pointer', transition: 'all 0.2s', flexShrink: 0,
  },
};
