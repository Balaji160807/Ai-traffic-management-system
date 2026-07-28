// TrafficContext.js
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const TrafficContext = createContext(null);

const SOCKET_URL = 'http://localhost:5000';

export function TrafficProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [trafficState, setTrafficState] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const s = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    setSocket(s);

    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));

    s.on('traffic:state', (state) => {
      setTrafficState(prev => {
        // Detect new incidents
        if (prev && state.incidents) {
          const prevIds = new Set((prev.incidents || []).map(i => i.id));
          const newIncidents = state.incidents.filter(i => !prevIds.has(i.id) && i.status === 'active');
          if (newIncidents.length > 0) {
            newIncidents.forEach(inc => {
              addNotification({
                type: inc.severity === 'critical' ? 'danger' : 'warning',
                title: `${inc.type} Detected`,
                message: `${inc.intersectionName} — ${inc.severity.toUpperCase()} severity`,
                icon: inc.severity === 'critical' ? '🚨' : '⚠️',
              });
            });
          }
        }
        return state;
      });
    });

    return () => s.disconnect();
  }, []);

  const addNotification = useCallback((notif) => {
    const id = Date.now();
    setNotifications(prev => [{ id, ...notif, timestamp: Date.now() }, ...prev].slice(0, 8));
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  }, []);

  const triggerIncident = useCallback(() => {
    socket?.emit('trigger:incident');
  }, [socket]);

  const toggleAI = useCallback((intersectionId) => {
    socket?.emit('toggle:ai', { intersectionId });
  }, [socket]);

  const dismissNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  return (
    <TrafficContext.Provider value={{
      connected, trafficState, notifications,
      triggerIncident, toggleAI, dismissNotification, addNotification,
    }}>
      {children}
    </TrafficContext.Provider>
  );
}

export const useTraffic = () => {
  const ctx = useContext(TrafficContext);
  if (!ctx) throw new Error('useTraffic must be used within TrafficProvider');
  return ctx;
};
