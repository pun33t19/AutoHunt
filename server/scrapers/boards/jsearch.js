import axios from 'axios';

const BASE = 'https://jsearch.p.rapidapi.com/search';

export async function fetchJSearch(preferences = {}) {
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey || apiKey === 'your_rapidapi_key_here') {
    console.warn('[JSearch] No RapidAPI key configured, skipping.');
    return [];
  }

  try {
    const query = [preferences.job_title, preferences.keywords].filter(Boolean).join(' ') || 'software engineer';
    const location = preferences.remote_only ? 'remote' : (preferences.location || 'United States');

    const params = {
      query: `${query} in ${location}`,
      page: '1',
      num_pages: '3',
      date_posted: 'today',
    };

    if (preferences.remote_only) params.remote_jobs_only = 'true';
    if (preferences.experience_level) params.job_requirements = mapExperienceLevel(preferences.experience_level);

    const { data } = await axios.get(BASE, {
      headers: {
        'x-rapidapi-key': apiKey,
        'x-rapidapi-host': 'jsearch.p.rapidapi.com',
      },
      params,
      timeout: 15000,
    });

    const jobs = data?.data || [];

    return jobs.map(j => ({
      title: j.job_title || '',
      company: j.employer_name || '',
      location: j.job_city ? `${j.job_city}, ${j.job_country || ''}` : (j.job_country || ''),
      salary: formatSalary(j),
      url: j.job_apply_link || j.job_google_link || '',
      description: j.job_description || '',
      source: `JSearch (${j.job_publisher || 'LinkedIn/Indeed'})`,
      remote: j.job_is_remote || false,
      posted_at: j.job_posted_at_datetime_utc || null,
    }));
  } catch (err) {
    console.error('[JSearch] Error:', err.message);
    return [];
  }
}

function formatSalary(job) {
  if (!job.job_min_salary && !job.job_max_salary) return '';
  const currency = job.job_salary_currency || 'USD';
  const period = job.job_salary_period || 'YEAR';
  const min = job.job_min_salary ? `$${Math.round(job.job_min_salary / 1000)}k` : '';
  const max = job.job_max_salary ? `$${Math.round(job.job_max_salary / 1000)}k` : '';
  return [min, max].filter(Boolean).join(' – ') + (period === 'YEAR' ? '/yr' : '/mo');
}

function mapExperienceLevel(level) {
  const map = {
    entry: 'no_experience,under_3_years_experience',
    mid: 'more_than_3_years_experience',
    senior: 'more_than_3_years_experience',
  };
  return map[level] || '';
}
