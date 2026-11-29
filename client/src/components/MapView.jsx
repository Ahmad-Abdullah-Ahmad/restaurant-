import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, ScaleControl, useMap, useMapEvents } from 'react-leaflet';
import { LocateFixed } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const TILES = {
  osm: {
    label: 'OpenStreetMap',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attr: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
  },
  light: {
    label: 'Light',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attr: '&copy; OpenStreetMap contributors &copy; CARTO',
  },
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attr: 'Tiles &copy; Esri &mdash; Open-source Leaflet',
  },
};

const PIN_SVG = {
  restaurant: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1d1b2e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"/><path d="M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"/><path d="m2.1 21.8 6.4-6.3"/><path d="m19 5-7 7"/></svg>`,
  rider: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1d1b2e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>`,
  home: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1d1b2e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  pin: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1d1b2e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
};

export const markerIcon = (kind = 'pin', bg = '#ffffff', ring = '#274393', size = 40, pulse = false) =>
  L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:999px;background:${bg};border:3px solid ${ring};display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px -4px rgba(29,27,46,.35);${pulse ? 'animation:pulsering 1.4s ease-out infinite;' : ''}">${PIN_SVG[kind] || PIN_SVG.pin}</div>`,
  });

function FitBounds({ points }) {
  const map = useMap();
  const key = points.map((p) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`).join('|');
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) map.setView(points[0], 15, { animate: false });
    else map.fitBounds(points, { padding: [44, 44], maxZoom: 16, animate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}

function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target && typeof target.lat === 'number' && typeof target.lng === 'number') {
      map.setView([target.lat, target.lng], 16, { animate: false });
    }
  }, [target, map]);
  return null;
}

function ClickPicker({ onPick }) {
  useMapEvents({ click: (e) => onPick?.({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

function RoadRoutes({ lines }) {
  const [routes, setRoutes] = useState({});
  const cacheRef = useRef({});
  const validLines = lines.filter((l) => l.from && l.to);
  const sig = validLines
    .map((l) => `${l.id}:${l.from.lat.toFixed(4)},${l.from.lng.toFixed(4)}->${l.to.lat.toFixed(4)},${l.to.lng.toFixed(4)}`)
    .join('|');

  useEffect(() => {
    let cancelled = false;
    validLines.forEach(async (l) => {
      const k = `${l.from.lat.toFixed(4)},${l.from.lng.toFixed(4)}->${l.to.lat.toFixed(4)},${l.to.lng.toFixed(4)}`;
      if (cacheRef.current[k]) {
        if (!cancelled) setRoutes((prev) => ({ ...prev, [l.id]: cacheRef.current[k] }));
        return;
      }
      try {
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${l.from.lng},${l.from.lat};${l.to.lng},${l.to.lat}?overview=full&geometries=geojson`,
        );
        const data = await res.json();
        const coords = data?.routes?.[0]?.geometry?.coordinates?.map(([lng, lat]) => [lat, lng]);
        if (coords?.length && !cancelled) {
          cacheRef.current[k] = coords;
          setRoutes((prev) => ({ ...prev, [l.id]: coords }));
        }
      } catch {
        /* fallback straight line used */
      }
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  return validLines.map((l) => (
    <Polyline
      key={l.id}
      positions={routes[l.id] || [[l.from.lat, l.from.lng], [l.to.lat, l.to.lng]]}
      pathOptions={{ color: l.color || '#274393', weight: 4.5, opacity: 0.9, dashArray: routes[l.id] ? undefined : '8 10' }}
    />
  ));
}

export default function MapView({ center, markers = [], lines = [], height = 420, onPick, fit = true, zoom = 14, defaultStyle = 'osm' }) {
  const [style, setStyle] = useState(defaultStyle);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [flyTarget, setFlyTarget] = useState(null);
  const pts = markers.filter((m) => m.position).map((m) => [m.position.lat, m.position.lng]);
  const tile = TILES[style] || TILES.osm;

  const searchPlace = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query.trim())}`);
      const list = await res.json();
      if (list?.[0]) {
        const loc = { lat: parseFloat(list[0].lat), lng: parseFloat(list[0].lon) };
        setFlyTarget(loc);
        onPick?.(loc);
      }
    } catch {
      /* ignore */
    } finally {
      setSearching(false);
    }
  };

  const locateMe = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setFlyTarget(loc);
      onPick?.(loc);
    });
  };

  return (
    <div style={{ height }} className="relative w-full overflow-hidden rounded-3xl border border-white shadow-soft">
      {(onPick || height >= 260) && (
        <form
          onSubmit={searchPlace}
          className="absolute top-3 left-12 z-[400] flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-2xl shadow-soft border border-lav-100 max-w-[230px] sm:max-w-[270px]"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search OpenStreetMap..."
            className="w-full bg-transparent px-2.5 py-1 text-xs font-semibold outline-none placeholder:text-ink-mute"
          />
          <button type="submit" disabled={searching} className="px-2.5 py-1 rounded-xl bg-ink text-white text-[11px] font-bold hover:bg-ink/90 shrink-0">
            {searching ? '...' : 'Go'}
          </button>
        </form>
      )}

      <div className="absolute top-3 right-3 z-[400] flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-2xl shadow-soft border border-lav-100">
        {Object.entries(TILES).map(([k, v]) => (
          <button
            key={k}
            type="button"
            onClick={() => setStyle(k)}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition ${style === k ? 'bg-ink text-white' : 'text-ink-soft hover:bg-lav-50'}`}
          >
            {v.label}
          </button>
        ))}
        <button
          type="button"
          onClick={locateMe}
          title="Center on my GPS location"
          className="p-1.5 rounded-xl text-ink-soft hover:bg-lav-50"
        >
          <LocateFixed size={14} />
        </button>
      </div>

      <MapContainer center={[center.lat, center.lng]} zoom={zoom} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
        <TileLayer key={style} attribution={tile.attr} url={tile.url} />
        <ScaleControl position="bottomleft" />
        {markers.filter((m) => m.position).map((m) => (
          <Marker key={m.id} position={[m.position.lat, m.position.lng]} icon={markerIcon(m.kind || 'pin', m.bg, m.ring, m.size, m.pulse)}>
            {m.popup && <Popup>{m.popup}</Popup>}
          </Marker>
        ))}
        <RoadRoutes lines={lines} />
        {fit && !flyTarget && <FitBounds points={pts} />}
        <FlyTo target={flyTarget} />
        {onPick && <ClickPicker onPick={onPick} />}
      </MapContainer>
    </div>
  );
}
