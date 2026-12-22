import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Bot, ChevronLeft, ChevronRight, CircleDot, LayoutDashboard, Menu, Plus, RefreshCw, Sparkles, Ticket, X } from 'lucide-react';
import { TicketProvider, useTickets } from './data';
import { Tickets, TicketDetail } from './Tickets';
import Assistant from './Assistant';
import './styles.css';

const Overview = lazy(() => import('./Overview'));

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/tickets', label: 'Tickets', icon: Ticket },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
];

function Brand() {
  return <div className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M9 12.5 20 7l11 5.5v12L20 32 9 25V12.5Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /><path d="m9 13 11 6 11-6M20 19v13M14 10l11 6v8" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /></svg></div>;
}

function Shell() {
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const sidebar = useRef(null);
  const menu = useRef(null);
  useEffect(() => {
    if (!drawer) return;
    const panel = sidebar.current;
    const focusable = () => [...panel.querySelectorAll('a[href], button:not([disabled])')].filter(el => el.getClientRects().length);
    focusable()[0]?.focus();
    const onKey = e => {
      if (e.key === 'Escape') { setDrawer(false); return; }
      if (e.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) return;
      if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0].focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); menu.current?.focus(); };
  }, [drawer]);
  const { pathname } = useLocation();
  const { state, refresh } = useTickets();
  const page = pathname.startsWith('/tickets/') ? 'Ticket details' : links.find(l => l.to === pathname)?.label || 'Workspace';
  return <div className={`app-shell ${collapsed ? 'collapsed' : ''} ${drawer ? 'drawer-open' : ''}`}>
    {drawer && <button className="drawer-backdrop" aria-label="Close navigation" onClick={() => setDrawer(false)} />}
    <aside className="sidebar" ref={sidebar}>
      <Link to="/" className="brand" onClick={() => setDrawer(false)} aria-label="SupportIQ home"><Brand /><span className="brand-name">Support<span>IQ</span><small>INTELLIGENCE PLATFORM</small></span></Link>
      <button className="mobile-close icon-button" aria-label="Close navigation" onClick={() => setDrawer(false)}><X size={20} /></button>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation">{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} title={collapsed ? label : undefined} onClick={() => setDrawer(false)}><Icon size={20} /><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom">
        <div className="sidebar-feature"><div className="feature-icon"><Sparkles size={19} /></div><strong>AI-powered support</strong><p>Draft answers with your knowledge base.</p><Link to="/assistant" onClick={() => setDrawer(false)}>Open assistant <ChevronRight size={15} /></Link></div>
        <button className="collapse-button" onClick={() => setCollapsed(v => !v)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}<span>Collapse sidebar</span></button>
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumb"><button ref={menu} className="mobile-menu icon-button" aria-label="Open navigation" aria-expanded={drawer} onClick={() => setDrawer(true)}><Menu size={21} /></button><span className="crumb-parent">Workspace</span><ChevronRight size={15} /><strong>{page}</strong></div>
        <div className="top-actions"><span className={`connection ${state}`}><CircleDot size={14} />{state === 'ready' ? 'Live data' : state === 'loading' ? 'Connecting' : 'API offline'}</span>
          <button className="icon-button refresh" aria-label="Refresh ticket data" title="Refresh ticket data" onClick={refresh} disabled={state === 'loading'}><RefreshCw size={17} className={state === 'loading' ? 'spin' : ''} /></button>
          <Link className="button primary top-create" to="/tickets?create=1"><Plus size={17} /> New ticket</Link>
        </div>
      </header>
      <main className="content"><Suspense fallback={<div className="state-box" role="status">Loading dashboard…</div>}><Routes>
        <Route path="/" element={<Overview />} /><Route path="/tickets" element={<Tickets />} /><Route path="/tickets/:id" element={<TicketDetail />} /><Route path="/assistant" element={<Assistant />} />
        <Route path="*" element={<div className="panel detail-main"><h1>Page not found</h1><Link className="text-link" to="/">Return to overview</Link></div>} />
      </Routes></Suspense></main>
    </div>
  </div>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><TicketProvider><Shell /></TicketProvider></BrowserRouter>);
