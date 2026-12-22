import React, { useState } from 'react';
import { Download, FileUp } from 'lucide-react';
import { api } from './api';
import { Modal } from './components';

const maxBytes = 2 * 1024 * 1024;

export default function BulkUpload({ onClose, onImported }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(null);

  function selectFile(e) {
    const selected = e.target.files?.[0] || null;
    setFile(null); setError(''); setSummary(null);
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith('.csv') || selected.size === 0 || selected.size > maxBytes) {
      setError('Choose a non-empty CSV file of 2 MB or less.');
      e.target.value = '';
      return;
    }
    setFile(selected);
  }

  async function submit(e) {
    e.preventDefault();
    if (!file || busy || summary) return;
    setBusy(true); setError('');
    try {
      const result = await api.bulkUpload(file);
      setSummary(result);
      if (result.successful > 0) onImported();
    } catch (err) {
      setError(err.message + ' If the connection was interrupted, check the ticket list before retrying.');
    } finally { setBusy(false); }
  }

  return <Modal title="Bulk Upload" onClose={() => { if (!busy) onClose(); }}>
    {summary ? <div className="form-stack">
      <div className="import-summary" role="status"><strong>Import complete</strong>
        <span>{summary.successful} successful · {summary.failed} failed</span></div>
      {summary.failures?.length > 0 && <div className="import-failures"><h3>Failed records</h3>
        <ul>{summary.failures.map(item => <li key={item.row}>Line {item.row}: {item.reason}</li>)}</ul></div>}
      <div className="form-actions"><button className="button primary" onClick={onClose}>Done</button></div>
    </div> : <form className="form-stack" onSubmit={submit}>
      <p>Upload a UTF-8 CSV with customer_name and instruction columns. Up to 1,000 records and 2 MB per file.</p>
      <a className="text-link align-start" href="/sample-ticket-template.csv" download><Download size={16} /> Download sample CSV</a>
      <label>CSV file<input type="file" accept=".csv,text/csv" disabled={busy} onChange={selectFile} /></label>
      <small className="muted">Replace the sample rows with your own complaints before uploading.</small>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button type="button" className="button secondary" disabled={busy} onClick={onClose}>Cancel</button>
        <button className="button primary" disabled={!file || busy}><FileUp size={16} />{busy ? 'Importing…' : 'Import tickets'}</button></div>
    </form>}
  </Modal>;
}
