// Lightweight JSON-file persistence layer (zero external DB needed).
// Uses /tmp/ydc-data on Vercel serverless (where /var/task is read-only) and server/data locally.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildSeed } from './seed-data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IS_VERCEL = !!process.env.VERCEL;
const DATA_DIR = IS_VERCEL ? '/tmp/ydc-data' : path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let state = null;
let saveTimer = null;

export function loadDb({ force = false } = {}) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (force || !fs.existsSync(DB_FILE)) {
    state = buildSeed();
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2));
    console.log('Seeded fresh database ->', DB_FILE);
  } else {
    state = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    const seed = buildSeed();
    for (const key of Object.keys(seed)) if (state[key] === undefined) state[key] = seed[key];
  }
  return state;
}

export function db() {
  if (!state) loadDb();
  return state;
}

const flushToDisk = () => {
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, DB_FILE);
};

/** Atomic write to disk (immediate on serverless so Lambda freeze never drops writes; debounced locally) */
export function save() {
  if (IS_VERCEL) {
    flushToDisk();
    return;
  }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushToDisk, 250);
}

export const uid = (prefix = '') => prefix + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
export const now = () => new Date().toISOString();
