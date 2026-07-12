import axios from 'axios';

export async function fetchGreenhouse(companySlug, preferences = {}) {
  try {
    const url = `https://boards-api.greenhouse.io/v1/boards/${companySlug}/jobs?content=true`;
    const { data } = await axios.get(url, {
      timeout: 10000,
      headers: { 'User-Agent': 'JobHunterPro/1.0' },
    });

    const jobs = data?.jobs || [];
    const query = [preferences.job_title, preferences.keywords].filter(Boolean).join(' ').toLowerCase();

    return jobs
      .filter(j => {
        if (!query) return true;
        return query.split(' ').some(w => `${j.title} ${j.content || ''}`.toLowerCase().includes(w));
      })
      .map(j => ({
        title: j.title || '',
        company: j.departments?.[0]?.name ? `${companySlug} (${j.departments[0].name})` : slugToName(companySlug),
        location: j.location?.name || 'Unknown',
        salary: '',
        url: j.absolute_url || '',
        description: stripHtml(j.content || ''),
        source: `Greenhouse (${slugToName(companySlug)})`,
        remote: isRemote(j.title, j.content, j.location?.name),
        posted_at: j.updated_at || null,
      }));
  } catch (err) {
    if (err.response?.status !== 404) {
      console.error(`[Greenhouse] ${companySlug} error: ${err.message}`);
    }
    return [];
  }
}

function slugToName(slug) {
  return slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function isRemote(title, description, location) {
  const text = `${title} ${description} ${location}`.toLowerCase();
  return text.includes('remote') || text.includes('work from home');
}

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 2000);
}
