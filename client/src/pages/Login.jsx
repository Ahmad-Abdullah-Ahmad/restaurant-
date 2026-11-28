import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Shield, Briefcase, ConciergeBell, ChefHat, Bike, Lock, ArrowRight,
  ReceiptText, QrCode, Boxes, HeartHandshake, Gamepad2, Music, UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { homeFor } from '../lib/utils';
import { BrandMark } from '../components/Icons';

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
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-lav-400 via-lav-500 to-bubble-400 text-white grid place-items-center shadow-soft">
            <BrandMark size={24} />
          </div>
          <span className="font-display text-2xl font-extrabold">VibeDine</span>
        </div>
        <div>
          <h1 className="text-6xl font-extrabold leading-[1.05]">
            Run your<br />restaurant <span className="bg-gradient-to-r from-lav-500 via-bubble-400 to-peach-400 bg-clip-text text-transparent">with clarity</span>
          </h1>
          <p className="mt-5 text-lg text-ink-soft max-w-md font-medium">
            ERP, CRM, POS, kitchen display, QR tables, games & real-time delivery tracking — unified in one modern operating system.
          </p>
          <div className="flex flex-wrap gap-2 mt-8">
            {FEATURES.map(({ label, icon: Icon }) => (
              <span key={label} className="chip bg-white/85 border border-white text-ink-soft !text-xs !px-3 !py-1.5 shadow-sm">
                <Icon size={13} className="text-lav-500" /> {label}
              </span>
            ))}
          </div>
        </div>
        <p className="text-sm text-ink-mute font-medium">© {new Date().getFullYear()} VibeDine · Restaurant Operating System</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="card w-full max-w-md p-8">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-lav-100 text-lav-600 grid place-items-center">
              <Lock size={20} />
            </div>
            <div>
              <h2 className="text-3xl font-extrabold leading-none">Staff login</h2>
              <p className="text-ink-soft mt-1 text-sm font-medium">Role-based workspace access.</p>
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
            <div className="grid grid-cols-5 gap-2">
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
  );
}
