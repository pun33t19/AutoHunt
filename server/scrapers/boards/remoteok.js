import axios from 'axios';

const BASE = 'https://remoteok.com/api';

export async function fetchRemoteOK(preferences = {}) {
  try {
    const { data } = await axios.get(BASE, {
      headers: { 'User-Agent': 'JobHunterPro/1.0 (job-matching-app)' },
      timeout: 10000,
    });

    // First element is a notice object, skip it
    const jobs = Array.isArray(data) ? data.slice(1) : [];

    return jobs
      .filter(j => j.position || j.title)
      .map(j => ({
        title: j.position || j.title || '',
        company: j.company || '',
        location: j.location || 'Remote',
        salary: j.salary || '',
        url: j.url || `https://remoteok.com/remote-jobs/${j.id}`,
        description: stripHtml(j.description || ''),
        source: 'RemoteOK',
        remote: true,
        posted_at: j.date || null,
      }));
  } catch (err) {
    console.error('[RemoteOK] Error:', err.message);
    return [];
  }
}

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
