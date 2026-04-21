import React, { createContext, useContext, useState, useEffect } from 'react';

const SessionContext = createContext();

export function SessionProvider({ children }) {
  const [sessions, setSessions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('examace_sessions') || '[]'); }
    catch { return []; }
  });

  const [weakAreas, setWeakAreas] = useState(() => {
    try { return JSON.parse(localStorage.getItem('examace_weak') || '{}'); }
    catch { return {}; }
  });

  useEffect(() => {
    localStorage.setItem('examace_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('examace_weak', JSON.stringify(weakAreas));
  }, [weakAreas]);

  const saveSession = (session) => {
    const newSession = { ...session, date: new Date().toISOString(), id: Date.now() };
    setSessions(prev => [newSession, ...prev].slice(0, 50));

    // Track weak areas
    if (session.wrongQuestions?.length > 0) {
      setWeakAreas(prev => {
        const subjectWeak = prev[session.subject] || [];
        const combined = [...subjectWeak, ...session.wrongQuestions].slice(-20);
        return { ...prev, [session.subject]: combined };
      });
    }
  };

  const getStats = () => {
    const totalQuizzes = sessions.length;
    const totalQuestions = sessions.reduce((a, s) => a + (s.total || 0), 0);
    const totalCorrect = sessions.reduce((a, s) => a + (s.correct || 0), 0);
    const avgScore = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

    const bySubject = {};
    sessions.forEach(s => {
      if (!bySubject[s.subject]) bySubject[s.subject] = { quizzes: 0, correct: 0, total: 0 };
      bySubject[s.subject].quizzes++;
      bySubject[s.subject].correct += s.correct || 0;
      bySubject[s.subject].total += s.total || 0;
    });

    return { totalQuizzes, totalQuestions, totalCorrect, avgScore, bySubject };
  };

  return (
    <SessionContext.Provider value={{ sessions, weakAreas, saveSession, getStats }}>
      {children}
    </SessionContext.Provider>
  );
}

export const useSession = () => useContext(SessionContext);