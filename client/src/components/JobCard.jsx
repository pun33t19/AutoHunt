function getMatchClass(score) {
  if (score >= 80) return 'excellent'
  if (score >= 60) return 'good'
  if (score >= 40) return 'ok'
  return 'low'
}

function MatchRing({ score }) {
  const cls = getMatchClass(score)
  const radius = 22
  const circumference = 2 * Math.PI * radius
  const dash = (score / 100) * circumference

  return (
    <div className="match-ring">
      <svg width="56" height="56" viewBox="0 0 56 56">
        <circle className="match-bg" cx="28" cy="28" r={radius} />
        <circle
          className={`match-${cls}`}
          cx="28" cy="28" r={radius}
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="match-value">
        <span className={`match-${cls}-text`}>{score}%</span>
      </div>
    </div>
  )
}

function isATS(source = '') {
  return ['greenhouse', 'lever', 'ashby', 'smartrecruiters', 'bamboohr', 'workday'].some(
    a => source.toLowerCase().includes(a)
  )
}

function getInitials(company = '') {
  return company.trim().charAt(0).toUpperCase() || '?'
}

export default function JobCard({ job }) {
  const ats = isATS(job.source)

  return (
    <div className="job-card fade-up">
      {/* Company Logo */}
      <div className="job-logo">
        {getInitials(job.company)}
      </div>

      {/* Job Info */}
      <div className="job-info">
        <div className="job-card-title">{job.title || 'Untitled Role'}</div>
        <div className="job-card-company">{job.company || 'Unknown Company'}</div>
        <div className="job-card-meta">
          {job.location && (
            <span className="tag tag-location">📍 {job.location}</span>
          )}
          {(job.remote === 1 || job.remote === true) && (
            <span className="tag tag-remote">Remote</span>
          )}
          {job.salary && (
            <span className="tag tag-salary">{job.salary}</span>
          )}
          {job.source && (
            <span className={`tag ${ats ? 'tag-ats' : 'tag-source'}`}>
              {job.source}
            </span>
          )}
        </div>
      </div>

      {/* Right Side */}
      <div className="job-card-right">
        <MatchRing score={job.match_score || 0} />
        {job.url ? (
          <a href={job.url} target="_blank" rel="noopener noreferrer" className="apply-btn">
            Apply →
          </a>
        ) : null}
      </div>
    </div>
  )
}
