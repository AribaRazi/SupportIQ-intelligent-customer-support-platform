const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(baseUrl + path, {
      ...options,
      headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    });
  } catch {
    throw new Error('Cannot reach the SupportIQ API. Check that the backend is running and try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = typeof data?.detail === 'string' ? data.detail : null;
    throw new Error(detail || `Request failed (${response.status}). Please try again.`);
  }
  if (data === null) throw new Error('The API returned an unexpected response.');
  return data;
}

const json = (method, body) => ({ method, body: JSON.stringify(body) });
const ticketPath = id => '/api/tickets/' + encodeURIComponent(id);
export const api = {
  list: () => request('/api/tickets/'),
  detail: id => request(ticketPath(id)),
  create: data => request('/api/tickets/create', json('POST', data)),
  bulkUpload: file => request('/api/tickets/bulk', {
    method: 'POST', body: file, headers: { 'Content-Type': 'text/csv' },
  }),
  update: (id, data) => request(ticketPath(id), json('PATCH', data)),
  predict: instruction => request('/api/predict/all', json('POST', { instruction })),
  suggest: instruction => request('/api/ai/suggest-response', json('POST', { instruction })),
};
