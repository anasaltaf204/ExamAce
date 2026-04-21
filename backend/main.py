from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import os, json, re

from dotenv import load_dotenv
load_dotenv()

import httpx

app = FastAPI(title="ExamAce Pakistan API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "llama-3.1-8b-instant"

class QuizRequest(BaseModel):
    subject: str
    topic: Optional[str] = None
    level: str = "Matric"
    difficulty: str = "Medium"
    num_questions: int = 5
    language: str = "English"

class ExplainRequest(BaseModel):
    question: str
    answer: str
    subject: str
    language: str = "English"

class WeakAreaRequest(BaseModel):
    subject: str
    wrong_questions: List[str]
    language: str = "English"

class AnswerCheck(BaseModel):
    question: str
    correct_answer: str
    user_answer: str
    subject: str
    language: str = "English"

SUBJECT_TOPICS = {
    "Physics":          ["Kinematics", "Force & Motion", "Work & Energy", "Waves", "Optics", "Electricity", "Magnetism", "Modern Physics"],
    "Chemistry":        ["Atomic Structure", "Periodic Table", "Chemical Bonding", "Acids & Bases", "Organic Chemistry", "Electrochemistry"],
    "Biology":          ["Cell Biology", "Genetics", "Evolution", "Human Physiology", "Plant Biology", "Ecology"],
    "Mathematics":      ["Algebra", "Trigonometry", "Calculus", "Statistics", "Geometry", "Linear Programming"],
    "Pakistan Studies": ["Geography of Pakistan", "History of Pakistan", "Constitution", "Economy", "Foreign Policy"],
    "Urdu":             ["Grammar", "Poetry", "Prose", "Comprehension", "Essay Writing", "Classical Literature"],
    "English":          ["Grammar", "Comprehension", "Essay", "Vocabulary", "Letter Writing", "Precis Writing"],
    "Islamiyat":        ["Quran", "Hadith", "Fiqh", "Islamic History", "Seerat-un-Nabi"],
    "Computer Science": ["Programming", "Data Structures", "Networking", "Databases", "Operating Systems"],
    "Economics":        ["Micro Economics", "Macro Economics", "Development Economics", "International Trade"],
}

def groq_chat(prompt: str, max_tokens: int = 2000) -> str:
    if not GROQ_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="GROQ_API_KEY not set. Get a free key at https://console.groq.com and add it to your .env file."
        )
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; ExamAcePK/1.0)",
        "Accept": "application/json",
    }
    payload = {
        "model": GROQ_MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": max_tokens,
        "temperature": 0.7,
    }
    try:
        with httpx.Client(timeout=60) as client:
            resp = client.post(GROQ_URL, json=payload, headers=headers)
            if resp.status_code != 200:
                raise HTTPException(status_code=502, detail=f"Groq API error {resp.status_code}: {resp.text[:400]}")
            data = resp.json()
            return data["choices"][0]["message"]["content"]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Groq call failed: {str(e)}")

def clean_json(text: str) -> str:
    text = text.strip()
    match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if match:
        return match.group(1).strip()
    for open_ch, close_ch in (("[", "]"), ("{", "}")):
        start = text.find(open_ch)
        if start == -1:
            continue
        depth = 0
        in_string = False
        escape_next = False
        for i, ch in enumerate(text[start:], start):
            if escape_next:
                escape_next = False
                continue
            if ch == "\\" and in_string:
                escape_next = True
                continue
            if ch == '"':
                in_string = not in_string
                continue
            if in_string:
                continue
            if ch == open_ch:
                depth += 1
            elif ch == close_ch:
                depth -= 1
                if depth == 0:
                    return text[start:i + 1]
    return text

@app.get("/")
def root():
    return {"message": "ExamAce Pakistan API running (Groq - 100% free)"}

@app.get("/subjects")
def get_subjects():
    return {"subjects": list(SUBJECT_TOPICS.keys())}

@app.get("/topics/{subject}")
def get_topics(subject: str):
    return {"topics": SUBJECT_TOPICS.get(subject, [])}

@app.post("/generate-quiz")
def generate_quiz(req: QuizRequest):
    lang_instruction = {
        "Urdu":      "Respond entirely in Urdu script. All questions and options must be in Urdu.",
        "Bilingual": "Write each question in both English and Urdu. Options in English with Urdu in brackets.",
        "English":   "Respond in English.",
    }.get(req.language, "Respond in English.")
    topic_str = f"Topic: {req.topic}" if req.topic else "Cover important topics from the full syllabus"
    prompt = f"""You are an expert Pakistani curriculum teacher for {req.level} level board exams.
{lang_instruction}

Generate exactly {req.num_questions} multiple-choice questions for:
Subject: {req.subject}
{topic_str}
Level: {req.level} (Pakistani Board Examination style - Federal Board / Punjab Board / Sindh Board)
Difficulty: {req.difficulty}

Return ONLY a raw JSON array. No explanation, no markdown fences, no extra text before or after.

[
  {{
    "id": 1,
    "question": "Question text here",
    "options": {{"A": "Option A", "B": "Option B", "C": "Option C", "D": "Option D"}},
    "correct": "A",
    "topic": "Sub-topic name",
    "marks": 1
  }}
]"""
    raw = groq_chat(prompt, max_tokens=2000)
    try:
        questions = json.loads(clean_json(raw))
        if not isinstance(questions, list):
            raise ValueError("Expected a JSON array")
        return {"questions": questions, "subject": req.subject, "level": req.level}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not parse quiz: {str(e)}. Raw: {raw[:300]}")

@app.post("/explain-answer")
def explain_answer(req: ExplainRequest):
    lang_instruction = {
        "Urdu":      "Explain in Urdu script. Keep it simple for a Pakistani student.",
        "Bilingual": "Explain in both English and Urdu.",
        "English":   "Explain in clear simple English.",
    }.get(req.language, "Explain in English.")
    prompt = f"""You are a helpful Pakistani board exam tutor.
{lang_instruction}

Question: {req.question}
Correct Answer: {req.answer}
Subject: {req.subject}

Return ONLY raw JSON (no markdown fences, no extra text):
{{"explanation": "2-3 sentence explanation of why this is correct", "memory_tip": "A short trick to remember this", "related_concept": "One related topic from Pakistani board syllabus"}}"""
    raw = groq_chat(prompt, max_tokens=500)
    try:
        return json.loads(clean_json(raw))
    except Exception:
        return {"explanation": raw, "memory_tip": "", "related_concept": ""}

@app.post("/weak-areas")
def analyze_weak_areas(req: WeakAreaRequest):
    lang_instruction = {
        "Urdu":      "Respond in Urdu.",
        "Bilingual": "Respond in both English and Urdu.",
        "English":   "Respond in English.",
    }.get(req.language, "Respond in English.")
    questions_text = "\n".join(f"- {q}" for q in req.wrong_questions[:10])
    prompt = f"""You are a Pakistani board exam expert analyzing a student's weak areas.
{lang_instruction}

Subject: {req.subject}
Questions the student got wrong:
{questions_text}

Return ONLY raw JSON (no markdown fences):
{{
  "weak_topics": ["topic1", "topic2", "topic3"],
  "study_plan": "A brief 3-day study plan to fix these weak areas",
  "recommended_chapters": ["chapter1", "chapter2"],
  "practice_tip": "One specific exam technique tip for Pakistani boards"
}}"""
    raw = groq_chat(prompt, max_tokens=600)
    try:
        return json.loads(clean_json(raw))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Parse error: {str(e)}")

@app.post("/check-answer")
def check_answer(req: AnswerCheck):
    is_correct = req.user_answer.strip().upper() == req.correct_answer.strip().upper()
    return {"is_correct": is_correct, "correct_answer": req.correct_answer}
