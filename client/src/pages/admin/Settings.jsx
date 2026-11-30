import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Settings as SettingsIcon, Star, QrCode, MapPin, ExternalLink } from 'lucide-react';
import { api } from '../../lib/api';
import { useLive } from '../../lib/live';
import { PageHeader, Field } from '../../components/ui';
import MapView from '../../components/MapView';

export default function SettingsPage() {
  const live = useLive();
  const [f, setF] = useState(null);
  const [ips, setIps] = useState([]);
  useEffect(() => { if (live.settings && !f) setF(live.settings); }, [live.settings]);
  useEffect(() => { api.get('/meta/lan').then((d) => setIps(d.ips)).catch(() => {}); }, []);
  if (!f) return null;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async () => {
    try { await api.patch('/settings', f); toast.success('Settings saved'); } catch (e) { toast.error(e.message); }
  };
  const port = window.location.port ? `:${window.location.port}` : '';

  return (
    <div className="max-w-5xl">
      <PageHeader title="Settings" icon={SettingsIcon} sub="Brand, taxes, Google reviews, QR base URL & restaurant location.">
        <button className="btn-primary" onClick={save}>Save changes</button>
      </PageHeader>
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="card p-4 sm:p-6 space-y-3 min-w-0">
          <h3 className="font-extrabold text-lg">Brand</h3>
          <Field label="Restaurant name"><input className="input" value={f.restaurantName} onChange={set('restaurantName')} /></Field>
          <Field label="Tagline"><input className="input" value={f.tagline} onChange={set('tagline')} /></Field>
          <Field label="Address"><input className="input" value={f.address} onChange={set('address')} /></Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Phone"><input className="input" value={f.phone} onChange={set('phone')} /></Field>
            <Field label="Guest Wi-Fi"><input className="input" value={f.wifi} onChange={set('wifi')} /></Field>
          </div>
        </div>
        <div className="card p-4 sm:p-6 space-y-3 min-w-0">
          <h3 className="font-extrabold text-lg">Pricing & Taxes</h3>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Currency"><input className="input" value={f.currency} onChange={set('currency')} /></Field>
            <Field label="Tax %"><input className="input" type="number" value={f.taxRate} onChange={set('taxRate')} /></Field>
            <Field label="Service charge % (dine-in)"><input className="input" type="number" value={f.serviceCharge} onChange={set('serviceCharge')} /></Field>
            <Field label="Delivery fee"><input className="input" type="number" value={f.deliveryFee} onChange={set('deliveryFee')} /></Field>
          </div>
        </div>
        <div className="card p-6 space-y-3">
          <h3 className="font-extrabold text-lg flex items-center gap-2"><Star size={18} className="text-amber-500" /> Google Maps reviews</h3>
          <p className="text-sm text-ink-soft">Guests who rate 4+ stars are sent straight to your Google review box. Lower ratings stay private for you to resolve.</p>
          <Field label="Google Place ID"><input className="input" value={f.googlePlaceId} onChange={set('googlePlaceId')} placeholder="ChIJ..." /></Field>
          <Field label="Or full review URL (overrides Place ID)"><input className="input" value={f.googleReviewUrl} onChange={set('googleReviewUrl')} placeholder="https://g.page/r/.../review" /></Field>
          <a className="inline-flex items-center gap-1 text-xs font-bold text-lav-600 underline" href="https://developers.google.com/maps/documentation/places/web-service/place-id" target="_blank" rel="noreferrer">
            Find your Place ID <ExternalLink size={12} />
          </a>
          {live.settings?.googleReviewUrlResolved && <p className="text-xs break-all text-ink-mute">Current link: {live.settings.googleReviewUrlResolved}</p>}
        </div>
        <div className="card p-6 space-y-3">
          <h3 className="font-extrabold text-lg flex items-center gap-2"><QrCode size={18} className="text-lav-500" /> QR code base URL</h3>
          <p className="text-sm text-ink-soft">QR codes open on guests' phones using your LAN IP or public domain. Leave empty for automatic LAN detection.</p>
          <Field label="Public base URL"><input className="input" value={f.publicBaseUrl} onChange={set('publicBaseUrl')} placeholder="https://order.myrestaurant.com" /></Field>
          <div className="flex flex-wrap gap-2">
            {ips.map((ip) => (
              <button key={ip} className="btn-ghost btn-sm" onClick={() => setF({ ...f, publicBaseUrl: `http://${ip}${port}` })}>Use http://{ip}{port}</button>
            ))}
          </div>
        </div>
        <div className="card p-6 space-y-3 lg:col-span-2">
          <h3 className="font-extrabold text-lg flex items-center gap-2">
            <MapPin size={18} className="text-peach-500" /> Restaurant location <span className="text-sm text-ink-mute font-semibold">(tap map to move — used for delivery map)</span>
          </h3>
          <MapView height={300} center={f.location} fit={false} zoom={15} onPick={(loc) => setF({ ...f, location: loc })}
            markers={[{ id: 'hq', position: f.location, kind: 'restaurant', ring: '#002909', size: 46 }]} />
          <p className="text-xs text-ink-mute">{f.location.lat.toFixed(5)}, {f.location.lng.toFixed(5)}</p>
        </div>
      </div>
    </div>
  );
}
