import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Bot, FileUp, Plus, Search, Sparkles } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from './api';
import { Badge, DataState, Empty, Modal, TicketTable } from './components';
import { formatDate, useTickets } from './data';
import BulkUpload from './BulkUpload';

const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
const urgencies = ['Normal', 'High'];
const lower = s => (s || '').toLowerCase();

function CreateTicket({ onClose, onCreated }) {
  const [name, setName] = useState('');
  const [instruction, setInstruction] = useState('');
  const [prediction, setPrediction] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  async function preview() {
    setBusy('preview'); setError('');
    try { setPrediction(await api.predict(instruction.trim())); }
    catch (err) { setError(err.message); }
    finally { setBusy(''); }
  }
  async function submit(e) {
    e.preventDefault(); setBusy('create'); setError('');
    try { const result = await api.create({ customer_name: name.trim(), instruction: instruction.trim() }); onCreated(result.ticket); }
    catch (err) { setError(err.message); setBusy(''); }
  }
  return <Modal title="Create a ticket" onClose={() => { if (!busy) onClose(); }}>
    <form onSubmit={submit} className="form-stack">
      <label>Customer name<input required maxLength={100} value={name} onChange={e => setName(e.target.value)} placeholder="Enter customer name" /></label>
      <label>Issue description<textarea required minLength={3} rows={5} value={instruction} onChange={e => { setInstruction(e.target.value); setPrediction(null); }} placeholder="Describe the customer's issue" /></label>
      <button type="button" className="button secondary align-start" disabled={!!busy || instruction.trim().length < 3} onClick={preview}><Sparkles size={16} />{busy === 'preview' ? 'Analyzing…' : 'Preview AI classification'}</button>
      {prediction && <div className="insight-inline"><strong>{prediction.category}</strong><Badge value={prediction.urgency} /><span>{prediction.urgency_reason}</span></div>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button type="button" className="button secondary" disabled={!!busy} onClick={onClose}>Cancel</button><button className="button primary" disabled={!!busy || !name.trim() || instruction.trim().length < 3}>{busy === 'create' ? 'Creating…' : 'Create ticket'}</button></div>
    </form>
  </Modal>;
}

export function Tickets() {
  const { tickets, state, error, refresh } = useTickets();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [urgency, setUrgency] = useState('All');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();
  const categories = [...new Set(tickets.map(t => t.category).filter(Boolean))].sort();
  const filtered = useMemo(() => tickets.filter(t => {
    const query = search.trim().toLowerCase();
    return (!query || [t.ticket_id, t.customer_name, t.instruction, t.category].some(v => lower(v).includes(query)))
      && (status === 'All' || lower(t.status) === lower(status))
      && (urgency === 'All' || lower(t.urgency) === lower(urgency))
      && (category === 'All' || t.category === category);
  }).sort((a, b) => sort === 'oldest' ? (Date.parse(a.created_at) || 0) - (Date.parse(b.created_at) || 0) : sort === 'customer' ? (a.customer_name || '').localeCompare(b.customer_name || '') : (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0)), [tickets, search, status, urgency, category, sort]);
  const reset = () => { setSearch(''); setStatus('All'); setUrgency('All'); setCategory('All'); };
  useEffect(() => {
    if (params.get('create') === '1') { setCreating(true); setParams({}, { replace: true }); }
  }, [params, setParams]);
  function created(ticket) {
    setCreating(false); refresh();
    if (ticket?.ticket_id) navigate('/tickets/' + encodeURIComponent(ticket.ticket_id));
  }
  return <>
    <div className="page-heading"><div><div className="eyebrow">WORKSPACE</div><h1>Ticket management</h1><p>Find, review, and manage customer conversations.</p></div>
      <div className="heading-actions"><button className="button secondary" onClick={() => setUploading(true)}><FileUp size={18} /> Bulk Upload</button>
        <button className="button primary" onClick={() => setCreating(true)}><Plus size={18} /> New ticket</button></div></div>
    <section className="panel ticket-panel">
      <div className="filters">
        <label className="search-field"><Search size={18} /><input aria-label="Search tickets" placeholder="Search tickets, customers or issues…" value={search} onChange={e => setSearch(e.target.value)} /></label>
        <select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}><option value="All">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</select>
        <select aria-label="Filter by urgency" value={urgency} onChange={e => setUrgency(e.target.value)}><option value="All">All urgencies</option>{urgencies.map(s => <option key={s}>{s}</option>)}</select>
        <select aria-label="Filter by category" value={category} onChange={e => setCategory(e.target.value)}><option value="All">All categories</option>{categories.map(s => <option key={s}>{s}</option>)}</select>
        <select aria-label="Sort tickets" value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="customer">Customer A–Z</option></select>
      </div>
      <DataState state={state} error={error} retry={refresh}>
        <div className="results-line">{filtered.length} of {tickets.length} tickets <button className="plain-button" onClick={reset}>Clear filters</button></div>
        {filtered.length ? <TicketTable tickets={filtered} /> : <Empty>No matching tickets. Try changing your filters.</Empty>}
      </DataState>
    </section>
    {creating && <CreateTicket onClose={() => setCreating(false)} onCreated={created} />}
    {uploading && <BulkUpload onClose={() => setUploading(false)} onImported={refresh} />}
  </>;
}

export function TicketDetail() {
  const { id } = useParams();
  const { refresh } = useTickets();
  const [ticket, setTicket] = useState(null);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [urgency, setUrgency] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setState('loading'); setError(''); setNotice(''); setTicket(null);
    api.detail(id).then(t => { if (active) { setTicket(t); setStatus(t.status || 'Open'); setUrgency(t.urgency || 'Normal'); setState('ready'); } })
      .catch(err => { if (active) { setError(err.message); setState('error'); } });
    return () => { active = false; };
  }, [id, attempt]);
  async function save(e) {
    e.preventDefault(); setSaving(true); setNotice(''); setError('');
    try {
      const result = await api.update(id, { status, urgency });
      if (result.ticket) setTicket(result.ticket);
      setNotice('Ticket updated successfully.'); refresh();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <>
    <Link className="back-link" to="/tickets"><ArrowLeft size={16} /> All tickets</Link>
    <DataState state={state} error={error} retry={() => setAttempt(n => n + 1)}>
      {ticket && <>
        <div className="page-heading"><div><div className="eyebrow">TICKET #{ticket.ticket_id.slice(0, 8).toUpperCase()}</div><h1>Ticket details</h1><p>Created {formatDate(ticket.created_at)}</p></div><Badge value={ticket.status} /></div>
        <div className="detail-grid">
          <section className="panel detail-main"><h2>Customer conversation</h2><div className="customer-line"><span className="avatar">{(ticket.customer_name || '?')[0].toUpperCase()}</span><div><small>Customer</small><strong>{ticket.customer_name || '—'}</strong></div></div>
            <div className="issue-text">{ticket.instruction}</div>
            <div className="insight-block"><div className="eyebrow"><Sparkles size={14} /> AI INSIGHTS</div><h3>Classification</h3><p>Category <strong>{ticket.category || 'Unclassified'}</strong></p><p>Urgency <Badge value={ticket.urgency} /></p><p>{ticket.urgency_reason || 'No urgency reasoning available.'}</p></div>
            <Link className="button primary" to={'/assistant?ticket=' + encodeURIComponent(id)}><Bot size={18} /> Open AI Assistant <ArrowRight size={16} /></Link>
          </section>
          <section className="panel detail-side"><h2>Manage ticket</h2><form className="form-stack" onSubmit={save}>
            <label>Status<select value={status} onChange={e => setStatus(e.target.value)}>{[...new Set([...statuses, status])].map(s => <option key={s}>{s}</option>)}</select></label>
            <label>Urgency<select value={urgency} onChange={e => setUrgency(e.target.value)}>{[...new Set([...urgencies, urgency])].map(s => <option key={s}>{s}</option>)}</select></label>
            {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="success-text" role="status">{notice}</p>}
            <button className="button primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
          </form></section>
        </div>
      </>}
    </DataState>
  </>;
}
