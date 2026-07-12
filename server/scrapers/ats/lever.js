import axios from 'axios';

export async function fetchLever(companySlug, preferences = {}) {
  try {
    const url = `https://api.lever.co/v0/postings/${companySlug}?mode=json`;
    const { data } = await axios.get(url, {
      timeout: 10000,
      headers: { 'User-Agent': 'JobHunterPro/1.0' },
    });

    const jobs = Array.isArray(data) ? data : [];
    const query = [preferences.job_title, preferences.keywords].filter(Boolean).join(' ').toLowerCase();

    return jobs
      .filter(j => {
        if (!query) return true;
        return query.split(' ').some(w => `${j.text} ${j.descriptionPlain || ''}`.toLowerCase().includes(w));
      })
      .map(j => ({
        title: j.text || '',
        company: slugToName(companySlug),
        location: j.categories?.location || j.workplaceType || 'Unknown',
        salary: j.salaryRange ? `${j.salaryRange.min || ''}–${j.salaryRange.max || ''}` : '',
        url: j.hostedUrl || j.applyUrl || '',
        description: j.descriptionPlain || stripHtml(j.description || ''),
        source: `Lever (${slugToName(companySlug)})`,
        remote: j.workplaceType === 'remote' || isRemote(j.text, j.descriptionPlain, j.categories?.location),
        posted_at: j.createdAt ? new Date(j.createdAt).toISOString() : null,
      }));
  } catch (err) {
    if (err.response?.status !== 404) {
      console.error(`[Lever] ${companySlug} error: ${err.message}`);
    }
    return [];
  }
}

function slugToName(slug) {
  return slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function isRemote(title, description, location) {
  const text = `${title} ${description} ${location}`.toLowerCase();
  return text.includes('remote') || text.includes('work from home') || text.includes('distributed');
}

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 2000);
}
