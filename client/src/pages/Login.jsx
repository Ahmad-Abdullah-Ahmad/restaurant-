import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Shield, Briefcase, ConciergeBell, ChefHat, Bike, Lock, ArrowRight,
  ReceiptText, QrCode, Boxes, HeartHandshake, Gamepad2, Music, UtensilsCrossed, MapPin, Phone, Clock, Star,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { homeFor } from '../lib/utils';
import { YdcWordmark } from '../components/Icons';

const DEMO = [
  { u: 'admin', p: 'admin123', label: 'Admin', icon: Shield, cls: 'bg-lav-100 text-[#D70F64]' },
  { u: 'manager', p: 'manager123', label: 'Manager', icon: Briefcase, cls: 'bg-mint-100 text-emerald-700' },
  { u: 'waiter', p: 'waiter123', label: 'Waiter', icon: ConciergeBell, cls: 'bg-butter-100 text-amber-800' },
  { u: 'kitchen', p: 'kitchen123', label: 'Kitchen', icon: ChefHat, cls: 'bg-peach-100 text-orange-700' },
  { u: 'rider', p: 'rider123', label: 'Rider', icon: Bike, cls: 'bg-sky2-100 text-[#5C1D78]' },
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
      <header className="tribal-header px-4 md:px-8 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <YdcWordmark height={36} />
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-mute pl-3 border-l border-[#E5E7EB]">Staff Portal</span>
        </div>
        <a href="/order" className="btn-primary btn-sm"><UtensilsCrossed size={14} /> Online Ordering</a>
      </header>

      <div className="flex-1 grid lg:grid-cols-2">
        <div className="hidden lg:flex flex-col items-center justify-between p-10 xl:p-12 relative overflow-hidden text-center bg-[#F7F7F8]/60 border-r border-[#E5E7EB]">
          <div />
          <div className="flex flex-col items-center max-w-xl mx-auto">
            <span className="chip bg-[#FDF2F7] text-[#D70F64] border border-[#F8C6DD] mb-3">
              <Star size={12} className="fill-amber-400 text-amber-400" /> 4.8/5 (500+) · DHA Phase 2, Lahore
            </span>
            <h1 className="font-display text-5xl xl:text-6xl font-extrabold leading-[1.06] tracking-tight text-[#202125]">
              Three Coffee Roasters
            </h1>
            <div className="h-1 w-16 rounded-full bg-[#D70F64] mt-4" />
            <p className="mt-4 text-base text-ink-soft max-w-md font-medium">
              Specialty filter coffee, espresso classics, cheese escape shakes, matcha, sandwiches, pizzas &amp; pastas — manage POS, QR tables, kitchen display &amp; live delivery.
            </p>
            <div className="grid grid-cols-3 gap-3.5 w-full max-w-lg mt-7">
              <div className="bg-white p-1.5 rounded-2xl border border-[#E5E7EB] shadow-soft flex items-center justify-center">
                <img src="/three/store-avatar.png" alt="Three Coffee Roasters" className="w-full h-auto object-contain rounded-xl block" />
              </div>
              <div className="bg-white p-1.5 rounded-2xl border border-[#E5E7EB] shadow-soft flex items-center justify-center">
                <img src="/three/items/vanilla-matcha.jpg" alt="Vanilla Matcha" className="w-full h-auto object-contain rounded-xl block" />
              </div>
              <div className="bg-white p-1.5 rounded-2xl border border-[#E5E7EB] shadow-soft flex items-center justify-center">
                <img src="/three/items/basil-pesto-panini.jpg" alt="Basil Pesto Panini" className="w-full h-auto object-contain rounded-xl block" />
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-2 mt-6">
              {FEATURES.map(({ label, icon: Icon }) => (
                <span key={label} className="chip bg-white border border-[#E5E7EB] text-[#202125] !text-xs !px-3 !py-1.5 shadow-sm">
                  <Icon size={13} className="text-[#D70F64]" /> {label}
                </span>
              ))}
            </div>
          </div>
          <div className="text-xs text-ink-soft space-y-1 text-center">
            <p className="font-semibold text-[#202125] inline-flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-1"><MapPin size={13} className="text-[#D70F64]" /> 77-T Block, Sector T, DHA Phase 2, Lahore</span>
              <span className="inline-flex items-center gap-1"><Phone size={13} className="text-[#D70F64]" /> +92 331 1110618</span>
            </p>
            <p className="text-ink-mute inline-flex items-center gap-1.5 justify-center">
              <Clock size={12} /> Monday – Sunday: 10:00 AM – 3:00 AM
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center p-6">
          <div className="card w-full max-w-md p-8">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-[#E5E7EB]">
              <div className="h-11 w-11 rounded-xl bg-lav-100 text-[#D70F64] grid place-items-center shrink-0">
                <Lock size={20} />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold leading-none">Staff login</h2>
                <p className="text-ink-soft mt-1 text-xs font-medium">Role-based workspace access for Three Coffee Roasters.</p>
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
            <div className="mt-6 pt-6 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2 text-sm">
              <a href="/order" className="btn-ghost btn-sm"><UtensilsCrossed size={14} /> Online order page</a>
              <span className="text-[11px] text-ink-mute font-medium">77-T, DHA Phase 2</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
