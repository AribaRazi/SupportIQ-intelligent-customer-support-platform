import React, { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowRight, CheckCheck, CircleAlert, Layers3, Ticket, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DataState, TicketTable } from './components';
import { useTickets } from './data';

const colors = ['#245e49', '#bf784e', '#a49c61', '#668273', '#dfac80', '#82964f', '#98745d'];
const normalized = value => (value || '').trim().toLowerCase();

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

function OrbitArt() {
  return <svg className="orbit-art" viewBox="0 0 360 210" aria-hidden="true">
    <defs>
      <radialGradient id="sphere" cx="30%" cy="22%" r="85%">
        <stop offset="0" stopColor="#b3d9a4" stopOpacity=".9" /><stop offset=".35" stopColor="#579b73" stopOpacity=".65" /><stop offset=".75" stopColor="#226246" stopOpacity=".7" /><stop offset="1" stopColor="#102f25" />
      </radialGradient>
      <linearGradient id="ring" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#c9e2a5" /><stop offset=".52" stopColor="#79ae81" /><stop offset="1" stopColor="#e8a36c" /></linearGradient>
      <filter id="glow"><feGaussianBlur stdDeviation="9" /></filter>
    </defs>
    <ellipse cx="188" cy="178" rx="82" ry="12" fill="#8ec991" opacity=".3" filter="url(#glow)" />
    <circle cx="185" cy="100" r="61" fill="url(#sphere)" stroke="#a2d09e" strokeOpacity=".65" />
    <g fill="none" stroke="#c5e3b8" strokeOpacity=".27">
      <ellipse cx="185" cy="100" rx="22" ry="61" /><ellipse cx="185" cy="100" rx="43" ry="61" />
      <ellipse cx="185" cy="100" rx="61" ry="22" /><ellipse cx="185" cy="100" rx="61" ry="43" />
      <path d="M124 100h122M185 39v122" />
    </g>
    <g fill="none" stroke="url(#ring)">
      <ellipse cx="185" cy="100" rx="111" ry="34" transform="rotate(-22 185 100)" strokeWidth="1.7" />
      <ellipse cx="185" cy="100" rx="100" ry="40" transform="rotate(39 185 100)" strokeOpacity=".65" />
      <ellipse cx="185" cy="100" rx="125" ry="55" transform="rotate(-22 185 100)" strokeOpacity=".35" strokeDasharray="3 6" />
    </g>
    <g fill="#f2b77c"><circle cx="86" cy="125" r="4.5" /><circle cx="264" cy="143" r="3.5" /></g>
    <g fill="#cbe9b6"><circle cx="274" cy="59" r="5" /><circle cx="115" cy="55" r="3" /></g>
    <g stroke="#c6e1ad" opacity=".65"><path d="M304 91v12m-6-6h12M75 77v8m-4-4h8" /></g>
  </svg>;
}

function distribution(tickets, field) {
  const counts = new Map();
  tickets.forEach(t => { const key = t[field] || 'Unclassified'; counts.set(key, (counts.get(key) || 0) + 1); });
  return [...counts].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

function trend(tickets, days) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const buckets = Array.from({ length: days }, (_, i) => {
    const date = new Date(today); date.setDate(date.getDate() - days + 1 + i);
    return { date, label: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), count: 0 };
  });
  const byDay = new Map(buckets.map(b => [b.date.getTime(), b]));
  tickets.forEach(t => {
    if (!t.created_at) return;
    const date = new Date(t.created_at); date.setHours(0, 0, 0, 0);
    const bucket = byDay.get(date.getTime()); if (bucket) bucket.count++;
  });
  return buckets;
}

const tooltipStyle = { borderRadius: 12, border: '1px solid #d7dfcf', background: '#faf8ef', color: '#193a2d' };

function DistributionCard({ title, subtitle, data, reduced }) {
  return <section className="panel distribution-card">
    <div className="panel-heading"><div><h2>{title}</h2><p>{subtitle}</p></div></div>
    {data.length ? <div className="distribution-body">
      <div className="donut"><ResponsiveContainer width="100%" height="100%">
        <PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="88%" paddingAngle={data.length > 1 ? 3 : 0} stroke="none" isAnimationActive={!reduced}>
          {data.map((entry, i) => <Cell key={entry.name} fill={colors[i % colors.length]} />)}
        </Pie><Tooltip contentStyle={tooltipStyle} /></PieChart>
      </ResponsiveContainer></div>
      <div className="legend">{data.map((entry, i) => <div className="legend-row" key={entry.name}>
        <span className="legend-dot" style={{ background: colors[i % colors.length] }} /><span>{entry.name}</span><strong>{entry.value}</strong>
      </div>)}</div>
    </div> : <div className="distribution-empty"><div className="empty-ring" /><span>No distribution data yet</span></div>}
  </section>;
}

export default function Overview() {
  const { tickets, state, error, refresh } = useTickets();
  const reduced = useReducedMotion();
  const [days, setDays] = useState(7);
  const categories = useMemo(() => distribution(tickets, 'category'), [tickets]);
  const urgencies = useMemo(() => distribution(tickets, 'urgency'), [tickets]);
  const series = useMemo(() => trend(tickets, days), [tickets, days]);
  const metrics = [
    { title: 'Total tickets', value: tickets.length, icon: Ticket, tone: 'green', note: 'Across all statuses' },
    { title: 'Open tickets', value: tickets.filter(t => normalized(t.status) === 'open').length, icon: Layers3, tone: 'amber', note: 'Awaiting resolution' },
    { title: 'Resolved', value: tickets.filter(t => normalized(t.status) === 'resolved').length, icon: CheckCheck, tone: 'green', note: 'Successfully resolved' },
    { title: 'High priority', value: tickets.filter(t => normalized(t.urgency) === 'high').length, icon: CircleAlert, tone: 'copper', note: 'High urgency tickets' },
  ];
  return <>
    <section className="hero">
      <div className="hero-content"><div className="eyebrow light"><span className="sparkle-dot" /> SUPPORT INTELLIGENCE</div>
        <h1>Support overview</h1><p>Monitor your support activity, spot priorities, and keep every conversation moving.</p>
        <Link className="hero-link" to="/tickets">Explore tickets <ArrowRight size={16} /></Link>
      </div><OrbitArt />
    </section>
    <div className="section-heading"><div><div className="eyebrow">WORKSPACE SNAPSHOT</div><h2>Key metrics</h2></div><Activity className="section-icon" size={22} /></div>
    {state === 'error' && <DataState state={state} error={error} retry={refresh} />}
      <div className="metrics-grid">{metrics.map(({ title, value, icon: Icon, tone, note }) => <div className="metric panel" key={title}>
        <div className={`metric-icon ${tone}`}><Icon size={21} /></div>
        <div className="metric-title">{title}</div><div className="metric-value">{state === 'ready' ? value : '—'}</div><div className="metric-note">{note}</div>
      </div>)}</div>
      <div className="charts-grid">
        <section className="panel trend-card">
          <div className="panel-heading"><div><div className="eyebrow"><TrendingUp size={13} /> ACTIVITY</div><h2>Ticket trends</h2><p>New tickets by creation date</p></div>
            <select aria-label="Trend date range" value={days} onChange={e => setDays(Number(e.target.value))}><option value={7}>Last 7 days</option><option value={14}>Last 14 days</option><option value={30}>Last 30 days</option></select>
          </div>
          {state !== 'ready' ? <div className="chart-placeholder">{state === 'loading' ? 'Loading ticket activity…' : 'Connect to view ticket activity'}</div> :
          <div className="trend-chart"><ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 12, right: 10, left: -22, bottom: 0 }}>
              <defs><linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#478a61" stopOpacity=".42" /><stop offset="100%" stopColor="#478a61" stopOpacity=".02" /></linearGradient></defs>
              <CartesianGrid stroke="#d7ddce" strokeDasharray="3 5" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: '#667469', fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={20} />
              <YAxis allowDecimals={false} tick={{ fill: '#667469', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="count" name="Tickets" stroke="#28664b" strokeWidth={2.5} fill="url(#trendFill)" isAnimationActive={!reduced} />
            </AreaChart>
          </ResponsiveContainer></div>}
        </section>
        <DistributionCard title="Categories" subtitle="Ticket issue breakdown" data={state === 'ready' ? categories : []} reduced={reduced} />
        <DistributionCard title="Urgency" subtitle="Priority distribution" data={state === 'ready' ? urgencies : []} reduced={reduced} />
      </div>
      <section className="panel recent"><div className="panel-heading"><div><div className="eyebrow">TICKET ACTIVITY</div><h2>Recent tickets</h2><p>Latest conversations in your workspace</p></div><Link className="text-link" to="/tickets">View all <ArrowRight size={16} /></Link></div>
        {state === 'ready' ? <TicketTable tickets={[...tickets].sort((a, b) => (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0)).slice(0, 5)} /> : <div className="state-box">{state === 'loading' ? 'Loading recent tickets…' : 'Recent tickets will appear when the API is connected.'}</div>}
      </section>
  </>;
}
