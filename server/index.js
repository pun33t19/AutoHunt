import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { ensureDb } from './services/db.js';
import { startScheduler } from './services/scheduler.js';
import resumeRouter from './routes/resume.js';
import preferencesRouter from './routes/preferences.js';
import emailRouter from './routes/email.js';
import jobsRouter from './routes/jobs.js';
import locationsRouter from './routes/locations.js';

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));

app.use('/api/resume', resumeRouter);
app.use('/api/preferences', preferencesRouter);
app.use('/api/email', emailRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/locations', locationsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), node: process.version });
});

(async () => {
  await ensureDb();
  console.log('✅ Database initialized');

  app.listen(PORT, () => {
    console.log(`\n⚡ AutoHunt Server → http://localhost:${PORT}`);
    console.log(`📊 Dashboard → http://localhost:5173\n`);
    startScheduler();
  });
})();
