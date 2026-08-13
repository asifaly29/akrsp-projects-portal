import React, { useState, useMemo } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAppAuth } from '@/lib/AppAuth';
import { notifications } from '@/lib/dataService';
import { logo } from '@/lib/dataService';
import { FilterProvider } from '@/lib/FilterContext';
import {
  LayoutDashboard, Map as MapIcon, FolderKanban, FilePlus2, KanbanSquare,
  Users, Bell, User as UserIcon, LogOut, Menu, X, Radio, Search, Calendar
} from 'lucide-react';

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, roles: ['admin','gm'], end: true },
  { to: '/map', label: 'Map', icon: MapIcon, roles: ['admin','gm'] },
  { to: '/projects', label: 'Projects Directory', icon: FolderKanban, roles: ['admin','gm'] },
  { to: '/cms', label: 'CMS', icon: FilePlus2, roles: ['admin','gm'] },
  { to: '/pipeline', label: 'Pipeline', icon: KanbanSquare, roles: ['admin','gm'] },
  { to: '/calendar', label: 'Calendar', icon: Calendar, roles: ['admin','gm'] },
  { to: '/team', label: 'Team', icon: Users, roles: ['admin'] },
  { to: '/notifications', label: 'Notifications', icon: Bell, roles: ['admin','gm'] },
  { to: '/profile', label: 'Profile', icon: UserIcon, roles: ['admin','gm'] },
];

const ROLE_LABEL = { admin: 'Head Office · Admin', gm: 'Regional Manager' };

function Avatar({ user }) {
  if (user?.avatar) return <img src={user.avatar} alt="" className="w-9 h-9 rounded-full object-cover ring-2 ring-akrsp-gold/40" />;
  const initials = (user?.name || '?').split(' ').map(s=>s[0]).slice(0,2).join('');
  return <div className="w-9 h-9 rounded-full bg-akrsp-gold/90 text-akrsp-deep flex items-center justify-center text-sm font-bold ring-2 ring-white/10">{initials}</div>;
}

export default function Layout() {
  const { user, logout } = useAppAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const unread = useMemo(() => notifications.unreadCount(), [location.pathname]);

  const navItems = NAV.filter(n => !n.roles || n.roles.includes(user.role));
  const current = navItems.find(n => n.end ? location.pathname === n.to : location.pathname.startsWith(n.to) && n.to !== '/');

  const doLogout = () => { logout(); navigate('/login'); };

  const toggleDark = () => {
    setDark(d => { document.documentElement.classList.toggle('dark', !d); return !d; });
  };

  const sidebar = (
    <aside className={`w-64 shrink-0 bg-akrsp-deep text-white flex flex-col h-full ${open ? 'fixed inset-y-0 left-0 z-50 shadow-2xl' : 'hidden'} md:flex`}>
      <div className="px-5 py-5 flex items-center gap-3 border-b border-white/10">
        <img src={logo} alt="AKRSP logo" className="w-10 h-10 rounded-lg object-cover ring-2 ring-white/10" />
        <div>
          <div className="font-semibold text-sm tracking-wide">AKRSP</div>
          <div className="text-[10px] text-white/60">Projects Dashboard</div>
        </div>
        <button className="ml-auto md:hidden" onClick={() => setOpen(false)}><X size={18} /></button>
      </div>
      <nav className="flex-1 overflow-y-auto py-3">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setOpen(false)}
            className={({isActive}) =>
              `flex items-center gap-3 px-5 py-2.5 text-sm transition-colors relative
              ${isActive ? 'bg-white/10 text-akrsp-gold font-medium' : 'text-white/75 hover:bg-white/5 hover:text-white'}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute left-0 top-0 bottom-0 w-1 bg-akrsp-gold rounded-r" />}
                <item.icon size={18} />
                <span>{item.label}</span>
                {item.label === 'Notifications' && unread > 0 && (
                  <span className="ml-auto bg-akrsp-gold text-akrsp-deep text-[10px] font-bold rounded-full px-1.5 py-0.5">{unread}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-1 mb-3">
          <Avatar user={user} />
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{user?.name}</div>
            <div className="text-[10px] text-white/50">{ROLE_LABEL[user?.role]}{user?.role==='gm' ? ` · ${user.region}` : ''}</div>
          </div>
        </div>
        <button onClick={doLogout} className="w-full flex items-center justify-center gap-2 text-sm py-2 rounded-lg bg-white/5 hover:bg-akrsp-gold hover:text-akrsp-deep transition-colors">
          <LogOut size={15} /> Logout
        </button>
      </div>
    </aside>
  );

  return (
    <FilterProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        {sidebar}
        {open && <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={() => setOpen(false)} />}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 shrink-0 bg-white border-b border-border flex items-center gap-4 px-4 md:px-6">
            <button className="md:hidden" onClick={() => setOpen(true)}><Menu size={22} /></button>
            <div className="min-w-0 flex items-center gap-2">
              <img src={logo} alt="AKRSP logo" className="w-8 h-8 rounded-md object-cover ring-1 ring-border" />
              <div>
                <h1 className="text-base md:text-lg font-semibold text-akrsp-deep truncate">{current?.label || 'Dashboard'}</h1>
                <p className="text-[11px] text-muted-foreground hidden sm:block">Aga Khan Rural Support Programme · Gilgit-Baltistan</p>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-2 md:gap-3">
              <span className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                <Radio size={12} className="animate-pulse" /> Live Data
              </span>
              <button onClick={() => navigate('/notifications')} className="relative p-2 rounded-lg hover:bg-muted">
                <Bell size={18} />
                {unread > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-akrsp-gold rounded-full" />}
              </button>
              <button onClick={toggleDark} className="p-2 rounded-lg hover:bg-muted text-xs">
                {dark ? '☀' : '🌙'}
              </button>
              <div className="hidden md:flex items-center gap-2 pl-2 border-l border-border">
                <Avatar user={user} />
                <div className="text-xs">
                  <div className="font-medium text-akrsp-deep">{user?.name}</div>
                  <div className="text-muted-foreground">{ROLE_LABEL[user?.role]}</div>
                </div>
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </FilterProvider>
  );
}