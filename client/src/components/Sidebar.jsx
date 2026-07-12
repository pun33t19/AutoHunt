export default function Sidebar({ active, onNavigate, onRun, running, theme, toggleTheme }) {
  const navItems = [
    { id: 'dashboard', icon: '⌂', label: 'Dashboard' },
    { id: 'resume', icon: '◻', label: 'Resume' },
    { id: 'preferences', icon: '◈', label: 'Preferences' },
    { id: 'email', icon: '✉', label: 'Email Settings' },
    { id: 'history', icon: '◷', label: 'History' },
  ]

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon" style={{ background: 'var(--accent)', color: 'white' }}>⚡</div>
        <div className="logo-text">Auto<span>Hunt</span></div>
      </div>

      {/* Nav */}
      <div className="sidebar-section-label">Menu</div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-item ${active === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Run & Theme Footer */}
      <div className="sidebar-footer">
        <button
          className="btn btn-secondary"
          onClick={toggleTheme}
          style={{
            width: '100%',
            justifyContent: 'center',
            marginBottom: 8,
            fontSize: 12.5,
            padding: '7px 12px'
          }}
        >
          {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>

        <button
          className={`run-btn ${running ? 'running' : ''}`}
          onClick={onRun}
          disabled={running}
        >
          {running ? (
            <>
              <div className="spinner" style={{ width: 13, height: 13, borderWidth: 2, borderTopColor: 'rgba(255,255,255,0.9)', borderColor: 'rgba(255,255,255,0.2)' }} />
              <span>Scanning…</span>
            </>
          ) : (
            <>
              <span>▶</span>
              <span>Run Now</span>
            </>
          )}
        </button>
      </div>
    </aside>
  )
}
