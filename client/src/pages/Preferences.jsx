import { useState, useEffect, useRef, useCallback } from 'react'

/* ─── Role suggestion data ─── */
const ROLE_SUGGESTIONS = [
  'Software Engineer', 'Senior Software Engineer', 'Staff Software Engineer',
  'Frontend Engineer', 'Backend Engineer', 'Full Stack Engineer',
  'DevOps Engineer', 'SRE', 'Platform Engineer', 'Cloud Engineer',
  'Data Engineer', 'Data Scientist', 'Machine Learning Engineer',
  'AI Engineer', 'Research Scientist', 'Product Manager',
  'Product Designer', 'UX Designer', 'UI Designer', 'UX Researcher',
  'Engineering Manager', 'Technical Lead', 'Solutions Architect',
  'iOS Developer', 'Android Developer', 'Mobile Developer',
  'QA Engineer', 'Security Engineer', 'Blockchain Developer',
  'Game Developer', 'Embedded Engineer', 'Systems Engineer',
  'Technical Writer', 'Developer Advocate', 'Solutions Engineer',
  'Data Analyst', 'Business Analyst', 'Program Manager',
  'Scrum Master', 'Agile Coach', 'Site Reliability Engineer',
]

/* ─── Keyword suggestion data ─── */
const KEYWORD_SUGGESTIONS = [
  'React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Go', 'Rust',
  'Java', 'C++', 'C#', 'Ruby', 'Swift', 'Kotlin', 'PHP', 'Scala',
  'GraphQL', 'REST API', 'AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes',
  'Terraform', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch',
  'TensorFlow', 'PyTorch', 'Machine Learning', 'Deep Learning', 'NLP',
  'Computer Vision', 'CI/CD', 'Git', 'Microservices', 'Serverless',
  'Next.js', 'Vue.js', 'Angular', 'Django', 'Flask', 'Spring Boot',
  'Figma', 'Sketch', 'Adobe XD', 'Tailwind CSS', 'SASS',
  'FinTech', 'HealthTech', 'EdTech', 'SaaS', 'B2B', 'B2C',
  'Startup', 'Series A', 'Seed Stage', 'Enterprise', 'Open Source',
  'Agile', 'Scrum', 'Kanban', 'Remote', 'Hybrid',
]

/* ─── Currency data ─── */
const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
]

/* ─── TagInput Component ─── */
function TagInput({ value, onChange, suggestions, placeholder, label, required, hint }) {
  const [input, setInput] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [highlightIdx, setHighlightIdx] = useState(-1)
  const inputRef = useRef(null)
  const containerRef = useRef(null)

  const tags = value ? value.split(',').map(t => t.trim()).filter(Boolean) : []

  const filtered = input.trim().length >= 1
    ? suggestions.filter(s =>
      s.toLowerCase().includes(input.toLowerCase()) &&
      !tags.some(t => t.toLowerCase() === s.toLowerCase())
    ).slice(0, 8)
    : []

  const addTag = (tag) => {
    const trimmed = tag.trim()
    if (!trimmed || tags.some(t => t.toLowerCase() === trimmed.toLowerCase())) return
    const newTags = [...tags, trimmed]
    onChange(newTags.join(', '))
    setInput('')
    setShowSuggestions(false)
    setHighlightIdx(-1)
    inputRef.current?.focus()
  }

  const removeTag = (idx) => {
    const newTags = tags.filter((_, i) => i !== idx)
    onChange(newTags.join(', '))
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      if (highlightIdx >= 0 && filtered[highlightIdx]) {
        addTag(filtered[highlightIdx])
      } else if (input.trim()) {
        addTag(input)
      }
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags.length - 1)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightIdx(prev => Math.min(prev + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightIdx(prev => Math.max(prev - 1, 0))
    } else if (e.key === 'Escape') {
      setShowSuggestions(false)
    }
  }

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const hasError = required && tags.length === 0

  return (
    <div className="form-group" ref={containerRef} style={{ position: 'relative' }}>
      <label className="form-label">
        {label}
        {required && <span style={{ color: 'var(--red, #EF4444)', marginLeft: 4 }}>*</span>}
      </label>
      <div
        className="tag-input-container"
        onClick={() => inputRef.current?.focus()}
        style={{
          display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6,
          padding: '8px 12px', minHeight: 44,
          background: 'var(--bg)', border: `1px solid ${hasError ? 'var(--red, #EF4444)' : 'var(--border)'}`,
          borderRadius: 10, cursor: 'text',
          transition: 'border-color 200ms ease',
        }}
      >
        {tags.map((tag, i) => (
          <span key={i} style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '3px 10px', borderRadius: 6,
            background: 'var(--accent-light)', color: 'var(--accent)',
            fontSize: 12.5, fontWeight: 500, whiteSpace: 'nowrap',
          }}>
            {tag}
            <button
              onClick={(e) => { e.stopPropagation(); removeTag(i) }}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--accent)', fontSize: 13, padding: 0,
                lineHeight: 1, opacity: 0.6,
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '1'}
              onMouseLeave={e => e.currentTarget.style.opacity = '0.6'}
            >×</button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={input}
          onChange={e => { setInput(e.target.value); setShowSuggestions(true); setHighlightIdx(-1) }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : 'Type to add…'}
          style={{
            flex: 1, minWidth: 120, border: 'none', outline: 'none',
            background: 'transparent', fontSize: 13.5,
            color: 'var(--text-primary)', padding: '2px 0',
          }}
        />
      </div>
      {showSuggestions && filtered.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
          marginTop: 4, background: 'var(--bg-white)',
          border: '1px solid var(--border)', borderRadius: 10,
          boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
          maxHeight: 220, overflowY: 'auto',
        }}>
          {filtered.map((s, i) => (
            <div
              key={s}
              onClick={() => addTag(s)}
              onMouseEnter={() => setHighlightIdx(i)}
              style={{
                padding: '9px 14px', cursor: 'pointer',
                fontSize: 13, color: 'var(--text-primary)',
                background: i === highlightIdx ? 'var(--accent-light)' : 'transparent',
                transition: 'background 100ms ease',
              }}
            >
              {s}
            </div>
          ))}
        </div>
      )}
      {hint && <div className="form-hint">{hint}</div>}
      {hasError && <div style={{ fontSize: 12, color: 'var(--red, #EF4444)', marginTop: 4 }}>This field is required</div>}
    </div>
  )
}

/* ─── LocationInput Component ─── */
function LocationInput({ value, onChange, required }) {
  const [input, setInput] = useState(value || '')
  const [suggestions, setSuggestions] = useState([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [highlightIdx, setHighlightIdx] = useState(-1)
  const containerRef = useRef(null)
  const debounceRef = useRef(null)

  const fetchSuggestions = useCallback((q) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      if (q.length < 2) { setSuggestions([]); return }
      try {
        const res = await fetch(`/api/locations?q=${encodeURIComponent(q)}`)
        const data = await res.json()
        setSuggestions(data)
        setShowDropdown(data.length > 0)
      } catch { setSuggestions([]) }
    }, 200)
  }, [])

  const handleSelect = (city) => {
    setInput(city)
    onChange(city)
    setShowDropdown(false)
    setHighlightIdx(-1)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightIdx(prev => Math.min(prev + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightIdx(prev => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (highlightIdx >= 0 && suggestions[highlightIdx]) {
        handleSelect(suggestions[highlightIdx])
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false)
    }
  }

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setShowDropdown(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const hasError = required && !value

  return (
    <div className="form-group" ref={containerRef} style={{ position: 'relative' }}>
      <label className="form-label">
        Location <span style={{ color: 'var(--red, #EF4444)', marginLeft: 4 }}>*</span>
      </label>
      <input
        className="form-input"
        placeholder="Start typing a city… e.g. Pune"
        value={input}
        onChange={e => {
          setInput(e.target.value)
          onChange(e.target.value)
          fetchSuggestions(e.target.value)
        }}
        onFocus={() => { if (suggestions.length) setShowDropdown(true) }}
        onKeyDown={handleKeyDown}
        style={hasError ? { borderColor: 'var(--red, #EF4444)' } : {}}
      />
      {showDropdown && suggestions.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
          marginTop: 4, background: 'var(--bg-white)',
          border: '1px solid var(--border)', borderRadius: 10,
          boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
          maxHeight: 220, overflowY: 'auto',
        }}>
          {suggestions.map((city, i) => (
            <div
              key={city}
              onClick={() => handleSelect(city)}
              onMouseEnter={() => setHighlightIdx(i)}
              style={{
                padding: '9px 14px', cursor: 'pointer',
                fontSize: 13, color: 'var(--text-primary)',
                display: 'flex', alignItems: 'center', gap: 8,
                background: i === highlightIdx ? 'var(--accent-light)' : 'transparent',
                transition: 'background 100ms ease',
              }}
            >
              <span style={{ fontSize: 14 }}>📍</span>
              {city}
            </div>
          ))}
        </div>
      )}
      {hasError && <div style={{ fontSize: 12, color: 'var(--red, #EF4444)', marginTop: 4 }}>This field is required</div>}
    </div>
  )
}

/* ─── Preferences Page ─── */
export default function Preferences() {
  const [prefs, setPrefs] = useState(null)
  const [watchlist, setWatchlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newCompany, setNewCompany] = useState('')
  const [alert, setAlert] = useState(null)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    Promise.all([
      fetch('/api/preferences').then(r => r.json()),
      fetch('/api/preferences/watchlist').then(r => r.json()),
    ]).then(([p, w]) => {
      setPrefs(p)
      setWatchlist(Array.isArray(w) ? w : [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const showAlert = (msg, type = 'success') => {
    setAlert({ msg, type })
    setTimeout(() => setAlert(null), 4000)
  }

  const validate = () => {
    const newErrors = {}
    if (!prefs.job_title?.trim()) newErrors.job_title = true
    if (!prefs.keywords?.trim()) newErrors.keywords = true
    if (!prefs.location?.trim()) newErrors.location = true
    if (!prefs.experience_level) newErrors.experience_level = true
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validate()) {
      showAlert('Please fill in all required fields', 'error')
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prefs),
      })
      await res.json()
      showAlert('Preferences saved successfully')
    } catch {
      showAlert('Failed to save preferences', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleAddCompany = async () => {
    if (!newCompany.trim()) return
    try {
      const res = await fetch('/api/preferences/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company_name: newCompany.trim() }),
      })
      const data = await res.json()
      setWatchlist(Array.isArray(data) ? data : [])
      setNewCompany('')
      showAlert(`Added ${newCompany.trim()} to watchlist`)
    } catch {
      showAlert('Failed to add company', 'error')
    }
  }

  const handleRemoveCompany = async (id) => {
    const res = await fetch(`/api/preferences/watchlist/${id}`, { method: 'DELETE' })
    const data = await res.json()
    setWatchlist(Array.isArray(data) ? data : [])
  }

  const currency = CURRENCIES.find(c => c.code === (prefs?.salary_currency || 'USD')) || CURRENCIES[0]

  if (loading) return <div className="loading-state"><div className="spinner spinner-lg" /></div>

  return (
    <div className="page fade-up">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-eyebrow">◈ PREFERENCES</div>
          <h1 className="page-title">
            Search Settings
            <span className="page-title-dot" />
          </h1>
          <p className="page-subtitle">
            Configure your job criteria and target companies
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>
              <span style={{ color: 'var(--red, #EF4444)' }}>*</span> Required field
            </span>
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? <><div className="spinner" style={{ width: 13, height: 13, borderWidth: 2, borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} /> Saving…</> : 'Save Preferences'}
        </button>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24 }}>
        {/* Left Side */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card fade-up-1">
            <div className="section-label">Job Criteria</div>

            {/* Roles — Tag Input */}
            <TagInput
              label="Job Title / Roles"
              value={prefs.job_title}
              onChange={v => { setPrefs({ ...prefs, job_title: v }); if (v.trim()) setErrors(e => ({ ...e, job_title: false })) }}
              suggestions={ROLE_SUGGESTIONS}
              placeholder="e.g. Software Engineer, Product Manager"
              required
              hint="Add one or more roles you're interested in"
            />

            {/* Keywords — Tag Input */}
            <TagInput
              label="Keywords / Skills"
              value={prefs.keywords}
              onChange={v => { setPrefs({ ...prefs, keywords: v }); if (v.trim()) setErrors(e => ({ ...e, keywords: false })) }}
              suggestions={KEYWORD_SUGGESTIONS}
              placeholder="e.g. React, TypeScript, AWS"
              required
              hint="Used alongside your resume to fine-tune matching scores"
            />

            {/* Experience Level & Location — Row */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  Experience Level <span style={{ color: 'var(--red, #EF4444)', marginLeft: 4 }}>*</span>
                </label>
                <select
                  className="form-select"
                  value={prefs.experience_level || ''}
                  onChange={e => { setPrefs({ ...prefs, experience_level: e.target.value }); setErrors(er => ({ ...er, experience_level: false })) }}
                  style={errors.experience_level ? { borderColor: 'var(--red, #EF4444)' } : {}}
                >
                  <option value="">Select level…</option>
                  <option value="entry">Entry Level (0–2 years)</option>
                  <option value="mid">Mid Level (2–5 years)</option>
                  <option value="senior">Senior Level (5+ years)</option>
                  <option value="lead">Lead / Staff (8+ years)</option>
                  <option value="executive">Director / VP / C-Level</option>
                </select>
                {errors.experience_level && <div style={{ fontSize: 12, color: 'var(--red, #EF4444)', marginTop: 4 }}>This field is required</div>}
              </div>

              <LocationInput
                value={prefs.location}
                onChange={v => { setPrefs({ ...prefs, location: v }); if (v.trim()) setErrors(e => ({ ...e, location: false })) }}
                required
              />
            </div>

            {/* Remote Toggle */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <div className="toggle-group">
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={!!prefs.remote_only}
                    onChange={e => setPrefs({ ...prefs, remote_only: e.target.checked ? 1 : 0 })}
                  />
                  <span className="toggle-slider" />
                </label>
                <span className="toggle-label">Restrict to remote positions only</span>
              </div>
            </div>
          </div>

          {/* Salary & Match Score */}
          <div className="card fade-up-2">
            <div className="section-label">
              Salary & Match Score
              <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 8 }}>(optional)</span>
            </div>

            {/* Currency Selector */}
            <div className="form-group">
              <label className="form-label">Currency</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {CURRENCIES.map(c => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, salary_currency: c.code })}
                    style={{
                      padding: '6px 14px', borderRadius: 8, cursor: 'pointer',
                      fontSize: 12.5, fontWeight: 500, border: '1px solid',
                      transition: 'all 150ms ease',
                      background: prefs.salary_currency === c.code ? 'var(--accent)' : 'var(--bg)',
                      color: prefs.salary_currency === c.code ? 'white' : 'var(--text-secondary)',
                      borderColor: prefs.salary_currency === c.code ? 'var(--accent)' : 'var(--border)',
                    }}
                  >
                    {c.symbol} {c.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-row" style={{ marginBottom: 20 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Min Salary ({currency.symbol}/yr)</label>
                <div style={{ position: 'relative' }}>
                  <span style={{
                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                    fontSize: 14, color: 'var(--text-muted)', fontWeight: 600,
                  }}>{currency.symbol}</span>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="e.g. 100000"
                    value={prefs.salary_min || ''}
                    onChange={e => setPrefs({ ...prefs, salary_min: Number(e.target.value) })}
                    style={{ paddingLeft: currency.symbol.length > 1 ? 44 : 28 }}
                  />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Max Salary ({currency.symbol}/yr)</label>
                <div style={{ position: 'relative' }}>
                  <span style={{
                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                    fontSize: 14, color: 'var(--text-muted)', fontWeight: 600,
                  }}>{currency.symbol}</span>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="e.g. 180000"
                    value={prefs.salary_max || ''}
                    onChange={e => setPrefs({ ...prefs, salary_max: Number(e.target.value) })}
                    style={{ paddingLeft: currency.symbol.length > 1 ? 44 : 28 }}
                  />
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Minimum Match Score Threshold</span>
                <strong style={{ color: 'var(--accent)' }}>{prefs.min_match_score || 30}%</strong>
              </label>
              <input
                type="range"
                min="10" max="90" step="5"
                value={prefs.min_match_score || 30}
                onChange={e => setPrefs({ ...prefs, min_match_score: Number(e.target.value) })}
              />
              <div className="form-hint">Matches below this percentage are filtered out from results and emails</div>
            </div>
          </div>
        </div>

        {/* Right Side: Company Watchlist */}
        <div className="card fade-up-3" style={{ height: 'fit-content' }}>
          <div className="section-label">Company Watchlist</div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.5 }}>
            Monitor direct job boards for selected companies. On the next run, we auto-detect which ATS they use (e.g. Greenhouse, Lever, Ashby) and retrieve live openings.
          </p>

          <div className="input-with-addon" style={{ marginBottom: 16 }}>
            <input
              className="form-input"
              placeholder="e.g. Stripe, Linear, Vercel"
              value={newCompany}
              onChange={e => setNewCompany(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddCompany()}
            />
            <button className="btn btn-secondary" onClick={handleAddCompany} disabled={!newCompany.trim()}>
              Add
            </button>
          </div>

          <div className="watchlist">
            {watchlist.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                No companies added yet. Start monitoring your target companies.
              </div>
            ) : (
              watchlist.map(company => (
                <div key={company.id} className="watchlist-item">
                  <div className="watchlist-avatar">
                    {company.company_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="watchlist-info">
                    <div className="watchlist-name">{company.company_name}</div>
                    <div className="watchlist-ats">
                      {company.ats_platform ? (
                        <span className="ats-badge">🏢 {company.ats_platform}</span>
                      ) : (
                        <span className="ats-detecting">⏳ ATS detection pending first run</span>
                      )}
                    </div>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleRemoveCompany(company.id)}
                    style={{ padding: '4px 8px' }}
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
