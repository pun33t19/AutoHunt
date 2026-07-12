import axios from 'axios';
import * as cheerio from 'cheerio';

export async function fetchBambooHR(companySlug, preferences = {}) {
  try {
    const url = `https://${companySlug}.bamboohr.com/jobs/embed2.php`;
    const { data } = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'text/html',
      },
    });

    const $ = cheerio.load(data);
    const jobs = [];
    const query = [preferences.job_title, preferences.keywords].filter(Boolean).join(' ').toLowerCase();

    // BambooHR embed lists jobs in a specific structure
    $('li.BambooHR-ATS-Jobs-Item, .jss-table-row, tr[data-bi-id]').each((_, el) => {
      const title = $(el).find('.BambooHR-ATS-Jobs-Item-Title, .jss-title, td:first-child a').text().trim();
      const location = $(el).find('.BambooHR-ATS-Jobs-Item-Meta-Item, .jss-location, td:nth-child(2)').text().trim();
      const href = $(el).find('a').attr('href') || '';
      const url = href.startsWith('http') ? href : `https://${companySlug}.bamboohr.com${href}`;

      if (!title) return;
      if (query && !query.split(' ').some(w => title.toLowerCase().includes(w))) return;

      jobs.push({
        title,
        company: slugToName(companySlug),
        location: location || 'Unknown',
        salary: '',
        url,
        description: '',
        source: `BambooHR (${slugToName(companySlug)})`,
        remote: isRemote(title, location),
        posted_at: null,
      });
    });

    return jobs;
  } catch (err) {
    if (err.response?.status !== 404) {
      console.error(`[BambooHR] ${companySlug} error: ${err.message}`);
    }
    return [];
  }
}

function slugToName(slug) {
  return slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function isRemote(title, location) {
  return `${title} ${location}`.toLowerCase().includes('remote');
}
