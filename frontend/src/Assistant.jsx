import React, { useEffect, useState } from 'react';
import { Bot, Check, Copy, FileText, Sparkles } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { api } from './api';
import { useTickets } from './data';

export default function Assistant() {
  const { tickets, state: listState } = useTickets();
  const [params, setParams] = useSearchParams();
  const selected = params.get('ticket') || '';
  const [instruction, setInstruction] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loadingTicket, setLoadingTicket] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let active = true;
    setResult(null); setError(''); setCopied(false);
    if (!selected) { setInstruction(''); setLoadingTicket(false); return; }
    setLoadingTicket(true);
    api.detail(selected).then(ticket => { if (active) setInstruction(ticket.instruction || ''); })
      .catch(err => { if (active) { setInstruction(''); setError(err.message); } })
      .finally(() => { if (active) setLoadingTicket(false); });
    return () => { active = false; };
  }, [selected]);
  async function generate(e) {
    e?.preventDefault();
    if (instruction.trim().length < 3) return;
    setBusy(true); setError(''); setCopied(false); setResult(null);
    try { setResult(await api.suggest(instruction.trim())); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(result.suggested_response); setCopied(true); }
    catch { setError('Unable to copy automatically. Select and copy the response text.'); }
  }
  return <>
    <div className="page-heading"><div><div className="eyebrow">AI WORKSPACE</div><h1>AI Assistant</h1><p>Draft a response grounded in your support knowledge base.</p></div></div>
    <div className="assistant-grid">
      <section className="panel assistant-input"><div className="panel-heading"><div><h2>Customer issue</h2><p>Select a ticket or enter an issue to begin.</p></div><span className="metric-icon green"><Bot size={21} /></span></div>
        <form className="form-stack" onSubmit={generate}>
          <label>Ticket<select value={selected} disabled={busy || listState === 'loading'} onChange={e => setParams(e.target.value ? { ticket: e.target.value } : {})}>
            <option value="">Enter manually</option>
            {selected && !tickets.some(t => t.ticket_id === selected) && <option value={selected}>Selected ticket</option>}
            {tickets.map(t => <option key={t.ticket_id} value={t.ticket_id}>{t.customer_name} · {t.instruction.slice(0, 55)}</option>)}
          </select></label>
          <label>Issue description<textarea rows={9} required minLength={3} disabled={busy || loadingTicket} value={instruction} onChange={e => { setInstruction(e.target.value); setResult(null); setCopied(false); }} placeholder={loadingTicket ? 'Loading ticket…' : 'Enter the customer’s message…'} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button primary" disabled={busy || loadingTicket || instruction.trim().length < 3}><Sparkles size={17} />{busy ? 'Generating response…' : 'Generate suggestion'}</button>
        </form>
      </section>
      <section className="panel assistant-output" aria-live="polite"><div className="panel-heading"><div><div className="eyebrow">GENERATED DRAFT</div><h2>Suggested response</h2></div></div>
        {busy ? <div className="output-placeholder"><Sparkles className="pulse" size={30} /><p>Retrieving sources and drafting a response…</p></div> :
          result ? <>
            <div className="response-text">{result.suggested_response}</div>
            <div className="form-actions"><button className="button secondary" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy response'}</button><button className="button secondary" onClick={generate}>Regenerate</button></div>
            <div className="sources"><h3>Knowledge-base sources</h3>{result.sources?.length ? result.sources.map(source => <div className="source" key={source}><FileText size={16} />{source}</div>) : <p>No sources returned.</p>}</div>
          </> : <div className="output-placeholder"><Sparkles size={30} /><p>Your suggested response and retrieved sources will appear here.</p></div>}
      </section>
    </div>
  </>;
}
