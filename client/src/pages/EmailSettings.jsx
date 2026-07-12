import { useState, useEffect } from 'react'

const PROVIDERS = [
  {
    id: 'gmail',
    name: 'Gmail',
    icon: '📧',
    host: 'smtp.gmail.com',
    port: 587,
    helpUrl: 'https://myaccount.google.com/apppasswords',
    helpLabel: 'Generate Gmail App Password →',
    steps: [
      'Go to your Google Account → Security',
      'Make sure 2-Step Verification is ON',
      'Click the link below to go directly to App Passwords',
      'Select "Mail" and generate — copy the 16-character password',
    ],
  },
  {
    id: 'outlook',
    name: 'Outlook / Hotmail',
    icon: '📬',
    host: 'smtp.office365.com',
    port: 587,
    helpUrl: 'https://account.live.com/proofs/manage',
    helpLabel: 'Manage Outlook Security →',
    steps: [
      'Go to Microsoft Account → Security',
      'Use your regular Outlook password',
      'If 2FA is on, create an App Password under Security settings',
    ],
  },
  {
    id: 'yahoo',
    name: 'Yahoo Mail',
    icon: '✉️',
    host: 'smtp.mail.yahoo.com',
    port: 587,
    helpUrl: 'https://login.yahoo.com/account/security',
    helpLabel: 'Yahoo Account Security →',
    steps: [
      'Go to Yahoo Account → Account Security',
      'Enable 2-Step Verification',
      'Generate an App Password for "Other App"',
    ],
  },
  {
    id: 'custom',
    name: 'Other / Custom SMTP',
    icon: '⚙️',
    host: '',
    port: 587,
    helpUrl: null,
    helpLabel: null,
    steps: [
      'Enter your SMTP host and port from your email provider',
      'Use the credentials provided by your email service',
    ],
  },
]

export default function EmailSettings() {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [alert, setAlert] = useState(null)
  const [wizardStep, setWizardStep] = useState(0)
  const [selectedProvider, setSelectedProvider] = useState(null)
  const [showSteps, setShowSteps] = useState(false)

  useEffect(() => {
    fetch('/api/email')
      .then(r => r.json())
      .then(data => {
        setSettings(data)
        setLoading(false)
        // Auto-detect provider from existing settings
        if (data.smtp_host) {
          const match = PROVIDERS.find(p => p.host === data.smtp_host)
          if (match) {
            setSelectedProvider(match)
            setWizardStep(1)
          }
        }
      })
      .catch(() => setLoading(false))
  }, [])

  const showAlertMsg = (msg, type = 'success') => {
    setAlert({ msg, type })
    setTimeout(() => setAlert(null), 5000)
  }

  const handleSelectProvider = (provider) => {
    setSelectedProvider(provider)
    setSettings(prev => ({
      ...prev,
      smtp_host: provider.host,
      smtp_port: provider.port,
    }))
    setWizardStep(1)
    setShowSteps(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/email', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setSettings({ ...data, smtp_pass: settings.smtp_pass })
      showAlertMsg('Email settings saved successfully')
    } catch (err) {
      showAlertMsg(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleTest = async () => {
    setTesting(true)
    try {
      const res = await fetch('/api/email/test', { method: 'POST' })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      showAlertMsg('Test email dispatched successfully! Check your inbox.')
    } catch (err) {
      showAlertMsg(err.message, 'error')
    } finally {
      setTesting(false)
    }
  }

  const isConfigComplete = settings?.smtp_user && settings?.smtp_pass && settings?.email_to

  if (loading) return <div className="loading-state"><div className="spinner spinner-lg" /></div>

  return (
    <div className="page fade-up">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-eyebrow">✉ EMAIL SETTINGS</div>
          <h1 className="page-title">
            Digest Delivery
            <span className="page-title-dot" />
          </h1>
          <p className="page-subtitle">Set up email delivery in 3 simple steps</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={handleTest} disabled={testing || !isConfigComplete}>
            {testing ? <><div className="spinner" style={{ width: 13, height: 13, borderWidth: 2 }} /> Sending…</> : 'Send Test Mail'}
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <><div className="spinner" style={{ width: 13, height: 13, borderWidth: 2, borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} /> Saving…</> : 'Save Settings'}
          </button>
        </div>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      {/* Progress Steps */}
      <div className="card fade-up-1" style={{ padding: '16px 24px', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          {['Choose Provider', 'Enter Credentials', 'Schedule & Test'].map((label, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <div
                onClick={() => { if (i <= (selectedProvider ? 2 : 0)) setWizardStep(i) }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
                  opacity: wizardStep >= i ? 1 : 0.4,
                  transition: 'opacity 200ms ease',
                }}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700,
                  background: wizardStep > i ? 'var(--green)' : wizardStep === i ? 'var(--accent)' : 'var(--border)',
                  color: wizardStep >= i ? 'white' : 'var(--text-muted)',
                  transition: 'all 200ms ease',
                }}>
                  {wizardStep > i ? '✓' : i + 1}
                </div>
                <span style={{
                  fontSize: 13, fontWeight: wizardStep === i ? 600 : 400,
                  color: wizardStep === i ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}>
                  {label}
                </span>
              </div>
              {i < 2 && (
                <div style={{
                  flex: 1, height: 1, margin: '0 16px',
                  background: wizardStep > i ? 'var(--green)' : 'var(--border)',
                  transition: 'background 200ms ease',
                }} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step 0: Choose Provider */}
      {wizardStep === 0 && (
        <div className="fade-up-2">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {PROVIDERS.map(provider => (
              <div
                key={provider.id}
                className="card"
                onClick={() => handleSelectProvider(provider)}
                style={{
                  cursor: 'pointer',
                  textAlign: 'center',
                  padding: '28px 20px',
                  border: selectedProvider?.id === provider.id
                    ? '2px solid var(--accent)'
                    : '1px solid var(--border)',
                  transition: 'all 200ms ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = selectedProvider?.id === provider.id ? 'var(--accent)' : 'var(--border)'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 12 }}>{provider.icon}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{provider.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  {provider.host || 'Custom SMTP'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 1: Credentials */}
      {wizardStep === 1 && selectedProvider && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 24 }} className="fade-up-2">
          <div className="card">
            <div className="section-label">
              {selectedProvider.icon} {selectedProvider.name} Credentials
            </div>

            {/* Collapsible setup guide */}
            <div
              style={{
                background: 'var(--accent-light)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                marginBottom: 20,
                overflow: 'hidden',
              }}
            >
              <div
                onClick={() => setShowSteps(!showSteps)}
                style={{
                  padding: '12px 16px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                  📋 How to get your password
                </span>
                <span style={{
                  fontSize: 11, color: 'var(--accent)',
                  transform: showSteps ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 200ms ease',
                  display: 'inline-block',
                }}>▼</span>
              </div>
              {showSteps && (
                <div style={{ padding: '0 16px 14px', borderTop: '1px solid var(--border)' }}>
                  <ol style={{
                    margin: '12px 0 0',
                    paddingLeft: 20,
                    fontSize: 13,
                    color: 'var(--text-secondary)',
                    lineHeight: 1.8,
                  }}>
                    {selectedProvider.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                  {selectedProvider.helpUrl && (
                    <a
                      href={selectedProvider.helpUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-block',
                        marginTop: 12,
                        fontSize: 13,
                        fontWeight: 600,
                        color: 'var(--accent)',
                        textDecoration: 'none',
                      }}
                    >
                      {selectedProvider.helpLabel}
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                className="form-input"
                type="email"
                placeholder={`e.g. you@${selectedProvider.id === 'gmail' ? 'gmail.com' : selectedProvider.id === 'outlook' ? 'outlook.com' : 'email.com'}`}
                value={settings.smtp_user || ''}
                onChange={e => setSettings({ ...settings, smtp_user: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                {selectedProvider.id === 'custom' ? 'Password' : 'App Password'}
              </label>
              <input
                className="form-input"
                type="password"
                placeholder="••••••••••••••••"
                value={settings.smtp_pass || ''}
                onChange={e => setSettings({ ...settings, smtp_pass: e.target.value })}
              />
              <div className="form-hint">Stored locally on your machine. Never sent to any third party.</div>
            </div>

            {selectedProvider.id === 'custom' && (
              <div className="form-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">SMTP Host</label>
                  <input
                    className="form-input"
                    placeholder="e.g. smtp.example.com"
                    value={settings.smtp_host || ''}
                    onChange={e => setSettings({ ...settings, smtp_host: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Port</label>
                  <input
                    type="number"
                    className="form-input"
                    value={settings.smtp_port || 587}
                    onChange={e => setSettings({ ...settings, smtp_port: Number(e.target.value) })}
                  />
                </div>
              </div>
            )}

            {selectedProvider.id !== 'custom' && (
              <div style={{
                marginTop: 8,
                padding: '10px 14px',
                background: 'var(--bg)',
                borderRadius: 8,
                border: '1px solid var(--border)',
                fontSize: 12.5,
                color: 'var(--text-muted)',
                display: 'flex', gap: 16,
              }}>
                <span><strong>Host:</strong> {settings.smtp_host}</span>
                <span><strong>Port:</strong> {settings.smtp_port}</span>
                <span style={{ opacity: 0.5 }}>Auto-configured</span>
              </div>
            )}

            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between' }}>
              <button className="btn btn-secondary" onClick={() => setWizardStep(0)} style={{ fontSize: 12.5 }}>
                ← Change Provider
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setWizardStep(2)}
                disabled={!settings.smtp_user || !settings.smtp_pass}
                style={{ fontSize: 12.5 }}
              >
                Next: Schedule →
              </button>
            </div>
          </div>

          {/* Right panel: status */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '40px 32px' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>{selectedProvider.icon}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>
              {selectedProvider.name}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.5 }}>
              Enter your email and app password on the left,<br />then proceed to scheduling.
            </div>
            <div style={{
              display: 'flex', flexDirection: 'column', gap: 8, width: '100%', maxWidth: 240,
            }}>
              <StatusRow done={!!settings.smtp_user} label="Email address" />
              <StatusRow done={!!settings.smtp_pass} label="App password" />
              <StatusRow done={!!settings.smtp_host} label="SMTP configured" />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Schedule & Test */}
      {wizardStep === 2 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }} className="fade-up-2">
          <div className="card">
            <div className="section-label">Schedule & Target</div>

            <div className="form-group">
              <label className="form-label">Recipient Email Address</label>
              <input
                className="form-input"
                type="email"
                placeholder="e.g. recipient@example.com"
                value={settings.email_to || ''}
                onChange={e => setSettings({ ...settings, email_to: e.target.value })}
              />
              <div className="form-hint">This is where your daily job digests will be sent</div>
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label">Preferred Delivery Time</label>
              <input
                className="form-input"
                type="time"
                value={settings.digest_time || '08:00'}
                onChange={e => setSettings({ ...settings, digest_time: e.target.value })}
              />
              <div className="form-hint">Daily dispatch time, relative to server timezone</div>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
              <div className="toggle-group">
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={!!settings.enabled}
                    onChange={e => setSettings({ ...settings, enabled: e.target.checked ? 1 : 0 })}
                  />
                  <span className="toggle-slider" />
                </label>
                <div>
                  <div className="toggle-label" style={{ color: settings.enabled ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                    {settings.enabled ? 'Daily Digest Enabled' : 'Daily Digest Suspended'}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    {settings.enabled
                      ? `Dispatches daily at ${settings.digest_time || '08:00'}`
                      : 'Toggle on to enable automated delivery'}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'space-between' }}>
              <button className="btn btn-secondary" onClick={() => setWizardStep(1)} style={{ fontSize: 12.5 }}>
                ← Back
              </button>
              <button
                className="btn btn-primary"
                onClick={async () => { await handleSave(); }}
                disabled={saving || !settings.email_to}
                style={{ fontSize: 12.5 }}
              >
                {saving ? 'Saving…' : 'Save & Finish ✓'}
              </button>
            </div>
          </div>

          {/* Digest Preview + Test */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div className="section-label">Digest Preview</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                <div><strong>From:</strong> AutoHunt <span style={{ color: 'var(--accent)' }}>⚡</span></div>
                <div><strong>To:</strong> {settings.email_to || '(Not configured)'}</div>
                <div><strong>Subject:</strong> ⚡ AutoHunt Digest — [N] Matches Found</div>
                <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)', borderTop: '1px dashed var(--border)', paddingTop: 8 }}>
                  Includes match breakdowns, descriptions, and direct apply links.
                </div>
              </div>
            </div>

            <div className="card" style={{ textAlign: 'center', padding: '28px 24px' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
                Ready to verify?
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.5 }}>
                Save your settings first, then send a test email<br />to make sure everything works.
              </div>
              <button
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={handleTest}
                disabled={testing || !isConfigComplete}
              >
                {testing ? (
                  <><div className="spinner" style={{ width: 13, height: 13, borderWidth: 2, borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} /> Sending test…</>
                ) : '📨 Send Test Email'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatusRow({ done, label }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '8px 12px',
      background: done ? 'var(--green-bg)' : 'var(--bg)',
      border: `1px solid ${done ? 'var(--green)' : 'var(--border)'}`,
      borderRadius: 8,
      transition: 'all 200ms ease',
    }}>
      <span style={{ fontSize: 14 }}>{done ? '✅' : '⬜'}</span>
      <span style={{
        fontSize: 13, fontWeight: 500,
        color: done ? 'var(--green)' : 'var(--text-muted)',
      }}>
        {label}
      </span>
    </div>
  )
}
