import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useSession } from '../context/SessionContext';
import { analyzeWeakAreas } from '../api';

export default function Dashboard() {
  const { getStats, sessions, weakAreas } = useSession();
  const stats = getStats();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState({});
  const [loading, setLoading] = useState({});

  const analyzeSubject = async (subject) => {
    const wq = weakAreas[subject] || [];
    if (wq.length === 0) {
      toast('No wrong answers recorded for this subject yet!');
      return;
    }
    setLoading(p => ({ ...p, [subject]: true }));
    try {
      const res = await analyzeWeakAreas({ subject, wrong_questions: wq, language: 'English' });
      setAnalysis(p => ({ ...p, [subject]: res.data }));
    } catch {
      toast.error('Analysis failed. Try again.');
    }
    setLoading(p => ({ ...p, [subject]: false }));
  };

  const subjects = Object.keys(stats.bySubject);
  const recentSessions = sessions.slice(0, 10);

  return (
    <div className="dashboard">
      <h2>📊 My Study Dashboard</h2>

      <div className="stats-overview">
        <div className="stat-box">
          <div className="stat-num">{stats.totalQuizzes}</div>
          <div className="stat-label">Quizzes Taken</div>
        </div>
        <div className="stat-box">
          <div className="stat-num">{stats.totalQuestions}</div>
          <div className="stat-label">Questions Practiced</div>
        </div>
        <div className="stat-box highlight">
          <div className="stat-num">{stats.avgScore}%</div>
          <div className="stat-label">Overall Score</div>
        </div>
        <div className="stat-box">
          <div className="stat-num">{stats.totalCorrect}</div>
          <div className="stat-label">Correct Answers</div>
        </div>
      </div>

      {subjects.length === 0 ? (
        <div className="empty-state">
          <p>📚 No quiz data yet. Take a quiz to start tracking your progress!</p>
          <button className="btn-primary" onClick={() => navigate('/quiz')}>Start Quiz</button>
        </div>
      ) : (
        <>
          <h3>📚 Subject Performance</h3>
          <div className="subject-performance">
            {subjects.map(subject => {
              const sub = stats.bySubject[subject];
              const pct = sub.total > 0 ? Math.round((sub.correct / sub.total) * 100) : 0;
              const color = pct >= 70 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444';
              const a = analysis[subject];
              return (
                <div key={subject} className="subject-perf-card">
                  <div className="sp-header">
                    <div>
                      <strong>{subject}</strong>
                      <span className="sp-quizzes">{sub.quizzes} quiz{sub.quizzes > 1 ? 'zes' : ''}</span>
                    </div>
                    <div className="sp-score" style={{ color }}>{pct}%</div>
                  </div>
                  <div className="sp-bar">
                    <div className="sp-fill" style={{ width: `${pct}%`, background: color }} />
                  </div>
                  <div className="sp-detail">
                    {sub.correct}/{sub.total} correct
                  </div>

                  {!a && (
                    <button
                      className="btn-analyze"
                      onClick={() => analyzeSubject(subject)}
                      disabled={loading[subject]}
                    >
                      {loading[subject] ? 'Analyzing...' : '🔍 Analyze Weak Areas'}
                    </button>
                  )}

                  {a && (
                    <div className="analysis-box">
                      <div className="analysis-section">
                        <strong>⚠️ Weak Topics</strong>
                        <div className="tags">
                          {a.weak_topics?.map(t => <span key={t} className="tag">{t}</span>)}
                        </div>
                      </div>
                      {a.study_plan && (
                        <div className="analysis-section">
                          <strong>📅 Study Plan</strong>
                          <p>{a.study_plan}</p>
                        </div>
                      )}
                      {a.practice_tip && (
                        <div className="analysis-section tip-box">
                          <strong>💡 Exam Tip</strong>
                          <p>{a.practice_tip}</p>
                        </div>
                      )}
                      <button
                        className="btn-quiz-now"
                        onClick={() => navigate(`/quiz?subject=${encodeURIComponent(subject)}`)}
                      >
                        Practice {subject} Now →
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <h3>🕐 Recent Quiz History</h3>
          <div className="history-list">
            {recentSessions.map(s => {
              const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
              const date = new Date(s.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' });
              return (
                <div key={s.id} className="history-row">
                  <div className="hist-subject">{s.subject}</div>
                  <div className="hist-level">{s.level} · {s.difficulty}</div>
                  <div className="hist-score" style={{ color: pct >= 60 ? '#22c55e' : '#ef4444' }}>
                    {s.correct}/{s.total} ({pct}%)
                  </div>
                  <div className="hist-date">{date}</div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}