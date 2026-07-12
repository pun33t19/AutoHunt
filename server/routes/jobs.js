import express from 'express';
import { getRunHistory, getJobsForRun, getLatestJobs } from '../services/db.js';
import { runJobHunt } from '../services/scheduler.js';
import { detectATS } from '../scrapers/ats/detector.js';

const router = express.Router();

// GET /api/jobs — latest matched jobs
router.get('/', (req, res) => {
  const jobs = getLatestJobs(100);
  res.json(jobs);
});

// GET /api/jobs/history — run history
router.get('/history', (req, res) => {
  res.json(getRunHistory(30));
});

// GET /api/jobs/run/:id — jobs from a specific run
router.get('/run/:id', (req, res) => {
  res.json(getJobsForRun(req.params.id));
});

// POST /api/jobs/run — trigger a manual job hunt run
router.post('/run', async (req, res) => {
  try {
    const result = await runJobHunt();
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/jobs/detect-ats?company=stripe — detect ATS for a company
router.get('/detect-ats', async (req, res) => {
  const { company } = req.query;
  if (!company) return res.status(400).json({ error: 'company query param required' });
  const result = await detectATS(company);
  res.json(result || { platform: null, message: 'Could not detect ATS for this company' });
});

export default router;
