import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
})

export const getSubjects = () => API.get('/subjects')
export const getTopics = (subject) => API.get(`/topics/${encodeURIComponent(subject)}`)
export const generateQuiz = (data) => API.post('/generate-quiz', data)
export const explainAnswer = (data) => API.post('/explain-answer', data)
export const analyzeWeakAreas = (data) => API.post('/weak-areas', data)
