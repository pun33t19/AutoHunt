import { useState, useEffect } from 'react'
import JobCard from '../components/JobCard'

export default function History() {
  const [runs, setRuns] = useState([])
  const [selectedRun, setSelectedRun] = useState(null)
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingJobs, setLoadingJobs] = useState(false)

  useEffect(() => {
    fetch('/api/jobs/history')
      .then(r => r.json())
      .then(data => { setRuns(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const handleSelectRun = async (run) => {
    setSelectedRun(run)
    setLoadingJobs(true)
    try {
      const res = await fetch(`/api/jobs/run/${run.id}`)
      const data = await res.json()
      setJobs(Array.isArray(data) ? data : [])
    } catch {
      setJobs([])
    } finally {
      setLoadingJobs(false)
    }
  }

  const statusDot = (status) => {
    if (status === 'completed') return 'completed'
    if (status === 'error') return 'error'
    return 'running'
  }

  return (
    <div className="page fade-up">
      <div className="page-header">
        <div className="page-eyebrow">◷ HISTORY</div>
        <h1 className="page-title">
          Scan History
          <span className="page-title-dot" />
        </h1>
        <p className="page-subtitle">Inspect previous automated search logs and matched job postings</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Left Side: Run Selection Column */}
        <div className="card fade-up-1" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text-secondary)' }}>
              Completed Sessions ({runs.length})
            </span>
          </div>

          {loading ? (
            <div className="loading-state" style={{ padding: 32 }}>
              <div className="spinner" />
            </div>
          ) : runs.length === 0 ? (
            <div className="empty-state" style={{ padding: 32 }}>
              <div className="empty-icon">📋</div>
              <div className="empty-title">No runs recorded</div>
              <div className="empty-sub">Initiate a job scan to see logs here</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {runs.map(run => (
                <div
                  key={run.id}
                  className="history-item"
                  style={{
                    background: selectedRun?.id === run.id ? 'var(--accent-light)' : 'transparent',
                    borderLeft: selectedRun?.id === run.id ? '3px solid var(--accent)' : '3px solid transparent',
                  }}
                  onClick={() => handleSelectRun(run)}
                >
                  <div className={`history-dot ${statusDot(run.status)}`} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                      {formatTime(run.run_at)}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {run.status === 'completed'
                        ? `${run.jobs_found} found · ${run.jobs_emailed} matched`
                        : run.status === 'error'
                        ? `Err: ${run.error || 'Failed'}`
                        : 'Processing…'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Matched Job Postings list */}
        <div>
          {!selectedRun ? (
            <div className="card empty-state" style={{ padding: 56 }}>
              <div className="empty-icon">←</div>
              <div className="empty-title">Select Scan Run</div>
              <div className="empty-sub">Choose a search run from the left panel to inspect the results</div>
            </div>
          ) : loadingJobs ? (
            <div className="loading-state">
              <div className="spinner spinner-lg" />
              <span>Retrieving matches…</span>
            </div>
          ) : jobs.length === 0 ? (
            <div className="card empty-state" style={{ padding: 56 }}>
              <div className="empty-icon">🔍</div>
              <div className="empty-title">No Matched Listings</div>
              <div className="empty-sub">No positions matched your minimum criteria for this specific run</div>
            </div>
          ) : (
            <div className="fade-up">
              <div style={{ marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Showing <strong style={{ color: 'var(--accent)' }}>{jobs.length}</strong> matches from run at {formatTime(selectedRun.run_at)}
                </span>
              </div>
              <div className="jobs-list">
                {jobs.map(job => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function formatTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
