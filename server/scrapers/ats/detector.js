import axios from 'axios';
import { getWatchlist, updateWatchlistEntry } from '../../services/db.js';

/**
 * Auto-detect which ATS platform a company uses.
 * Probes known ATS URL patterns and returns { platform, slug } or null.
 */
export async function detectATS(companyName) {
  const slug = toSlug(companyName);
  const candidates = [
    { platform: 'greenhouse', url: `https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`, test: d => Array.isArray(d?.jobs) },
    { platform: 'lever', url: `https://api.lever.co/v0/postings/${slug}?mode=json`, test: d => Array.isArray(d) },
    { platform: 'ashby', url: `https://jobs.ashby.com/api/job-board?jobBoardIdentifier=${slug}`, test: d => Array.isArray(d?.jobs) || Array.isArray(d) },
    { platform: 'smartrecruiters', url: `https://api.smartrecruiters.com/v1/companies/${slug}/postings?limit=1`, test: d => Array.isArray(d?.content) },
    { platform: 'bamboohr', url: `https://${slug}.bamboohr.com/jobs/embed2.php`, test: null, raw: true },
  ];

  for (const candidate of candidates) {
    try {
      const response = await axios.get(candidate.url, {
        timeout: 6000,
        headers: { 'User-Agent': 'JobHunterPro/1.0' },
        validateStatus: s => s < 500,
      });

      if (response.status === 200) {
        if (candidate.raw) {
          // BambooHR returns HTML embed
          if (response.data && response.data.length > 100) {
            return { platform: candidate.platform, slug };
          }
        } else if (candidate.test && candidate.test(response.data)) {
          return { platform: candidate.platform, slug };
        }
      }
    } catch {
      // Try next
    }
  }

  return null;
}

/**
 * Detect and cache ATS info for all watchlist companies that haven't been detected yet.
 */
export async function detectAllWatchlistATS() {
  const watchlist = getWatchlist();
  const pending = watchlist.filter(w => !w.ats_platform);

  for (const company of pending) {
    console.log(`[ATS Detector] Probing: ${company.company_name}`);
    const result = await detectATS(company.company_name);
    if (result) {
      console.log(`[ATS Detector] ✅ ${company.company_name} → ${result.platform} (${result.slug})`);
      updateWatchlistEntry(company.id, {
        ats_platform: result.platform,
        ats_slug: result.slug,
        detected_at: new Date().toISOString(),
      });
    } else {
      console.log(`[ATS Detector] ❌ Could not detect ATS for: ${company.company_name}`);
    }
    // Polite delay
    await sleep(500);
  }
}

function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
