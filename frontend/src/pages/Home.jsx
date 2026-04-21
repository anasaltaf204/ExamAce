import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';

const SUBJECT_ICONS = {
  'Physics': '⚛️', 'Chemistry': '🧪', 'Biology': '🧬',
  'Mathematics': '📐', 'Pakistan Studies': '🇵🇰', 'Urdu': '📜',
  'English': '📖', 'Islamiyat': '☪️', 'Computer Science': '💻', 'Economics': '📊',
};

const SUBJECTS = Object.keys(SUBJECT_ICONS);

export default function Home() {
  const navigate = useNavigate();
  const { getStats } = useSession();
  const stats = getStats();

  return (
    <div className="home-page">
      <div className="hero">
        <div className="hero-badge">🇵🇰 Pakistan's AI Study Companion</div>
        <h1 className="hero-title">
          <span className="brand">ExamAce</span>
          <span className="tagline">Matric · FSC · CSS</span>
        </h1>
        <p className="hero-sub">
          AI-powered quizzes based on past paper patterns. Explanations in Urdu & English. Track your weak areas and ace your boards.
        </p>
        <div className="hero-stats">
          <div className="stat-pill">🎯 {stats.totalQuizzes} Quizzes Taken</div>
          <div className="stat-pill">✅ {stats.avgScore}% Average Score</div>
          <div className="stat-pill">📚 {stats.totalQuestions} Questions Practiced</div>
        </div>
      </div>

      <div className="section-label">Choose Your Subject</div>
      <div className="subjects-grid">
        {SUBJECTS.map(subject => {
          const sub = stats.bySubject[subject];
          const pct = sub?.total > 0 ? Math.round((sub.correct / sub.total) * 100) : null;
          return (
            <button
              key={subject}
              className="subject-card"
              onClick={() => navigate(`/quiz?subject=${encodeURIComponent(subject)}`)}
            >
              <span className="subject-icon">{SUBJECT_ICONS[subject]}</span>
              <span className="subject-name">{subject}</span>
              {pct !== null && (
                <span className="subject-score">{pct}%</span>
              )}
              {sub?.quizzes > 0 && (
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="quick-actions">
        <button className="action-card" onClick={() => navigate('/dashboard')}>
          <span>📊</span>
          <div>
            <strong>My Dashboard</strong>
            <p>Track weak areas & progress</p>
          </div>
        </button>
        <button className="action-card" onClick={() => navigate('/quiz')}>
          <span>⚡</span>
          <div>
            <strong>Quick Quiz</strong>
            <p>Random subject practice</p>
          </div>
        </button>
      </div>
    </div>
  );
}
