import express from 'express';
import http from 'http';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import { loadDb } from './db.js';
import { initRealtime } from './realtime.js';
import staffRoutes from './routes/staff.js';
import publicRoutes from './routes/public.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;

loadDb();

const app = express();
app.use(cors());
app.use(express.json({ limit: '6mb' }));

app.get('/api/health', (_req, res) =>
  res.json({ ok: true, runtime: process.env.VERCEL ? 'vercel' : 'node', time: new Date().toISOString() }),
);
app.use('/api/public', publicRoutes);
app.use('/api', staffRoutes);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// Standalone Node server mode (npm run dev / npm start) — on Vercel Services, `client` serves static SPA & `server` exports `app`
if (!process.env.VERCEL) {
  const dist = path.join(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(dist)) {
    app.use('/assets', express.static(path.join(dist, 'assets'), { maxAge: '1y', immutable: true }));
    app.use('/assets', (_req, res) => res.status(404).end());
    app.use(express.static(dist, { index: false }));
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(path.join(dist, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: '*' } });
  initRealtime(io);

  server.listen(PORT, '0.0.0.0', () => {
    const lanIps = Object.values(os.networkInterfaces())
      .flat()
      .filter((i) => i && i.family === 'IPv4' && !i.internal)
      .map((i) => i.address);
    console.log(`\nYDC running locally:  http://localhost:${PORT}`);
    lanIps.forEach((ip) => console.log(`Mobile / LAN network URL: http://${ip}:${PORT}`));
    console.log('');
  });
}

export default app;
