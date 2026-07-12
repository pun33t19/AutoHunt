import cron from 'node-cron';
import { v4 as uuidv4 } from 'uuid';
import { getEmailSettings, getPreferences, getResume, createRun, updateRun, saveJobs } from './db.js';
import { filterAndRankJobs } from './matcher.js';
import { sendDigestEmail } from './emailer.js';
import { fetchAllBoardJobs } from '../scrapers/boards/index.js';
import { fetchAllATSJobs } from '../scrapers/ats/index.js';

let currentTask = null;

export function startScheduler() {
  // Run every minute, check if it's time to send digest
  currentTask = cron.schedule('* * * * *', async () => {
    const settings = getEmailSettings();
    if (!settings.enabled) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const currentTime = `${hh}:${mm}`;

    if (currentTime === settings.digest_time) {
      console.log(`[Scheduler] Digest time reached (${currentTime}). Running job hunt...`);
      await runJobHunt();
    }
  });

  console.log('[Scheduler] Started. Checking every minute for digest time.');
}

export function stopScheduler() {
  if (currentTask) {
    currentTask.stop();
    currentTask = null;
  }
}

export async function runJobHunt() {
  const runId = uuidv4();
  createRun(runId);

  try {
    updateRun(runId, { status: 'running' });

    const preferences = getPreferences();
    const resumeData = getResume();
    const resumeKeywords = Array.isArray(resumeData?.keywords) ? resumeData.keywords : [];

    console.log(`[JobHunt] Run ${runId} started`);
    console.log(`[JobHunt] Resume keywords: ${resumeKeywords.length} terms`);

    // Fetch from all sources in parallel
    const [boardJobs, atsJobs] = await Promise.allSettled([
      fetchAllBoardJobs(preferences),
      fetchAllATSJobs(preferences),
    ]);

    const allJobs = [
      ...(boardJobs.status === 'fulfilled' ? boardJobs.value : []),
      ...(atsJobs.status === 'fulfilled' ? atsJobs.value : []),
    ];

    console.log(`[JobHunt] Raw jobs fetched: ${allJobs.length}`);

    // Deduplicate by URL
    const seen = new Set();
    const uniqueJobs = allJobs.filter(job => {
      if (!job.url || seen.has(job.url)) return false;
      seen.add(job.url);
      return true;
    });

    // Match and filter
    const matchedJobs = filterAndRankJobs(uniqueJobs, resumeKeywords, preferences);
    console.log(`[JobHunt] Matched jobs: ${matchedJobs.length}`);

    // Save to DB
    const jobsToSave = matchedJobs.map(job => ({
      id: uuidv4(),
      run_id: runId,
      title: job.title || '',
      company: job.company || '',
      location: job.location || '',
      salary: job.salary || '',
      url: job.url || '',
      description: (job.description || '').slice(0, 2000),
      source: job.source || '',
      match_score: job.match_score || 0,
      remote: job.remote ? 1 : 0,
      posted_at: job.posted_at || null,
    }));

    if (jobsToSave.length > 0) saveJobs(jobsToSave);

    // Send email
    let emailResult = { sent: false };
    if (matchedJobs.length > 0) {
      try {
        emailResult = await sendDigestEmail(matchedJobs, {
          total: allJobs.length,
          matched: matchedJobs.length,
        });
      } catch (emailErr) {
        console.error('[JobHunt] Email send failed:', emailErr.message);
      }
    }

    updateRun(runId, {
      status: 'completed',
      jobs_found: allJobs.length,
      jobs_emailed: matchedJobs.length,
    });

    console.log(`[JobHunt] Run ${runId} completed. Found: ${allJobs.length}, Matched: ${matchedJobs.length}`);
    return { runId, total: allJobs.length, matched: matchedJobs.length, emailSent: emailResult.sent };

  } catch (err) {
    console.error('[JobHunt] Run failed:', err.message);
    updateRun(runId, { status: 'error', error: err.message });
    throw err;
  }
}
