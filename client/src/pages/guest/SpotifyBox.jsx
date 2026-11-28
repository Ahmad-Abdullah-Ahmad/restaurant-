import { useState } from 'react';
import toast from 'react-hot-toast';
import { Music, ExternalLink, Search } from 'lucide-react';

const PRESETS = [
  { id: 'lofi', label: 'Lo-Fi Dining', embed: 'https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator&theme=0' },
  { id: 'date', label: 'Date Night R&B', embed: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX4SBhb3fqCJd?utm_source=generator&theme=0' },
  { id: 'pop', label: 'Feel-Good Pop', embed: 'https://open.spotify.com/embed/playlist/37i9dQZF1DXdPec7aLTmlC?utm_source=generator&theme=0' },
  { id: 'desi', label: 'Desi Chill', embed: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX0XUfTFmNBRM?utm_source=generator&theme=0' },
  { id: 'indie', label: 'Indie Cafe', embed: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX2Nc3B70tvx0?utm_source=generator&theme=0' },
];

function toEmbedUrl(raw) {
  const m = raw.trim().match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|playlist|album|artist)\/([a-zA-Z0-9]+)/);
  if (m) return `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0`;
  const uri = raw.trim().match(/spotify:(track|playlist|album|artist):([a-zA-Z0-9]+)/);
  if (uri) return `https://open.spotify.com/embed/${uri[1]}/${uri[2]}?utm_source=generator&theme=0`;
  return null;
}

export default function SpotifyBox() {
  const [active, setActive] = useState(PRESETS[0].id);
  const [embedUrl, setEmbedUrl] = useState(PRESETS[0].embed);
  const [input, setInput] = useState('');

  const loadCustom = (e) => {
    e.preventDefault();
    const url = toEmbedUrl(input);
    if (!url) {
      if (input.trim()) {
        window.open(`https://open.spotify.com/search/${encodeURIComponent(input.trim())}`, '_blank', 'noopener');
        toast('Opened Spotify search — copy any song link & paste here');
      }
      return;
    }
    setActive('custom');
    setEmbedUrl(url);
    toast.success('Loaded track on Spotify');
  };

  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-mint-200 text-emerald-800 grid place-items-center">
            <Music size={18} />
          </div>
          <div>
            <h3 className="font-display font-extrabold leading-none">Table Spotify Jukebox</h3>
            <p className="text-[11px] font-bold text-ink-mute mt-0.5">Play your favorite songs while you wait & game</p>
          </div>
        </div>
        <a
          href="https://open.spotify.com"
          target="_blank"
          rel="noreferrer"
          className="chip bg-mint-100 text-emerald-700 hover:bg-mint-200 transition"
        >
          Spotify <ExternalLink size={11} />
        </a>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => { setActive(p.id); setEmbedUrl(p.embed); }}
            className={`tab !py-1.5 !px-3 !text-xs ${active === p.id ? 'tab-active' : 'bg-lav-50'}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <form onSubmit={loadCustom} className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-3 text-ink-mute" />
          <input
            className="input !pl-8 !py-2 !text-xs"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste Spotify song/playlist link or type song name..."
          />
        </div>
        <button className="btn-mint btn-sm shrink-0">Play</button>
      </form>

      <div className="rounded-2xl overflow-hidden bg-white border border-lav-100">
        <iframe
          key={embedUrl}
          title="Spotify Table Player"
          src={embedUrl}
          width="100%"
          height="152"
          frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      </div>
    </div>
  );
}
