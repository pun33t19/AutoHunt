import { useState, useEffect } from 'react'
import JobCard from '../components/JobCard'

export default function Dashboard() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [sortBy, setSortBy] = useState('match')

  useEffect(() => {
    fetch('/api/jobs')
      .then(r => r.json())
      .then(data => { setJobs(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const isATS = (source = '') =>
    ['greenhouse', 'lever', 'ashby', 'smartrecruiters', 'bamboohr'].some(a =>
      source.toLowerCase().includes(a)
    )

  const filtered = jobs
    .filter(j => {
      if (filter === 'remote') return j.remote === 1 || j.remote === true
      if (filter === 'boards') return !isATS(j.source)
      if (filter === 'ats') return isATS(j.source)
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'match') return (b.match_score || 0) - (a.match_score || 0)
      if (sortBy === 'date') return new Date(b.saved_at) - new Date(a.saved_at)
      return 0
    })

  const stats = {
    total: jobs.length,
    boards: jobs.filter(j => !isATS(j.source)).length,
    ats: jobs.filter(j => isATS(j.source)).length,
    remote: jobs.filter(j => j.remote === 1 || j.remote === true).length,
  }

  const tabs = [
    { id: 'all', label: 'For You' },
    { id: 'boards', label: 'Job Boards' },
    { id: 'ats', label: 'ATS Listings' },
    { id: 'remote', label: 'Remote' },
  ]

  return (
    <div className="page fade-up">
      <div className="page-header">
        <div className="page-eyebrow">✦ AI-Powered Matching</div>
        <h1 className="page-title">
          Find Your Next Role
          <span className="page-title-dot" />
        </h1>
        <p className="page-subtitle">Jobs curated and ranked against your resume in real time</p>
      </div>

      {/* Stats */}
      <div className="stats-grid fade-up-1">
        <div className="stat-card">
          <div className="stat-label">Total Matched</div>
          <div className="stat-value">{stats.total.toLocaleString()}</div>
          <div className="stat-sub">Across all sources</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Job Boards</div>
          <div className="stat-value" style={{ color: '#0891B2' }}>{stats.boards}</div>
          <div className="stat-sub">LinkedIn · Indeed · RemoteOK</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">ATS Direct</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>{stats.ats}</div>
          <div className="stat-sub">Greenhouse · Lever · Ashby</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Remote Ready</div>
          <div className="stat-value" style={{ color: 'var(--green)' }}>{stats.remote}</div>
          <div className="stat-sub">Work from anywhere</div>
        </div>
      </div>

      {/* Tabs + Sort */}
      <div className="fade-up-2" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="filter-tabs">
          {tabs.map(t => (
            <button
              key={t.id}
              className={`filter-tab ${filter === t.id ? 'active' : ''}`}
              onClick={() => setFilter(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 1 }}>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 500 }}>Sort by</span>
          <select
            className="form-select"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            style={{ width: 'auto', padding: '6px 32px 6px 10px', fontSize: 12.5 }}
          >
            <option value="match">Best Match</option>
            <option value="date">Most Recent</option>
          </select>
        </div>
      </div>

      {/* Jobs */}
      <div className="fade-up-3">
        {loading ? (
          <div className="loading-state">
            <div className="spinner spinner-lg" />
            <span>Loading your matches…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <div className="empty-title">No matches yet</div>
            <div className="empty-sub">
              Upload your resume on the Resume page, then click <strong>Run Now</strong> in the sidebar to start finding matching jobs.
            </div>
          </div>
        ) : (
          <div className="jobs-list">
            {filtered.map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
