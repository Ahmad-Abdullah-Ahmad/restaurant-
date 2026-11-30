import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, Armchair, ReceiptText, Calculator, ChefHat, UtensilsCrossed, Boxes, HeartHandshake,
  Bike, Users, Settings, LogOut, Menu as MenuIcon, X, BellRing, Wallet, Banknote, Tag,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useLive } from '../lib/live';
import { ROLE_META } from '../lib/utils';
import { BrandMark, RoleIcon, YdcWordmark } from './Icons';

const NAV = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard, perm: 'dashboard:view', roles: ['admin', 'manager'] },
  { to: '/admin/tables', label: 'Tables & QR', icon: Armchair, perm: 'tables:view' },
  { to: '/admin/requests', label: 'Service Calls', icon: BellRing, perm: 'requests:view', badge: 'requests' },
  { to: '/admin/orders', label: 'Orders', icon: ReceiptText, perm: 'orders:create' },
  { to: '/admin/pos', label: 'POS', icon: Calculator, perm: 'orders:create' },
  { to: '/kitchen', label: 'Kitchen Screen', icon: ChefHat, perm: 'kitchen:operate', badge: 'kitchen' },
  { to: '/admin/delivery', label: 'Delivery', icon: Bike, perm: 'delivery:view' },
  { to: '/admin/menu', label: 'Menu', icon: UtensilsCrossed, perm: 'menu:manage' },
  { to: '/admin/deals', label: 'Deals', icon: Tag, perm: 'menu:manage' },
  { to: '/admin/erp', label: 'Inventory & ERP', icon: Boxes, perm: 'inventory:manage' },
  { to: '/admin/finance', label: 'Finance', icon: Wallet, perm: 'finance:view' },
  { to: '/admin/payroll', label: 'Payroll', icon: Banknote, perm: 'finance:view' },
  { to: '/admin/crm', label: 'CRM & Reviews', icon: HeartHandshake, perm: 'crm:view' },
  { to: '/admin/staff', label: 'Staff & Riders', icon: Users, perm: 'staff:view' },
  { to: '/admin/settings', label: 'Settings', icon: Settings, perm: 'settings:manage' },
];

export default function AdminLayout() {
  const { user, logout, can } = useAuth();
  const live = useLive();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const openReq = (live.requests || []).filter((r) => r.status === 'open').length;
  const kitchenNew = (live.orders || []).filter((o) => o.status === 'pending').length;
  const badges = { requests: openReq, kitchen: kitchenNew };

  const items = NAV.filter((n) => can(n.perm) && (!n.roles || n.roles.includes(user.role)));

  const sidebar = (
    <div className="flex flex-col h-full">
      <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
        {items.map(({ to, end, label, icon: Icon, badge }) => (
          <NavLink
            key={to} to={to} end={end} onClick={() => setOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${isActive ? 'bg-[#002909] text-[#EDE6D3] shadow-[0_3px_0_0_#001604]' : 'text-[#002909] hover:bg-[#EDE6D3]/75'}`}
          >
            <Icon size={18} />
            <span className="flex-1">{label}</span>
            {badge && badges[badge] > 0 && <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#C47B4A] text-white text-[11px] grid place-items-center animate-pulsering">{badges[badge]}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="card p-3 mt-4 flex items-center gap-3">
        <div className="h-10 w-10 rounded-2xl bg-lav-100 text-[#002909] grid place-items-center">
          <RoleIcon role={user.role} size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold truncate text-[#002909]">{user.name}</p>
          <span className={`chip !py-0.5 ${ROLE_META[user.role]?.cls}`}>{ROLE_META[user.role]?.label}</span>
        </div>
        <button className="btn-ghost btn-sm !p-2" title="Log out" onClick={() => { logout(); nav('/login'); }}><LogOut size={16} /></button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col">
      <header className="tribal-header px-3 sm:px-6 py-2.5 sm:py-3 flex items-center gap-2.5 sm:gap-3.5">
        <button className="lg:hidden btn-sm rounded-lg p-2 bg-[#EDE6D3]/15 text-[#EDE6D3] border border-[#EDE6D3]/25 hover:bg-[#EDE6D3]/25 shrink-0" onClick={() => setOpen(true)} aria-label="Menu">{open ? <X size={18} /> : <MenuIcon size={18} />}</button>
        <YdcWordmark height={32} />
        <div className="hidden sm:block flex-1 text-sm font-semibold text-[#EDE6D3] truncate pl-3 border-l border-[#EDE6D3]/20">
          Welcome, {user.name.split(' ')[0]} <span className="hidden md:inline text-[#EDE6D3]/70 font-normal">· {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
        </div>
        <div className="flex-1 sm:hidden" />
        {openReq > 0 && can('requests:view') && (
          <button onClick={() => nav('/admin/requests')} className="chip bg-[#C47B4A] text-white animate-pulsering shrink-0">
            <BellRing size={12} /> {openReq} <span className="hidden xs:inline">call{openReq > 1 ? 's' : ''}</span>
          </button>
        )}
        <span className={`chip shrink-0 ${live.connected ? 'bg-[#EDE6D3]/15 text-[#EDE6D3] border border-[#EDE6D3]/25' : 'bg-red-900/60 text-red-100'}`}>
          <span className={`h-2 w-2 rounded-full ${live.connected ? 'bg-emerald-400' : 'bg-red-400'}`} /> {live.connected ? 'Live' : 'Offline'}
        </span>
      </header>

      <div className="flex flex-1 min-w-0">
        <aside className="hidden lg:block w-60 shrink-0 p-3.5 h-[calc(100vh-58px)] sticky top-[58px] border-r border-[#002909]/10 bg-[#EDE6D3]/45">{sidebar}</aside>
        {open && (
          <div className="lg:hidden fixed inset-0 z-[900] bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)}>
            <aside className="w-[82vw] max-w-xs h-full bg-[#F7F3EA] p-4 animate-pop overflow-y-auto" onClick={(e) => e.stopPropagation()}>{sidebar}</aside>
          </div>
        )}
        <main className="flex-1 min-w-0 overflow-x-hidden">
          <div className="p-3 sm:p-4 md:p-6 max-w-full mx-auto"><Outlet /></div>
        </main>
      </div>
    </div>
  );
}
