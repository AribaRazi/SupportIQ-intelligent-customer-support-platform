import React, { useEffect, useRef } from 'react';
import { AlertCircle, Inbox, LoaderCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from './data';

export function Badge({ value }) {
  const label = value || 'Unclassified';
  const key = label.toLowerCase();
  const tone = ['high', 'urgent'].includes(key) ? 'copper' : ['resolved', 'closed', 'normal'].includes(key) ? 'green' : key === 'open' ? 'amber' : 'neutral';
  return <span className={`badge ${tone}`}><i />{label}</span>;
}

export function DataState({ state, error, retry, children }) {
  if (state === 'loading') return <div className="state-box" role="status"><LoaderCircle className="spin" size={22} /> Loading live data…</div>;
  if (state === 'error') return <div className="state-box error-box" role="alert"><AlertCircle size={22} /><span>{error}</span>{retry && <button className="button secondary" onClick={retry}>Try again</button>}</div>;
  return children;
}

export function Empty({ children = 'No tickets found.' }) {
  return <div className="state-box"><Inbox size={24} /><span>{children}</span></div>;
}

export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const dialog = ref.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); previous?.focus(); };
  }, []);
  return <dialog ref={ref} className="modal" onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === ref.current) onClose(); }}>
    <div className="modal-heading"><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button></div>
    {children}
  </dialog>;
}

export function TicketTable({ tickets }) {
  if (!tickets.length) return <Empty />;
  return <div className="table-scroll"><table>
    <thead><tr><th>Ticket / issue</th><th>Customer</th><th>Category</th><th>Urgency</th><th>Status</th><th>Created</th></tr></thead>
    <tbody>{tickets.map(ticket => <tr key={ticket.ticket_id}>
      <td><Link className="ticket-link" to={`/tickets/${encodeURIComponent(ticket.ticket_id)}`}>{ticket.instruction}</Link><small>#{ticket.ticket_id.slice(0, 8).toUpperCase()}</small></td>
      <td>{ticket.customer_name || '—'}</td><td>{ticket.category || '—'}</td>
      <td><Badge value={ticket.urgency} /></td><td><Badge value={ticket.status} /></td><td className="nowrap">{formatDate(ticket.created_at)}</td>
    </tr>)}</tbody>
  </table></div>;
}
