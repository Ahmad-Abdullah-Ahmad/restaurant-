import { useState, useRef } from 'react';
import {
  RefreshCw, Heart, Sparkles, Gamepad2, Sandwich, Pizza, CupSoda, Cookie,
  CakeSlice, Flame, Trophy, Zap, Grid3x3, MessageCircleHeart, X, Circle,
} from 'lucide-react';

const DECK_ICONS = [
  { key: 'burger', icon: Sandwich, color: 'text-peach-500' },
  { key: 'pizza', icon: Pizza, color: 'text-amber-600' },
  { key: 'drink', icon: CupSoda, color: 'text-lav-600' },
  { key: 'cookie', icon: Cookie, color: 'text-orange-600' },
  { key: 'cake', icon: CakeSlice, color: 'text-bubble-500' },
  { key: 'grill', icon: Flame, color: 'text-emerald-600' },
];

function MemoryGame() {
  const makeDeck = () => [...DECK_ICONS, ...DECK_ICONS].sort(() => Math.random() - 0.5).map((item, i) => ({ id: i, ...item, flipped: false, matched: false }));
  const [cards, setCards] = useState(makeDeck);
  const [picked, setPicked] = useState([]);
  const [moves, setMoves] = useState(0);
  const lock = useRef(false);

  const flip = (idx) => {
    if (lock.current || cards[idx].flipped || cards[idx].matched) return;
    const next = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const sel = [...picked, idx];
    setCards(next);
    setPicked(sel);
    if (sel.length === 2) {
      setMoves((m) => m + 1);
      lock.current = true;
      const [a, b] = sel;
      if (next[a].key === next[b].key) {
        setTimeout(() => {
          setCards((prev) => prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c)));
          setPicked([]);
          lock.current = false;
        }, 300);
      } else {
        setTimeout(() => {
          setCards((prev) => prev.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c)));
          setPicked([]);
          lock.current = false;
        }, 650);
      }
    }
  };

  const won = cards.every((c) => c.matched);
  const reset = () => { setCards(makeDeck()); setPicked([]); setMoves(0); lock.current = false; };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="chip bg-lav-100 text-lav-600">Moves: {moves}</span>
        {won && <span className="chip bg-mint-200 text-emerald-800"><Trophy size={12} /> Cleared in {moves} moves</span>}
        <button className="btn-ghost btn-sm" onClick={reset}><RefreshCw size={13} /> Reset</button>
      </div>
      <div className="grid grid-cols-4 gap-2.5">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <button
              key={c.id}
              onClick={() => flip(i)}
              className={`aspect-square rounded-2xl grid place-items-center transition-all duration-200 ${
                c.flipped || c.matched
                  ? 'bg-white border-2 border-lav-200 scale-100 shadow-soft'
                  : 'bg-gradient-to-br from-lav-200 to-bubble-200 hover:scale-[1.03] text-lav-600'
              }`}
            >
              {c.flipped || c.matched ? <Icon size={28} className={c.color} /> : <Sparkles size={20} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const checkWin = (b) => { for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]; return b.every(Boolean) ? 'draw' : null; };

function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [turn, setTurn] = useState('X');
  const [vsAi, setVsAi] = useState(true);
  const winner = checkWin(board);

  const play = (i) => {
    if (board[i] || winner) return;
    const next = board.slice();
    next[i] = turn;
    setBoard(next);
    const w = checkWin(next);
    if (w) return;
    if (vsAi) {
      const empty = next.map((v, idx) => (v ? null : idx)).filter((v) => v !== null);
      if (empty.length) {
        const pick = empty[Math.floor(Math.random() * empty.length)];
        setTimeout(() => {
          setBoard((prev) => {
            if (checkWin(prev) || prev[pick]) return prev;
            const b2 = prev.slice();
            b2[pick] = 'O';
            return b2;
          });
        }, 260);
      }
    } else {
      setTurn(turn === 'X' ? 'O' : 'X');
    }
  };

  const reset = () => { setBoard(Array(9).fill(null)); setTurn('X'); };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button className={`btn-sm btn ${vsAi ? 'bg-ink text-white' : 'btn-ghost'}`} onClick={() => { setVsAi(true); reset(); }}>vs Bot</button>
          <button className={`btn-sm btn ${!vsAi ? 'bg-ink text-white' : 'btn-ghost'}`} onClick={() => { setVsAi(false); reset(); }}>2 Players</button>
        </div>
        <button className="btn-ghost btn-sm" onClick={reset}><RefreshCw size={13} /> Reset</button>
      </div>
      <div className="text-center font-extrabold text-sm">
        {winner === 'draw' ? 'Draw game' : winner ? `Player ${winner} wins` : `Turn: Player ${turn}`}
      </div>
      <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto">
        {board.map((v, i) => (
          <button key={i} onClick={() => play(i)} className="aspect-square rounded-2xl bg-white border-2 border-lav-100 grid place-items-center shadow-sm active:scale-95 transition">
            {v === 'X' && <X size={34} className="text-lav-600" strokeWidth={2.8} />}
            {v === 'O' && <Circle size={30} className="text-peach-500" strokeWidth={2.8} />}
          </button>
        ))}
      </div>
    </div>
  );
}

function ReactionRush() {
  const [phase, setPhase] = useState('idle');
  const [ms, setMs] = useState(null);
  const [best, setBest] = useState(null);
  const tRef = useRef(null);
  const startRef = useRef(0);

  const start = () => {
    clearTimeout(tRef.current);
    setPhase('wait');
    tRef.current = setTimeout(() => {
      startRef.current = performance.now();
      setPhase('go');
    }, 1200 + Math.random() * 2200);
  };

  const tap = () => {
    if (phase === 'idle' || phase === 'result' || phase === 'early') return start();
    if (phase === 'wait') {
      clearTimeout(tRef.current);
      setPhase('early');
      return;
    }
    if (phase === 'go') {
      const score = Math.round(performance.now() - startRef.current);
      setMs(score);
      setBest((b) => (b == null || score < b ? score : b));
      setPhase('result');
    }
  };

  const tones = {
    idle: 'bg-lav-100 text-ink',
    wait: 'bg-butter-200 text-amber-900',
    go: 'bg-mint-300 text-emerald-950 scale-[1.01]',
    early: 'bg-peach-200 text-orange-900',
    result: 'bg-sky2-100 text-sky-900',
  };

  return (
    <div className="space-y-3">
      {best != null && <div className="text-right"><span className="chip bg-mint-100 text-emerald-700"><Zap size={12} /> Best: {best} ms</span></div>}
      <button onClick={tap} className={`w-full h-44 rounded-3xl transition-all font-display font-extrabold text-2xl p-6 text-center shadow-soft ${tones[phase]}`}>
        {phase === 'idle' && <>Tap to start<p className="text-xs font-sans font-semibold mt-1 opacity-75">Tap as soon as it turns mint green</p></>}
        {phase === 'wait' && <>Wait for green...</>}
        {phase === 'go' && <>TAP NOW!</>}
        {phase === 'early' && <>Too early<p className="text-xs font-sans font-semibold mt-1">Tap to try again</p></>}
        {phase === 'result' && <>{ms} ms<p className="text-xs font-sans font-semibold mt-1">{ms < 250 ? 'Outstanding reflexes' : ms < 380 ? 'Clean speed' : 'Tap to beat your score'}</p></>}
      </button>
    </div>
  );
}

const COUPLE_PROMPTS = {
  Cute: [
    'What was the very first thing you noticed about me?',
    'Which song instantly reminds you of us?',
    'If we booked a surprise flight tonight, where are we going?',
    'What small thing do I do that secretly makes your day?',
    'Describe our relationship in 3 dishes.',
  ],
  Deep: [
    'What is a core memory of us you never want to forget?',
    'Where do you picture us 3 years from today?',
    'What makes you feel the most appreciated by me?',
    'What is one adventure we must tick off this year?',
  ],
  Foodie: [
    'If we could only eat one cuisine together forever, what is it?',
    'Who steals fries off the other person’s plate first?',
    'Rate our last date-night meal out of 10 and defend it.',
    'Dream midnight snack run — what are we grabbing?',
  ],
  WouldYouRather: [
    'Would you rather: rooftop dinner in Paris OR street food tour in Tokyo?',
    'Would you rather: cook together every Friday OR try a new hidden cafe every weekend?',
    'Would you rather: match outfits for a whole day OR let the other pick your entire order tonight?',
    'Would you rather: cozy movie marathon OR spontaneous late-night drive with playlists?',
  ],
};

const SYNC_QUESTIONS = [
  { q: 'Ideal Friday night?', a: 'Cozy cafe & talks', b: 'Late night drive & music' },
  { q: 'Best comfort food?', a: 'Cheesy Pizza', b: 'Juicy Smash Burger' },
  { q: 'Drink order?', a: 'Iced Latte / Boba', b: 'Mint Margarita' },
  { q: 'Vacation vibe?', a: 'Mountains & chill', b: 'Beach & sunset' },
  { q: 'Who takes longer to get ready?', a: 'Partner 1', b: 'Partner 2' },
];

function CouplesDeck() {
  const [cat, setCat] = useState('Cute');
  const [idx, setIdx] = useState(0);
  const list = COUPLE_PROMPTS[cat];
  const next = () => setIdx((i) => (i + 1) % list.length);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {Object.keys(COUPLE_PROMPTS).map((k) => (
          <button
            key={k}
            onClick={() => { setCat(k); setIdx(0); }}
            className={`chip cursor-pointer ${cat === k ? 'bg-bubble-400 text-white' : 'bg-bubble-50 text-bubble-500'}`}
          >
            {k === 'WouldYouRather' ? 'Would You Rather' : k}
          </button>
        ))}
      </div>
      <div className="rounded-3xl bg-gradient-to-br from-bubble-100 via-white to-peach-100 border-2 border-bubble-200 p-6 min-h-[168px] flex flex-col justify-between shadow-soft">
        <span className="text-xs font-extrabold uppercase tracking-wider text-bubble-500 inline-flex items-center gap-1">
          <Heart size={12} /> Card {idx + 1} / {list.length}
        </span>
        <p className="font-display text-xl font-extrabold text-ink my-3 leading-snug">{list[idx]}</p>
        <div className="flex justify-end">
          <button className="btn-pink btn-sm" onClick={next}>Next card →</button>
        </div>
      </div>
    </div>
  );
}

function CoupleSync() {
  const [step, setStep] = useState(0);
  const [turn, setTurn] = useState(1);
  const [p1, setP1] = useState([]);
  const [p2, setP2] = useState([]);
  const done = step >= SYNC_QUESTIONS.length;

  const choose = (ans) => {
    if (turn === 1) {
      setP1([...p1, ans]);
      setTurn(2);
    } else {
      setP2([...p2, ans]);
      setTurn(1);
      setStep(step + 1);
    }
  };

  const reset = () => { setStep(0); setTurn(1); setP1([]); setP2([]); };

  if (done) {
    const matches = p1.filter((v, i) => v === p2[i]).length;
    const pct = Math.round((matches / SYNC_QUESTIONS.length) * 100);
    return (
      <div className="rounded-3xl bg-gradient-to-br from-bubble-100 to-lav-100 p-6 text-center space-y-2">
        <div className="h-14 w-14 mx-auto rounded-2xl bg-white text-bubble-500 grid place-items-center shadow-sm">
          <Heart size={28} className="fill-bubble-400" />
        </div>
        <p className="font-display text-3xl font-extrabold">{pct}% Match</p>
        <p className="text-sm text-ink-soft font-semibold">
          You matched on {matches} out of {SYNC_QUESTIONS.length} rounds. {pct >= 80 ? 'Perfectly in sync.' : 'Opposites attract.'}
        </p>
        <button className="btn-primary btn-sm mt-2" onClick={reset}>Play again</button>
      </div>
    );
  }

  const q = SYNC_QUESTIONS[step];
  return (
    <div className="rounded-3xl bg-white border-2 border-bubble-200 p-5 space-y-3">
      <div className="flex justify-between items-center">
        <span className="chip bg-bubble-100 text-bubble-500">Round {step + 1}/{SYNC_QUESTIONS.length}</span>
        <span className="chip bg-lav-100 text-lav-600">
          {turn === 1 ? 'Partner 1 — tap secretly' : 'Partner 2 — your turn'}
        </span>
      </div>
      <p className="font-display text-xl font-extrabold">{q.q}</p>
      <div className="grid grid-cols-2 gap-2.5">
        <button onClick={() => choose('a')} className="btn-lav !py-4 !rounded-2xl text-center">{q.a}</button>
        <button onClick={() => choose('b')} className="btn-peach !py-4 !rounded-2xl text-center">{q.b}</button>
      </div>
    </div>
  );
}

export default function Games() {
  const [mode, setMode] = useState('solo');
  const [game, setGame] = useState('memory');
  const [coupleGame, setCoupleGame] = useState('deck');

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setMode('solo')}
          className={`rounded-2xl p-3 font-extrabold text-sm flex items-center justify-center gap-2 transition ${
            mode === 'solo' ? 'bg-lav-600 text-white shadow-[0_3px_0_0_#162347]' : 'bg-white border border-lav-100 text-ink-soft'
          }`}
        >
          <Gamepad2 size={16} /> Waiting Arcade
        </button>
        <button
          onClick={() => setMode('couples')}
          className={`rounded-2xl p-3 font-extrabold text-sm flex items-center justify-center gap-2 transition ${
            mode === 'couples' ? 'bg-gradient-to-r from-bubble-400 to-peach-400 text-white shadow-soft' : 'bg-white border border-bubble-100 text-bubble-500'
          }`}
        >
          <Heart size={16} /> Couples Mode
        </button>
      </div>

      {mode === 'solo' ? (
        <div className="card p-4 space-y-4">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'memory', label: 'Memory Match', icon: Sparkles },
              { id: 'ttt', label: 'Tic-Tac-Toe', icon: Grid3x3 },
              { id: 'react', label: 'Reaction Rush', icon: Zap },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setGame(id)}
                className={`tab !py-1.5 !px-3 inline-flex items-center gap-1.5 ${game === id ? 'tab-active' : 'bg-lav-50'}`}
              >
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>
          {game === 'memory' && <MemoryGame />}
          {game === 'ttt' && <TicTacToe />}
          {game === 'react' && <ReactionRush />}
        </div>
      ) : (
        <div className="card p-4 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex gap-1.5">
              <button onClick={() => setCoupleGame('deck')} className={`tab !py-1.5 !px-3 inline-flex items-center gap-1.5 ${coupleGame === 'deck' ? 'bg-bubble-400 text-white' : 'bg-bubble-50 text-bubble-500'}`}>
                <MessageCircleHeart size={13} /> Prompt Cards
              </button>
              <button onClick={() => setCoupleGame('sync')} className={`tab !py-1.5 !px-3 inline-flex items-center gap-1.5 ${coupleGame === 'sync' ? 'bg-bubble-400 text-white' : 'bg-bubble-50 text-bubble-500'}`}>
                <Heart size={13} /> Match Quiz
              </button>
            </div>
            <span className="text-xs font-bold text-ink-mute flex items-center gap-1"><Sparkles size={12} /> Pass the phone</span>
          </div>
          {coupleGame === 'deck' ? <CouplesDeck /> : <CoupleSync />}
        </div>
      )}
    </div>
  );
}
