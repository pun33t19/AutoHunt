import axios from 'axios';

export async function fetchSmartRecruiters(companySlug, preferences = {}) {
  try {
    const query = [preferences.job_title, preferences.keywords].filter(Boolean).join(' ');
    const params = { limit: 50 };
    if (query) params.q = query;

    const url = `https://api.smartrecruiters.com/v1/companies/${companySlug}/postings`;
    const { data } = await axios.get(url, {
      params,
      timeout: 10000,
      headers: { 'User-Agent': 'JobHunterPro/1.0' },
    });

    const jobs = data?.content || [];

    return jobs.map(j => ({
      title: j.name || '',
      company: j.company?.name || slugToName(companySlug),
      location: j.location?.city ? `${j.location.city}, ${j.location.country || ''}` : 'Unknown',
      salary: '',
      url: j.ref || `https://jobs.smartrecruiters.com/${companySlug}/${j.id}`,
      description: j.jobAdLanguage?.sections?.map(s => s.description?.text || '').join(' ') || '',
      source: `SmartRecruiters (${slugToName(companySlug)})`,
      remote: (j.location?.remote || j.typeOfEmployment?.typeId === 'REMOTE') || false,
      posted_at: j.releasedDate || null,
    }));
  } catch (err) {
    if (err.response?.status !== 404) {
      console.error(`[SmartRecruiters] ${companySlug} error: ${err.message}`);
    }
    return [];
  }
}

function slugToName(slug) {
  return slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
