import axios from 'axios';

const BASE = 'https://remotive.com/api/remote-jobs';

export async function fetchRemotive(preferences = {}) {
  try {
    const params = {};
    if (preferences.job_title) params.search = preferences.job_title;
    if (preferences.keywords) params.search = `${params.search || ''} ${preferences.keywords}`.trim();

    const { data } = await axios.get(BASE, { params, timeout: 10000 });
    const jobs = data?.jobs || [];

    return jobs.map(j => ({
      title: j.title || '',
      company: j.company_name || '',
      location: j.candidate_required_location || 'Worldwide',
      salary: j.salary || '',
      url: j.url || '',
      description: stripHtml(j.description || ''),
      source: 'Remotive',
      remote: true,
      posted_at: j.publication_date || null,
    }));
  } catch (err) {
    console.error('[Remotive] Error:', err.message);
    return [];
  }
}

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
