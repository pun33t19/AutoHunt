import axios from 'axios';

const BASE = 'https://www.arbeitnow.com/api/job-board-api';

export async function fetchArbeitnow(preferences = {}) {
  try {
    const { data } = await axios.get(BASE, { timeout: 10000 });
    const jobs = data?.data || [];

    const query = [preferences.job_title, preferences.keywords].filter(Boolean).join(' ').toLowerCase();

    return jobs
      .filter(j => {
        if (!query) return true;
        const text = `${j.title} ${j.description}`.toLowerCase();
        return query.split(' ').some(word => text.includes(word));
      })
      .map(j => ({
        title: j.title || '',
        company: j.company_name || '',
        location: j.location || 'Germany/Remote',
        salary: '',
        url: j.url || '',
        description: stripHtml(j.description || ''),
        source: 'Arbeitnow',
        remote: j.remote || false,
        posted_at: j.created_at ? new Date(j.created_at * 1000).toISOString() : null,
      }));
  } catch (err) {
    console.error('[Arbeitnow] Error:', err.message);
    return [];
  }
}

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
