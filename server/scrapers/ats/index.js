import { getWatchlist } from '../../services/db.js';
import { detectAllWatchlistATS } from './detector.js';
import { fetchGreenhouse } from './greenhouse.js';
import { fetchLever } from './lever.js';
import { fetchAshby } from './ashby.js';
import { fetchSmartRecruiters } from './smartrecruiters.js';
import { fetchBambooHR } from './bamboohr.js';

const SCRAPERS = {
  greenhouse: fetchGreenhouse,
  lever: fetchLever,
  ashby: fetchAshby,
  smartrecruiters: fetchSmartRecruiters,
  bamboohr: fetchBambooHR,
};

export async function fetchAllATSJobs(preferences = {}) {
  // First, detect ATS for any new watchlist companies
  await detectAllWatchlistATS();

  const watchlist = getWatchlist().filter(w => w.ats_platform && w.ats_slug);

  if (watchlist.length === 0) {
    console.log('[ATS] No watchlist companies with detected ATS. Add companies in Preferences.');
    return [];
  }

  console.log(`[ATS] Fetching from ${watchlist.length} ATS companies...`);

  const results = await Promise.allSettled(
    watchlist.map(company => {
      const scraper = SCRAPERS[company.ats_platform];
      if (!scraper) {
        console.warn(`[ATS] No scraper for platform: ${company.ats_platform}`);
        return Promise.resolve([]);
      }
      return scraper(company.ats_slug, preferences);
    })
  );

  const all = [];
  watchlist.forEach((company, i) => {
    const result = results[i];
    if (result.status === 'fulfilled') {
      console.log(`[ATS] ${company.company_name} (${company.ats_platform}): ${result.value.length} jobs`);
      all.push(...result.value);
    } else {
      console.warn(`[ATS] ${company.company_name} failed: ${result.reason?.message}`);
    }
  });

  console.log(`[ATS] Total from ATS: ${all.length}`);
  return all;
}
