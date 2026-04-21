import React from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { SessionProvider } from './context/SessionContext'
import Home from './pages/Home'
import Quiz from './pages/Quiz'
import Dashboard from './pages/Dashboard'
import './App.css'

function Layout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <NavLink to="/" className="logo-link">
          <span className="logo-icon">🎓</span>
          <span className="logo-text">ExamAce <span className="logo-pk">PK</span></span>
        </NavLink>
        <nav className="app-nav">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Home</NavLink>
          <NavLink to="/quiz" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Quiz</NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Dashboard</NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>
      <footer className="app-footer">
        <p>ExamAce Pakistan · Matric · FSC · CSS · Made with ❤️ for Pakistani Students</p>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <Toaster position="top-center" toastOptions={{ style: { fontFamily: 'Nunito, sans-serif' } }} />
        <Layout />
      </SessionProvider>
    </BrowserRouter>
  )
}
