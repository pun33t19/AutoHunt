import { fetchRemoteOK } from './remoteok.js';
import { fetchRemotive } from './remotive.js';
import { fetchArbeitnow } from './arbeitnow.js';
import { fetchIndeedRSS } from './indeed.js';
import { fetchJSearch } from './jsearch.js';

export async function fetchAllBoardJobs(preferences = {}) {
  console.log('[Boards] Fetching from all job boards...');

  const results = await Promise.allSettled([
    fetchJSearch(preferences),
    fetchRemoteOK(preferences),
    fetchRemotive(preferences),
    fetchArbeitnow(preferences),
    fetchIndeedRSS(preferences),
  ]);

  const all = [];
  const labels = ['JSearch', 'RemoteOK', 'Remotive', 'Arbeitnow', 'Indeed'];

  results.forEach((result, i) => {
    if (result.status === 'fulfilled') {
      console.log(`[Boards] ${labels[i]}: ${result.value.length} jobs`);
      all.push(...result.value);
    } else {
      console.warn(`[Boards] ${labels[i]} failed: ${result.reason?.message}`);
    }
  });

  console.log(`[Boards] Total from boards: ${all.length}`);
  return all;
}
