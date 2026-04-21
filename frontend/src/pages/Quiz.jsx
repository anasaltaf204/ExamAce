import React, { useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { generateQuiz, explainAnswer } from '../api';
import { useSession } from '../context/SessionContext';

const SUBJECTS = ['Physics','Chemistry','Biology','Mathematics','Pakistan Studies','Urdu','English','Islamiyat','Computer Science','Economics'];
const LEVELS = ['Matric','FSC','CSS'];
const DIFFICULTIES = ['Easy','Medium','Hard'];
const LANGUAGES = ['English','Urdu','Bilingual'];

export default function Quiz() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { saveSession } = useSession();

  const [config, setConfig] = useState({
    subject: params.get('subject') || 'Physics',
    topic: '',
    level: 'Matric',
    difficulty: 'Medium',
    num_questions: 5,
    language: 'English',
  });

  const [phase, setPhase] = useState('setup');
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selected, setSelected] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [explanation, setExplanation] = useState(null);
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [wrongQuestions, setWrongQuestions] = useState([]);

  const cfg = (key, val) => setConfig(c => ({ ...c, [key]: val }));

  const startQuiz = async () => {
    setPhase('loading');
    try {
      const res = await generateQuiz(config);
      setQuestions(res.data.questions);
      setAnswers({});
      setWrongQuestions([]);
      setCurrent(0);
      setSelected(null);
      setShowExplanation(false);
      setPhase('playing');
    } catch (e) {
      const detail = e.response?.data?.detail || e.message || 'Unknown error';
      console.error('Quiz generation failed:', detail);
      toast.error(`Failed to generate quiz: ${detail}`);
      setPhase('setup');
    }
  };

  const handleSelect = (opt) => {
    if (selected !== null) return;
    setSelected(opt);
    const q = questions[current];
    const isCorrect = opt === q.correct;
    setAnswers(prev => ({ ...prev, [current]: { selected: opt, correct: isCorrect } }));
    if (!isCorrect) setWrongQuestions(prev => [...prev, q.question]);
  };

  const fetchExplanation = async () => {
    const q = questions[current];
    setLoadingExplain(true);
    setShowExplanation(true);
    try {
      const res = await explainAnswer({
        question: q.question,
        answer: `${q.correct}: ${q.options[q.correct]}`,
        subject: config.subject,
        language: config.language,
      });
      setExplanation(res.data);
    } catch {
      setExplanation({ explanation: 'Could not load explanation.', memory_tip: '', related_concept: '' });
    }
    setLoadingExplain(false);
  };

  const finishQuiz = useCallback(() => {
    const finalCorrect = Object.values(answers).filter(a => a.correct).length;
    saveSession({
      subject: config.subject,
      level: config.level,
      difficulty: config.difficulty,
      total: questions.length,
      correct: finalCorrect,
      wrongQuestions,
      date: new Date().toISOString(),
    });
    setPhase('results');
  }, [answers, config, questions, wrongQuestions, saveSession]);

  const nextQuestion = () => {
    if (current + 1 >= questions.length) {
      finishQuiz();
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
      setShowExplanation(false);
      setExplanation(null);
    }
  };

  // ── Setup ─────────────────────────────────────────────────────
  if (phase === 'setup') {
    return (
      <div className="quiz-setup">
        <h2>🎯 Configure Your Quiz</h2>
        <div className="setup-grid">
          <div className="setup-group" style={{ gridColumn: '1 / -1' }}>
            <label>Subject</label>
            <select value={config.subject} onChange={e => cfg('subject', e.target.value)}>
              {SUBJECTS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="setup-group">
            <label>Level</label>
            <div className="btn-group">
              {LEVELS.map(l => (
                <button key={l} className={config.level === l ? 'active' : ''} onClick={() => cfg('level', l)}>{l}</button>
              ))}
            </div>
          </div>
          <div className="setup-group">
            <label>Difficulty</label>
            <div className="btn-group">
              {DIFFICULTIES.map(d => (
                <button key={d} className={config.difficulty === d ? 'active' : ''} onClick={() => cfg('difficulty', d)}>{d}</button>
              ))}
            </div>
          </div>
          <div className="setup-group" style={{ gridColumn: '1 / -1' }}>
            <label>Language</label>
            <div className="btn-group">
              {LANGUAGES.map(l => (
                <button key={l} className={config.language === l ? 'active' : ''} onClick={() => cfg('language', l)}>{l}</button>
              ))}
            </div>
          </div>
          <div className="setup-group" style={{ gridColumn: '1 / -1' }}>
            <label>Number of Questions: <strong>{config.num_questions}</strong></label>
            <input type="range" min={3} max={20} value={config.num_questions}
              onChange={e => cfg('num_questions', Number(e.target.value))} />
          </div>
        </div>
        <button className="btn-primary" onClick={startQuiz}>
          Start Quiz ▶
        </button>
      </div>
    );
  }

  // ── Loading ───────────────────────────────────────────────────
  if (phase === 'loading') {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p style={{ fontWeight: 700 }}>Generating {config.num_questions} questions…</p>
        <p className="loading-sub">{config.subject} · {config.level} · {config.difficulty}</p>
      </div>
    );
  }

  // ── Results ───────────────────────────────────────────────────
  if (phase === 'results') {
    const correct = Object.values(answers).filter(a => a.correct).length;
    const pct = Math.round((correct / questions.length) * 100);
    const emoji = pct >= 80 ? '🏆' : pct >= 60 ? '👍' : pct >= 40 ? '📚' : '💪';
    const scoreColor = pct >= 80 ? '#16a34a' : pct >= 60 ? '#ca8a04' : '#dc2626';
    return (
      <div className="results-screen">
        <div className="results-card">
          <div className="results-emoji">{emoji}</div>
          <h2>Quiz Complete!</h2>
          <div className="score-big" style={{ color: scoreColor }}>{pct}%</div>
          <p className="score-pct">{correct} / {questions.length} correct answers</p>
          <div className="score-bar">
            <div className="score-fill" style={{ width: `${pct}%`, background: scoreColor }} />
          </div>
          <div className="results-breakdown">
            {questions.map((q, i) => {
              const ans = answers[i];
              return ans ? (
                <div key={i} className={`result-row ${ans.correct ? 'correct' : 'wrong'}`}>
                  <span>{ans.correct ? '✅' : '❌'}</span>
                  <span className="result-q">{q.question.slice(0, 70)}{q.question.length > 70 ? '…' : ''}</span>
                  {!ans.correct && <span className="result-ans">Ans: {q.correct}</span>}
                </div>
              ) : null;
            })}
          </div>
          <div className="results-actions">
            <button className="btn-primary" onClick={() => { setPhase('setup'); setAnswers({}); }}>Try Again</button>
            <button className="btn-secondary" onClick={() => navigate('/dashboard')}>View Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Playing ───────────────────────────────────────────────────
  const q = questions[current];
  const correctCount = Object.values(answers).filter(a => a.correct).length;
  const progress = ((current) / questions.length) * 100;

  return (
    <div className="quiz-play">
      {/* Header */}
      <div className="quiz-header">
        <div className="quiz-meta">
          <span className="subject-tag">{config.subject}</span>
          <span className="level-tag">{config.level}</span>
        </div>
        <span className="quiz-progress-text">{current + 1} / {questions.length}</span>
        <span className="score-live">✅ {correctCount}</span>
      </div>

      {/* Progress bar */}
      <div className="progress-track">
        <div className="progress-done" style={{ width: `${progress}%` }} />
      </div>

      {/* Question */}
      <div className="question-card">
        <div className="q-number">Question {current + 1}</div>
        {q.marks && <span className="q-marks">{q.marks} mark{q.marks > 1 ? 's' : ''}</span>}
        <p className="q-text">{q.question}</p>
        <div className="options-grid" style={{ marginTop: '1.2rem' }}>
          {Object.entries(q.options).map(([key, val]) => {
            let cls = 'option-btn';
            if (selected) {
              if (key === q.correct) cls += ' option-correct';
              else if (key === selected && key !== q.correct) cls += ' option-wrong';
              else cls += ' option-disabled';
            }
            return (
              <button key={key} className={cls} onClick={() => handleSelect(key)} disabled={!!selected}>
                <span className="opt-key">{key}</span>
                <span className="opt-val">{val}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Post-answer actions */}
      {selected && (
        <>
          <div className={`answer-feedback ${answers[current]?.correct ? 'feedback-correct' : 'feedback-wrong'}`}>
            {answers[current]?.correct ? '✅ Correct! Well done.' : `❌ Incorrect. The correct answer is ${q.correct}: ${q.options[q.correct]}`}
          </div>

          {!showExplanation && (
            <button className="btn-explain" onClick={fetchExplanation}>💡 Explain Answer</button>
          )}

          {showExplanation && (
            <div className="explanation-box">
              {loadingExplain ? (
                <p className="explain-loading">Loading explanation…</p>
              ) : (
                <>
                  <div className="explain-section">
                    <strong>Explanation</strong>
                    <p>{explanation?.explanation}</p>
                  </div>
                  {explanation?.memory_tip && (
                    <div className="explain-section tip">
                      <strong>💡 Memory Tip</strong>
                      <p>{explanation.memory_tip}</p>
                    </div>
                  )}
                  {explanation?.related_concept && (
                    <div className="explain-section related">
                      <strong>📚 Related Concept</strong>
                      <p>{explanation.related_concept}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          <button className="btn-next" onClick={nextQuestion}>
            {current + 1 >= questions.length ? '🏁 Finish Quiz' : 'Next Question →'}
          </button>
        </>
      )}
    </div>
  );
}
