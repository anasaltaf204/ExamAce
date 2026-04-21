# ExamAce Pakistan — AI Quiz & Study Buddy

AI-powered quiz platform for Matric, FSC, and CSS students.
Generates personalized quizzes based on Pakistani board past paper patterns.
Explains answers in Urdu & English. Tracks weak areas.

100% FREE — Uses Groq API (free tier: 14,400 requests/day, no credit card needed).

---

## Features

- 10 subjects: Physics, Chemistry, Biology, Math, Pakistan Studies, Urdu, English, Islamiyat, Computer Science, Economics
- Three exam levels: Matric, FSC, CSS
- Past paper style questions (Federal/Punjab/Sindh Board)
- Bilingual explanations: English, Urdu, or Bilingual
- AI weak area analysis with personalized study plans
- Progress dashboard with per-subject tracking
- Fully offline-ready frontend (localStorage)

---

## Project Structure

```
examace/
├── backend/
│   ├── main.py             FastAPI app (uses Groq API — free)
│   ├── requirements.txt
│   ├── Procfile            Railway deployment
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.js / App.css
    │   ├── api.js
    │   ├── context/SessionContext.js
    │   └── pages/
    │       ├── Home.js
    │       ├── Quiz.js
    │       └── Dashboard.js
    ├── public/index.html
    ├── vercel.json          Vercel deployment
    └── package.json
```

---

## Step 1 — Get Your Free Groq API Key

1. Go to https://console.groq.com
2. Sign up (email only, no credit card)
3. Click API Keys → Create API Key
4. Copy the key — it starts with gsk_...

Free tier gives you 14,400 requests per day which is more than enough.

---

## Step 2 — Run the Backend

```bash
cd examace/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies (lightweight — no heavy ML libs needed)
pip install -r requirements.txt

# Add your Groq key
cp .env.example .env
# Open .env and set: GROQ_API_KEY=gsk_your_key_here

# Start the server
uvicorn main:app --reload --port 8000
```

Test it: http://localhost:8000/docs

---

## Step 3 — Run the Frontend

```bash
cd examace/frontend
npm install
npm start
```

Opens at: http://localhost:3000

---

## Free Deployment

### Backend → Railway (free tier)

1. Push the backend/ folder to a GitHub repo
2. Go to https://railway.app → New Project → Deploy from GitHub
3. Add environment variable: GROQ_API_KEY = your key
4. Railway reads the Procfile and deploys automatically
5. Copy your public Railway URL (e.g. https://examace.up.railway.app)

### Frontend → Vercel (free forever)

1. Push the frontend/ folder to a GitHub repo (or same repo)
2. Go to https://vercel.com → New Project → Import from GitHub
3. Set root directory to frontend/
4. Add environment variable: REACT_APP_API_URL = your Railway URL
5. Deploy!

---

## API Endpoints

| Method | Endpoint           | Description                  |
|--------|--------------------|------------------------------|
| GET    | /subjects          | List all subjects            |
| GET    | /topics/{subject}  | Get topics for a subject     |
| POST   | /generate-quiz     | Generate MCQ quiz            |
| POST   | /explain-answer    | AI explanation of an answer  |
| POST   | /weak-areas        | Analyze weak topics          |
| POST   | /check-answer      | Check if answer is correct   |

---

## Cost Breakdown

| Service       | Plan        | Cost      |
|---------------|-------------|-----------|
| Groq API      | Free tier   | PKR 0     |
| Railway       | Free tier   | PKR 0     |
| Vercel        | Free        | PKR 0     |
| React         | Open source | PKR 0     |
| FastAPI       | Open source | PKR 0     |

Total: PKR 0 / month

---

Made for Pakistani students — Matric se CSS tak, ExamAce ke saath!
