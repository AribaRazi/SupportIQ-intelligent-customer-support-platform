import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from './api';

const TicketContext = createContext(null);

export function TicketProvider({ children }) {
  const [tickets, setTickets] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const sequence = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++sequence.current;
    setState('loading');
    setError('');
    try {
      const result = await api.list();
      if (!Array.isArray(result.tickets)) throw new Error('The ticket list has an unexpected format.');
      if (current === sequence.current) {
        setTickets(result.tickets);
        setState('ready');
      }
    } catch (err) {
      if (current === sequence.current) {
        setError(err.message);
        setState('error');
      }
    }
  }, []);
  useEffect(() => { refresh(); return () => { sequence.current++; }; }, [refresh]);
  return <TicketContext.Provider value={{ tickets, state, error, refresh }}>{children}</TicketContext.Provider>;
}

export const useTickets = () => useContext(TicketContext);

export function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(undefined, options);
}
