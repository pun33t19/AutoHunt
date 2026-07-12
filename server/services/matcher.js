import natural from 'natural';
const { TfIdf, WordTokenizer } = natural;

const tokenizer = new WordTokenizer();

/**
 * Extract keywords from text using TF-IDF weighted scoring.
 * Returns top N meaningful terms.
 */
export function extractKeywords(text, topN = 80) {
  if (!text) return [];
  const tfidf = new TfIdf();
  tfidf.addDocument(cleanText(text));

  const terms = [];
  tfidf.listTerms(0).forEach(item => {
    if (item.term.length > 2 && !STOP_WORDS.has(item.term)) {
      terms.push({ term: item.term, score: item.tfidf });
    }
  });

  return terms
    .sort((a, b) => b.score - a.score)
    .slice(0, topN)
    .map(t => t.term);
}

/**
 * Compute a match score (0-100) between resume text and a job's combined text.
 * Uses Jaccard similarity weighted by TF-IDF importance.
 */
export function computeMatchScore(resumeKeywords, jobText) {
  if (!resumeKeywords?.length || !jobText) return 0;

  const jobWords = new Set(
    tokenizer.tokenize(cleanText(jobText)).filter(w => w.length > 2 && !STOP_WORDS.has(w))
  );

  const resumeSet = new Set(resumeKeywords.map(k => k.toLowerCase()));

  let matchCount = 0;
  for (const kw of resumeSet) {
    if (jobWords.has(kw)) matchCount++;
    // Partial match — check if job text contains the keyword as substring
    else if ([...jobWords].some(w => w.includes(kw) || kw.includes(w))) {
      matchCount += 0.5;
    }
  }

  const score = (matchCount / Math.max(resumeSet.size, 1)) * 100;
  return Math.min(Math.round(score), 100);
}

/**
 * Filter and rank a list of jobs against resume keywords + user preferences.
 */
export function filterAndRankJobs(jobs, resumeKeywords, preferences) {
  const {
    job_title = '',
    keywords = '',
    remote_only = 0,
    salary_min = 0,
    salary_max = 0,
    min_match_score = 30,
  } = preferences;

  // Build a combined preference text for extra keyword boost
  const prefText = [job_title, keywords].filter(Boolean).join(' ');
  const prefKeywords = prefText
    ? tokenizer.tokenize(cleanText(prefText)).filter(w => w.length > 2)
    : [];

  const allKeywords = [...new Set([...resumeKeywords, ...prefKeywords])];

  return jobs
    .map(job => {
      const jobText = `${job.title || ''} ${job.description || ''} ${job.company || ''}`;
      const matchScore = computeMatchScore(allKeywords, jobText);

      // Remote filter
      if (remote_only && !job.remote) return null;

      // Salary filter (only if salary_max is set)
      if (salary_max > 0 && job.salary_parsed_max && job.salary_parsed_max < salary_min) return null;

      // Minimum match threshold
      if (matchScore < min_match_score) return null;

      return { ...job, match_score: matchScore };
    })
    .filter(Boolean)
    .sort((a, b) => b.match_score - a.match_score);
}

function cleanText(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s+#.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP_WORDS = new Set([
  'the','a','an','and','or','but','in','on','at','to','for','of','with','by',
  'from','up','about','into','through','during','is','are','was','were','be',
  'been','being','have','has','had','do','does','did','will','would','could',
  'should','may','might','shall','can','need','dare','ought','used','you','we',
  'he','she','it','they','i','me','him','her','us','them','that','this','these',
  'those','what','which','who','when','where','why','how','all','each','every',
  'both','few','more','most','other','some','such','no','not','only','same',
  'so','than','too','very','just','as','if','then','else','after','before',
  'while','because','though','although','however','therefore','thus','hence',
  'also','well','back','our','your','their','its','my','his','her','job','work',
  'experience','years','year','strong','good','great','excellent','team','new',
  'role','position','company','apply','email','please','candidate','opportunity'
]);
