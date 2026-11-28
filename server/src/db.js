// Lightweight JSON-file persistence layer (zero external DB needed).
// Swap this module for Postgres/Mongo later without touching routes.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildSeed } from './seed-data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let state = null;
let saveTimer = null;

export function loadDb({ force = false } = {}) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (force || !fs.existsSync(DB_FILE)) {
    state = buildSeed();
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2));
    console.log('🌱  Seeded fresh database ->', DB_FILE);
  } else {
    state = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    // forward-compatible: make sure all collections exist
    const seed = buildSeed();
    for (const key of Object.keys(seed)) if (state[key] === undefined) state[key] = seed[key];
  }
  return state;
}

export function db() {
  if (!state) loadDb();
  return state;
}

/** Debounced atomic write to disk */
export function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const tmp = DB_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
    fs.renameSync(tmp, DB_FILE);
  }, 250);
}

export const uid = (prefix = '') => prefix + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
export const now = () => new Date().toISOString();
