import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Shield, Briefcase, ConciergeBell, ChefHat, Bike, Lock, ArrowRight,
  ReceiptText, QrCode, Boxes, HeartHandshake, Gamepad2, Music, UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { homeFor } from '../lib/utils';
import { BrandMark, YdcWordmark } from '../components/Icons';

const DEMO = [
  { u: 'admin', p: 'admin123', label: 'Admin', icon: Shield, cls: 'bg-lav-100 text-lav-600' },
  { u: 'manager', p: 'manager123', label: 'Manager', icon: Briefcase, cls: 'bg-mint-100 text-emerald-700' },
  { u: 'waiter', p: 'waiter123', label: 'Waiter', icon: ConciergeBell, cls: 'bg-butter-100 text-amber-800' },
  { u: 'kitchen', p: 'kitchen123', label: 'Kitchen', icon: ChefHat, cls: 'bg-peach-100 text-orange-700' },
  { u: 'rider', p: 'rider123', label: 'Rider', icon: Bike, cls: 'bg-sky2-100 text-sky-700' },
];

const FEATURES = [
  { label: 'POS', icon: ReceiptText },
  { label: 'KDS', icon: ChefHat },
  { label: 'QR Ordering', icon: QrCode },
  { label: 'Live Delivery', icon: Bike },
  { label: 'Inventory', icon: Boxes },
  { label: 'CRM', icon: HeartHandshake },
  { label: 'Games', icon: Gamepad2 },
  { label: 'Spotify', icon: Music },
];

export default function Login() {
  const { login, user } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const submit = async (e, creds = form) => {
    e?.preventDefault();
    setBusy(true);
    try {
      const u = await login(creds.username, creds.password);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}`);
      nav(homeFor(u.role));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col">
      <header className="sticky top-0 z-[500] w-full backdrop-blur-xl bg-white/95 border-b border-[#374a84]/15 px-4 md:px-8 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <YdcWordmark height={34} />
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-mute pl-3 border-l border-[#374a84]/20">Staff Portal</span>
        </div>
        <a href="/order" className="btn-ghost btn-sm"><UtensilsCrossed size={14} /> Online Ordering</a>
      </header>

      <div className="flex-1 grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col items-center justify-between p-10 xl:p-12 relative overflow-hidden text-center">
        <div />
        <div className="flex flex-col items-center max-w-xl mx-auto">
          <h1 className="font-display text-5xl xl:text-6xl leading-[1.04] tracking-[0.04em] text-[#374a84]">
            Coffee Brings People Together
          </h1>
          <div className="h-1 w-16 rounded-full bg-[#374a84] mt-3.5" />
          <p className="mt-4 text-base xl:text-lg text-[#374a84] max-w-md font-normal italic">
            One cup. Endless conversations. Manage YDC barista orders, POS, QR tables, deals, kitchen display, ERP, CRM & real-time delivery.
          </p>
          <div className="grid grid-cols-3 gap-3.5 w-full max-w-lg mt-7">
            <div className="bg-white p-1.5 rounded-2xl border border-[#374a84]/15 shadow-soft">
              <img src="/ydc/items/ig_croissant_latte.jpg" alt="YDC Latte" className="w-full h-auto object-contain rounded-xl block" />
            </div>
            <div className="bg-white p-1.5 rounded-2xl border border-[#374a84]/15 shadow-soft">
              <img src="/ydc/items/ig_cafe_cups.jpg" alt="YDC Cafe" className="w-full h-auto object-contain rounded-xl block" />
            </div>
            <div className="bg-white p-1.5 rounded-2xl border border-[#374a84]/15 shadow-soft">
              <img src="/ydc/items/ig_plot_twist.jpg" alt="YDC Signatures" className="w-full h-auto object-contain rounded-xl block" />
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {FEATURES.map(({ label, icon: Icon }) => (
              <span key={label} className="chip bg-white border border-[#374a84]/15 text-[#374a84] !text-xs !px-3 !py-1.5 shadow-sm">
                <Icon size={13} className="text-[#374a84]" /> {label}
              </span>
            ))}
          </div>
        </div>
        <p className="text-sm text-ink-mute font-medium text-center">© {new Date().getFullYear()} YDC · Your Daily Coffee</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="card w-full max-w-md p-8">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-[#374a84]/15">
            <div className="h-11 w-11 rounded-xl bg-lav-100 text-[#374a84] grid place-items-center shrink-0">
              <Lock size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold leading-none">Staff login</h2>
              <p className="text-ink-soft mt-1 text-xs font-medium">Role-based workspace access.</p>
            </div>
          </div>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <span className="label">Username</span>
              <input className="input" autoFocus value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="e.g. manager" />
            </div>
            <div>
              <span className="label">Password</span>
              <input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>
            <button className="btn-primary w-full !py-3" disabled={busy}>
              {busy ? 'Signing in...' : <>Sign in <ArrowRight size={16} /></>}
            </button>
          </form>
          <div className="mt-8">
            <p className="label">Quick demo login</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {DEMO.map(({ u, p, label, icon: Icon, cls }) => (
                <button key={u} onClick={() => submit(null, { username: u, password: p })} className={`${cls} rounded-2xl py-3 flex flex-col items-center justify-center hover:scale-105 transition`}>
                  <Icon size={20} />
                  <div className="text-[10px] font-bold mt-1.5 text-ink">{label}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-lav-100 flex flex-wrap gap-2 text-sm">
            <a href="/order" className="btn-ghost btn-sm"><UtensilsCrossed size={14} /> Online order page</a>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
