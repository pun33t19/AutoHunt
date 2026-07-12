import axios from 'axios';

export async function fetchAshby(companySlug, preferences = {}) {
  try {
    const url = `https://jobs.ashby.com/api/job-board?jobBoardIdentifier=${companySlug}`;
    const { data } = await axios.get(url, {
      timeout: 10000,
      headers: { 'User-Agent': 'JobHunterPro/1.0', 'Accept': 'application/json' },
    });

    const jobs = data?.jobs || (Array.isArray(data) ? data : []);
    const query = [preferences.job_title, preferences.keywords].filter(Boolean).join(' ').toLowerCase();

    return jobs
      .filter(j => {
        if (!query) return true;
        return query.split(' ').some(w => `${j.title} ${j.descriptionSocial || ''}`.toLowerCase().includes(w));
      })
      .map(j => ({
        title: j.title || '',
        company: slugToName(companySlug),
        location: j.locationName || j.isRemote ? 'Remote' : 'Unknown',
        salary: '',
        url: j.jobUrl || `https://jobs.ashby.com/${companySlug}/${j.id}`,
        description: j.descriptionSocial || '',
        source: `Ashby (${slugToName(companySlug)})`,
        remote: j.isRemote || false,
        posted_at: j.publishedDate || null,
      }));
  } catch (err) {
    if (err.response?.status !== 404) {
      console.error(`[Ashby] ${companySlug} error: ${err.message}`);
    }
    return [];
  }
}

function slugToName(slug) {
  return slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
