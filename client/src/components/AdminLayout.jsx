import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, Armchair, ReceiptText, Calculator, ChefHat, UtensilsCrossed, Boxes, HeartHandshake,
  Bike, Users, Settings, LogOut, Menu as MenuIcon, X, BellRing, Wallet, Banknote, Tag,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useLive } from '../lib/live';
import { ROLE_META } from '../lib/utils';
import { BrandMark, RoleIcon } from './Icons';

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
      <div className="flex items-center gap-3 px-3 py-2 mb-6">
        <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-lav-400 via-lav-500 to-bubble-400 text-white grid place-items-center shadow-soft">
          <BrandMark size={22} />
        </div>
        <div>
          <p className="font-display text-xl font-extrabold leading-none">{live.settings?.restaurantName || 'VibeDine'}</p>
          <p className="text-[11px] font-bold text-ink-mute mt-1">Restaurant OS</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
        {items.map(({ to, end, label, icon: Icon, badge }) => (
          <NavLink
            key={to} to={to} end={end} onClick={() => setOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-bold transition ${isActive ? 'bg-ink text-white shadow-[0_3px_0_0_#a083ff]' : 'text-ink-soft hover:bg-white'}`}
          >
            <Icon size={18} />
            <span className="flex-1">{label}</span>
            {badge && badges[badge] > 0 && <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-bubble-400 text-white text-[11px] grid place-items-center animate-pulsering">{badges[badge]}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="card p-3 mt-4 flex items-center gap-3">
        <div className="h-10 w-10 rounded-2xl bg-lav-100 text-lav-600 grid place-items-center">
          <RoleIcon role={user.role} size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold truncate">{user.name}</p>
          <span className={`chip !py-0.5 ${ROLE_META[user.role]?.cls}`}>{ROLE_META[user.role]?.label}</span>
        </div>
        <button className="btn-ghost btn-sm !p-2" title="Log out" onClick={() => { logout(); nav('/login'); }}><LogOut size={16} /></button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      <aside className="hidden lg:block w-64 shrink-0 p-4 h-screen sticky top-0">{sidebar}</aside>
      {open && (
        <div className="lg:hidden fixed inset-0 z-[900] bg-ink/20 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <aside className="w-72 h-full bg-[#faf8ff] p-4 animate-pop" onClick={(e) => e.stopPropagation()}>{sidebar}</aside>
        </div>
      )}
      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-[500] backdrop-blur-xl bg-[#faf8ff]/75 border-b border-white px-4 md:px-8 py-3 flex items-center gap-3">
          <button className="lg:hidden btn-ghost btn-sm !p-2" onClick={() => setOpen(true)}>{open ? <X size={18} /> : <MenuIcon size={18} />}</button>
          <div className="flex-1 text-sm font-bold text-ink-soft truncate">
            Welcome, {user.name.split(' ')[0]} <span className="hidden sm:inline text-ink-mute font-medium">· {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
          </div>
          {openReq > 0 && can('requests:view') && (
            <button onClick={() => nav('/admin/requests')} className="chip bg-bubble-100 text-bubble-500 animate-pulsering">
              <BellRing size={12} /> {openReq} call{openReq > 1 ? 's' : ''}
            </button>
          )}
          <span className={`chip ${live.connected ? 'bg-mint-100 text-emerald-700' : 'bg-red-50 text-red-500'}`}>
            <span className={`h-2 w-2 rounded-full ${live.connected ? 'bg-mint-400' : 'bg-red-400'}`} /> {live.connected ? 'Live' : 'Offline'}
          </span>
        </header>
        <div className="p-4 md:p-8 max-w-[1600px] mx-auto"><Outlet /></div>
      </main>
    </div>
  );
}
