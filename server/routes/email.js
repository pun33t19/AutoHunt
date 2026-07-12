import express from 'express';
import { getEmailSettings, updateEmailSettings } from '../services/db.js';
import { sendTestEmail } from '../services/emailer.js';
import { startScheduler, stopScheduler } from '../services/scheduler.js';

const router = express.Router();

// GET /api/email
router.get('/', (req, res) => {
  const settings = getEmailSettings();
  // Never send password in response
  res.json({ ...settings, smtp_pass: settings.smtp_pass ? '••••••••••••••••' : '' });
});

// PATCH /api/email
router.patch('/', express.json(), (req, res) => {
  const allowed = ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'email_to', 'digest_time', 'enabled'];
  const data = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) data[key] = req.body[key];
  }

  // Don't overwrite password if placeholder is sent
  if (data.smtp_pass === '••••••••••••••••') delete data.smtp_pass;

  updateEmailSettings(data);

  // Restart scheduler if time changed
  if (data.digest_time || data.enabled !== undefined) {
    stopScheduler();
    startScheduler();
  }

  const settings = getEmailSettings();
  res.json({ ...settings, smtp_pass: settings.smtp_pass ? '••••••••••••••••' : '' });
});

// POST /api/email/test
router.post('/test', express.json(), async (req, res) => {
  try {
    const settings = getEmailSettings();
    if (!settings.smtp_user || !settings.smtp_pass || !settings.email_to) {
      return res.status(400).json({ error: 'Email settings not fully configured' });
    }
    await sendTestEmail(settings);
    res.json({ success: true, message: `Test email sent to ${settings.email_to}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
