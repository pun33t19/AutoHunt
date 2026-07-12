import express from 'express';
import { getPreferences, updatePreferences, getWatchlist, addToWatchlist, removeFromWatchlist } from '../services/db.js';

const router = express.Router();

// GET /api/preferences
router.get('/', (req, res) => {
  res.json(getPreferences());
});

// PATCH /api/preferences
router.patch('/', express.json(), (req, res) => {
  const allowed = [
    'job_title', 'keywords', 'remote_only', 'salary_min', 'salary_max',
    'salary_currency', 'location', 'experience_level', 'min_match_score',
  ];
  const data = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) data[key] = req.body[key];
  }
  res.json(updatePreferences(data));
});

// GET /api/preferences/watchlist
router.get('/watchlist', (req, res) => {
  res.json(getWatchlist());
});

// POST /api/preferences/watchlist
router.post('/watchlist', express.json(), (req, res) => {
  const { company_name } = req.body;
  if (!company_name) return res.status(400).json({ error: 'company_name required' });
  res.json(addToWatchlist(company_name));
});

// DELETE /api/preferences/watchlist/:id
router.delete('/watchlist/:id', (req, res) => {
  res.json(removeFromWatchlist(req.params.id));
});

export default router;
