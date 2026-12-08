# VyaparMitra AI
### Your AI-powered business growth companion

VyaparMitra AI is an AI-powered business growth platform designed to help small businesses simplify marketing, understand customers, evaluate profitability and make informed business decisions from one workspace.

**Live Demo:** https://vyaparmitraai.vercel.app/  
**GitHub:** https://github.com/ispreetshergill2/VyaparMitraAI

---

## 1. The Problem

Small businesses frequently face challenges such as:

- Creating consistent and engaging marketing content.
- Reaching customers who communicate in different languages.
- Planning campaigns without dedicated marketing teams.
- Understanding customer behaviour and purchase patterns.
- Tracking profitability, costs and margins.
- Identifying practical opportunities for business growth.

Many business owners rely on disconnected tools or manual processes to manage these activities.

## 2. Our Solution

VyaparMitra AI brings business information, AI-powered marketing assistance, customer intelligence and profitability tools together in one platform.

The goal is to make useful digital business capabilities more accessible to small and growing businesses.

## 3. Core Features

### 3.1 AI Content Studio
- Generate promotional captions and marketing copy.
- Tailor content to business profiles and products.
- Choose social platforms, content types, language and tone.
- Generate campaign-ready content with calls to action and hashtags.

### 3.2 Multilingual Marketing
- Language support for English, Hindi, Kannada, Bengali and Punjabi.
- Helps businesses create content for different language communities.
- Language selection integrated into the application experience.

### 3.3 Campaign Planner
- Configure campaigns around products and services.
- Select a target platform and content type.
- Specify campaign objectives and tone.
- Generate campaign concepts and promotional copy.

### 3.4 Customer Intelligence & Loyalty
- Maintain customer records.
- Track purchase amounts and loyalty points.
- Calculate customer spending insights.
- Support repeat-purchase and customer-retention workflows.
- Generate win-back offers and manage loyalty redemption.

### 3.5 ProfitAI Intelligence
- Calculate estimated net profit.
- Evaluate revenue and product costs.
- Include discounts and additional expenses.
- Calculate profit margins and per-unit profitability.
- Provide business intelligence based on available business information.

### 3.6 GrowthPilot AI
- Generate business insights and recommendations.
- Use saved business profiles, products, customers and purchases as context.
- Help identify practical next steps.
- Support business planning and growth decisions.

---

## 4. Additional Features

Beyond the primary five capabilities, the prototype includes:

| Feature | Purpose |
|---|---|
| Business Profile | Stores business details, industry, location, audience and description |
| Products & Services | Organises business offerings and product information |
| Audience Insights | Helps understand customer groups and spending behaviour |
| Offers & Promotions | Supports promotional and loyalty workflows |
| Analytics | Presents available business and customer metrics |
| Business Strategy | Explains target customers, revenue opportunities, benefits, positioning and scalability |
| Authentication | Provides account registration and sign-in |
| Persistent Data | Uses Firebase Firestore for application data |
| Responsive UI | Provides a modern interface for the business workspace |

## 5. What Makes It Different?

VyaparMitra AI aims to connect marketing and business decision-making rather than treating them as separate activities.

Its distinguishing approach includes:

- Marketing content informed by business profile and product context.
- Multilingual content support for local audiences.
- Customer spending and loyalty workflows alongside marketing tools.
- Profitability calculations alongside AI-generated recommendations.
- A unified workspace for everyday small-business activities.

## 6. Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React

### Backend
- Python
- FastAPI

### Database & Authentication
- Firebase Authentication
- Cloud Firestore

### AI Integrations
- Groq
- OpenRouter
- Google Gemini

### Deployment
- Vercel

## 7. System Architecture

```text
User
 |
 v
React + TypeScript Frontend
 |
 +---- Firebase Authentication
 |
 +---- Firestore Database
 |
 +---- FastAPI Backend
          |
          +---- Groq
          |
          +---- OpenRouter
          |
          +---- Google Gemini
```

The frontend manages the user experience and authenticated requests. The backend handles AI-related operations and communicates with configured AI providers. Firebase provides authentication and persistent application data.

## 8. Design & User Experience

The application uses a dark teal and cyan visual identity with:

- Glassmorphism-inspired cards.
- Layered aurora-style backgrounds.
- Animated interface transitions.
- Particle-inspired visual elements.
- Responsive layouts.
- Clear navigation across business modules.

The design aims to make business tools approachable without overwhelming users.

## 9. Getting Started

### Prerequisites
- Node.js and npm
- Python 3.10+
- Firebase project
- API credentials for the AI providers you intend to use

### Clone the repository

```bash
git clone https://github.com/ispreetshergill2/VyaparMitraAI.git
cd VyaparMitraAI
```

### Frontend setup

```bash
cd frontend
npm install
```

Create a `.env` file using the Firebase configuration variables required by the application:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Start the frontend:

```bash
npm run dev
```

### Backend setup

Open another terminal:

```bash
cd backend
python -m venv venv
```

Activate the environment:

**Windows**
```bash
venv\Scripts\activate
```

**Linux / macOS**
```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure backend environment variables in `backend/.env`:

```env
FIREBASE_PROJECT_ID=
GROQ_API_KEY=
GROQ_MODEL=
OPENROUTER_API_KEY=
OPENROUTER_MODEL=
OPENROUTER_MARKET_MODEL=
GEMINI_API_KEY=
GEMINI_MODEL=
GEMINI_AUDIO_MODEL=
```

Start FastAPI:

```bash
uvicorn app.main:app --reload
```

Run this command from the `backend` directory.

Never commit `.env` files or expose API credentials in source code.

## 10. Project Structure

```text
VyaparMitraAI/
|
+-- frontend/
|   +-- src/
|       +-- components/
|       +-- context/
|       +-- pages/
|       +-- services/
|       +-- App.tsx
|
+-- backend/
|   +-- app/
|       +-- services/
|       +-- main.py
|   +-- requirements.txt
|
+-- .github/
+-- .gitignore
+-- README.md
```

## 11. Current Prototype Scope

The deployed prototype demonstrates the application's main workflows, including business onboarding, AI content generation, customer and loyalty management, profitability calculations and AI-assisted business insights.

Some outputs depend on the configured AI provider, available business records and environment configuration. Generated recommendations should be reviewed by the business owner before implementation.

## 12. Future Scope

Potential future improvements include:

- Direct WhatsApp Business integration.
- Social media publishing and campaign scheduling.
- More regional languages.
- Advanced sales forecasting.
- Real-time campaign performance integrations.
- Business-specific AI agents.
- Advanced inventory and accounting integrations.
- More detailed customer-retention analytics.

## 13. Hackathon Context

Built as a prototype during **PromptWars × Arise & Shine**.

The project was developed in response to the hackathon problem statement, with the objective of turning the proposed solution into an interactive full-stack prototype.

## 14. Acknowledgements

Thanks to **Adil Khan**, the session speaker, and **Immanuel**, the overall hackathon lead, for the learning opportunity and event experience.

---

**VyaparMitra AI — Helping small businesses think smarter, market better and grow with AI.**
