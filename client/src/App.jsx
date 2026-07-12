import { useState, useEffect } from 'react'
import './index.css'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Resume from './pages/Resume'
import Preferences from './pages/Preferences'
import EmailSettings from './pages/EmailSettings'
import History from './pages/History'

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [running, setRunning] = useState(false)
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light')

  useEffect(() => {
    document.body.className = theme === 'dark' ? 'dark' : ''
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(t => t === 'light' ? 'dark' : 'light')
  }

  const handleRun = async () => {
    setRunning(true)
    try {
      const res = await fetch('/api/jobs/run', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        setPage('dashboard')
      }
    } catch (err) {
      console.error('Run failed:', err)
    } finally {
      setRunning(false)
    }
  }

  const pages = {
    dashboard: <Dashboard />,
    resume: <Resume />,
    preferences: <Preferences />,
    email: <EmailSettings />,
    history: <History />,
  }

  return (
    <div className="app-layout">
      <Sidebar 
        active={page} 
        onNavigate={setPage} 
        onRun={handleRun} 
        running={running} 
        theme={theme}
        toggleTheme={toggleTheme}
      />
      <main className="main-content">
        {pages[page] || <Dashboard />}
      </main>
    </div>
  )
}
