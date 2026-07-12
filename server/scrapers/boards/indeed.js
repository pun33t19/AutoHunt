import Parser from 'rss-parser';

const parser = new Parser({ timeout: 10000 });

export async function fetchIndeedRSS(preferences = {}) {
  try {
    const query = [preferences.job_title, preferences.keywords].filter(Boolean).join(' ') || 'software engineer';
    const location = preferences.remote_only ? 'remote' : (preferences.location || '');

    const encodedQuery = encodeURIComponent(query);
    const encodedLocation = encodeURIComponent(location);

    // Indeed public RSS feed
    const url = `https://www.indeed.com/rss?q=${encodedQuery}&l=${encodedLocation}&sort=date`;

    const feed = await parser.parseURL(url);

    return (feed.items || []).map(item => ({
      title: item.title || '',
      company: extractCompanyFromTitle(item.title || '') || '',
      location: item.location || location || '',
      salary: '',
      url: item.link || '',
      description: stripHtml(item.contentSnippet || item.content || ''),
      source: 'Indeed',
      remote: isRemote(item.title, item.contentSnippet, location),
      posted_at: item.pubDate || null,
    }));
  } catch (err) {
    console.error('[Indeed RSS] Error:', err.message);
    return [];
  }
}

function extractCompanyFromTitle(title) {
  // Indeed titles often are "Job Title - Company Name - Location"
  const parts = title.split(' - ');
  return parts.length >= 2 ? parts[parts.length - 2] : '';
}

function isRemote(title, description, location) {
  const text = `${title} ${description} ${location}`.toLowerCase();
  return text.includes('remote') || text.includes('work from home') || text.includes('wfh');
}

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
