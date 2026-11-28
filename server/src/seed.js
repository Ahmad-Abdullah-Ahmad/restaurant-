// Usage: node server/src/seed.js --force   (resets the database to demo data)
import { loadDb } from './db.js';
loadDb({ force: process.argv.includes('--force') });
console.log('Done.');
