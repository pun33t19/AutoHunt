import { useState, useEffect } from 'react'

export default function Resume() {
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [tab, setTab] = useState('upload')
  const [pasteText, setPasteText] = useState('')
  const [alert, setAlert] = useState(null)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    fetch('/api/resume')
      .then(r => r.json())
      .then(data => { setResume(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const showAlert = (msg, type = 'success') => {
    setAlert({ msg, type })
    setTimeout(() => setAlert(null), 4000)
  }

  const handleFileUpload = async (file) => {
    if (!file) return
    setUploading(true)
    const form = new FormData()
    form.append('resume', file)
    try {
      const res = await fetch('/api/resume/upload', { method: 'POST', body: form })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setResume(data)
      showAlert(`Resume uploaded — ${data.keywords?.length || 0} keywords extracted.`)
    } catch (err) {
      showAlert(err.message, 'error')
    } finally {
      setUploading(false)
    }
  }

  const handlePasteSubmit = async () => {
    if (!pasteText.trim()) return
    setUploading(true)
    try {
      const res = await fetch('/api/resume/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: pasteText }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setResume(data)
      showAlert(`Resume saved — ${data.keywords?.length || 0} keywords extracted.`)
    } catch (err) {
      showAlert(err.message, 'error')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="page fade-up">
      <div className="page-header">
        <div className="page-eyebrow">◻ Resume</div>
        <h1 className="page-title">
          Your Resume
          <span className="page-title-dot" />
        </h1>
        <p className="page-subtitle">Upload your resume to enable smart job matching</p>
      </div>

      {alert && (
        <div className={`alert alert-${alert.type}`}>
          {alert.msg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Upload Panel */}
        <div className="card fade-up-1">
          {/* Tabs */}
          <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: '1px solid var(--border)' }}>
            {[
              { id: 'upload', label: '↑  Upload File' },
              { id: 'paste', label: '✎  Paste Text' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  padding: '9px 16px',
                  border: 'none',
                  cursor: 'pointer',
                  background: 'transparent',
                  fontSize: 13,
                  fontWeight: tab === t.id ? 600 : 400,
                  color: tab === t.id ? 'var(--accent)' : 'var(--text-secondary)',
                  borderBottom: `2px solid ${tab === t.id ? 'var(--accent)' : 'transparent'}`,
                  marginBottom: -1,
                  transition: 'all 150ms ease',
                  fontFamily: 'inherit',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'upload' ? (
            <div
              className={`upload-zone ${dragging ? 'dragging' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => { e.preventDefault(); setDragging(false); handleFileUpload(e.dataTransfer.files[0]) }}
            >
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                className="upload-input"
                onChange={e => handleFileUpload(e.target.files[0])}
              />
              {uploading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                  <div className="spinner spinner-lg" />
                  <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Processing…</span>
                </div>
              ) : (
                <>
                  <span className="upload-icon">↑</span>
                  <div className="upload-title">Drop your resume here</div>
                  <div className="upload-sub">PDF, DOCX, or TXT · Max 10 MB</div>
                  <div style={{ marginTop: 14 }}>
                    <span style={{ fontSize: 12.5, color: 'var(--accent)', fontWeight: 600, cursor: 'pointer' }}>
                      Browse file →
                    </span>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div>
              <textarea
                className="form-textarea"
                placeholder="Paste your full resume here — skills, experience, education…"
                value={pasteText}
                onChange={e => setPasteText(e.target.value)}
                style={{ minHeight: 200 }}
              />
              <button
                className="btn btn-primary"
                style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}
                onClick={handlePasteSubmit}
                disabled={uploading || !pasteText.trim()}
              >
                {uploading ? (
                  <><div className="spinner" style={{ width: 13, height: 13, borderWidth: 2, borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} /> Saving…</>
                ) : 'Save Resume'}
              </button>
            </div>
          )}
        </div>

        {/* Resume Status */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {loading ? (
            <div className="loading-state" style={{ padding: 40 }}>
              <div className="spinner spinner-lg" />
            </div>
          ) : resume?.filename ? (
            <>
              <div className="card fade-up-2">
                <div className="section-label">Active Resume</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{
                    width: 42, height: 42,
                    background: 'var(--accent-light)',
                    border: '1px solid #C7D2FE',
                    borderRadius: 10,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18, flexShrink: 0,
                  }}>📄</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                      {resume.filename}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      Updated {new Date(resume.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                  <span style={{
                    background: 'var(--green-bg)',
                    color: 'var(--green)',
                    padding: '3px 10px',
                    borderRadius: 20,
                    fontSize: 11.5,
                    fontWeight: 600,
                    border: '1px solid #A7F3D0',
                  }}>Active</span>
                </div>

                <div style={{
                  marginTop: 16,
                  padding: '10px 14px',
                  background: 'var(--bg)',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  fontSize: 13,
                  color: 'var(--text-muted)',
                }}>
                  {resume.raw_text?.length?.toLocaleString()} characters · {resume.keywords?.length || 0} keywords extracted
                </div>
              </div>

              <div className="card fade-up-3" style={{ flex: 1 }}>
                <div className="section-label">Extracted Keywords</div>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                  These terms are used to score job descriptions against your resume.
                </p>
                <div className="keyword-chips">
                  {(resume.keywords || []).slice(0, 50).map((kw, i) => (
                    <span key={i} className="keyword-chip">{kw}</span>
                  ))}
                  {(resume.keywords?.length || 0) > 50 && (
                    <span className="keyword-chip" style={{ opacity: 0.5 }}>
                      +{resume.keywords.length - 50} more
                    </span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="card fade-up-2">
              <div className="empty-state" style={{ padding: '36px 0' }}>
                <div className="empty-icon">📋</div>
                <div className="empty-title">No resume yet</div>
                <div className="empty-sub">Upload or paste your resume to enable job matching</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
