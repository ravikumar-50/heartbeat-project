# 💖 Heartbeat - Couples Engagement SaaS

A full-stack SaaS application that helps couples stay emotionally connected through AI-powered adaptive daily activities.

## 🌟 Features

### ✅ Bronze Level
- ✨ User registration & authentication with JWT
- 🤝 Partner connection via unique invite codes
- 📝 Personalized onboarding questionnaire

### ✅ Silver Level
- 📅 Daily AI-generated couple tasks
- 🎯 Task history tracking
- 💡 Emotionally meaningful activities

### ✅ Gold Level
- 💬 Feedback collection after task completion
- 📊 Sentiment analysis on text responses
- 🔄 Adaptive task generation based on feedback patterns

### ✅ Platinum Level
- 🤖 Gemini AI-powered intent understanding
- 🧠 Intelligent personalization
- 📈 Dynamic task adjustment based on:
  - User engagement levels
  - Emotional sentiment trends
  - Communication styles
  - Comfort levels

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15 (Pages Router)
- **Language**: TypeScript
- **Styling**: Vanilla CSS with custom design system
- **HTTP Client**: Axios
- **Deployment**: Vercel

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with bcrypt password hashing
- **AI**: Google Gemini API (gemini-pro)
- **Deployment**: Render

### Development Tools
- TypeScript 5.7+
- Nodemon for hot-reload
- Environment-based configuration

## 📁 Project Structure

```
couples-engagement-saas/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts          # MongoDB connection
│   │   ├── models/
│   │   │   ├── User.ts              # User schema with auth
│   │   │   ├── Couple.ts            # Couple relationship
│   │   │   ├── Onboarding.ts        # User preferences
│   │   │   ├── Task.ts              # Daily tasks
│   │   │   └── Feedback.ts          # Task feedback
│   │   ├── routes/
│   │   │   ├── auth.ts              # Authentication endpoints
│   │   │   ├── couple.ts            # Partner connection
│   │   │   ├── onboarding.ts        # Onboarding API
│   │   │   ├── tasks.ts             # Task management
│   │   │   └── feedback.ts          # Feedback collection
│   │   ├── middleware/
│   │   │   ├── auth.ts              # JWT verification
│   │   │   └── validation.ts        # Request validation
│   │   ├── services/
│   │   │   ├── geminiService.ts     # AI integration
│   │   │   └── taskGenerator.ts     # Task generation logic
│   │   └── server.ts                # Express app entry
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── index.tsx            # Landing page
│   │   │   ├── auth/
│   │   │   │   ├── signup.tsx       # Registration
│   │   │   │   └── login.tsx        # Login
│   │   │   ├── connect.tsx          # Partner connection
│   │   │   ├── onboarding.tsx       # Multi-step onboarding
│   │   │   ├── dashboard.tsx        # Main dashboard
│   │   │   └── feedback.tsx         # Feedback form
│   │   ├── lib/
│   │   │   └── api.ts               # API client
│   │   └── styles/
│   │       └── globals.css          # Design system
│   ├── package.json
│   ├── tsconfig.json
│   └── next.config.js
│
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+ installed
- MongoDB installed locally OR MongoDB Atlas account
- Gemini API key (get from [Google AI Studio](https://makersuite.google.com/app/apikey))

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd couples-engagement-saas
```

### 2. Backend Setup

```bash
cd backend
npm install
```

**Configure Environment Variables:**

Create a `.env` file in the `backend` directory:

```env
NODE_ENV=development
PORT=5000

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/couples-engagement
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/couples-engagement

# JWT Secret (change in production!)
JWT_SECRET=your-super-secret-jwt-key-change-this

# Gemini API Key
GEMINI_API_KEY=your-gemini-api-key-here

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000
```

**Start the Backend:**

```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install
```

**Configure Environment Variables:**

Create a `.env.local` file in the `frontend` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

**Start the Frontend:**

```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## 🎯 Usage Guide

### 1. Create Account
- Visit `http://localhost:3000`
- Click "Start Your Journey"
- Fill in name, email, and password

### 2. Connect with Partner
- **Option A**: Generate an invite code and share with your partner
- **Option B**: Enter your partner's invite code to connect

### 3. Complete Onboarding
Both partners complete a 3-step questionnaire:
- Communication style
- Emotional needs
- Comfort level with emotional depth

### 4. Daily Tasks
- View your daily AI-generated task on the dashboard
- Complete the task together
- Submit feedback about your experience

### 5. Adaptive Learning
The AI learns from your feedback:
- More positive feedback → deeper, more meaningful tasks
- Negative sentiment → lighter, reassurance-focused tasks
- Low engagement → simpler, playful activities

## 🤖 AI Task Generation Logic

### Context Collection
1. **Onboarding Data**: Communication styles, emotional needs, comfort levels
2. **Feedback History**: Last 7 days of task feedback
3. **Task History**: Last 14 days of completed tasks
4. **Engagement Metrics**: Completion rate, satisfaction scores

### Intensity Determination
```typescript
Low Engagement → Low Intensity (🌱 Light & Playful)
Negative Sentiment → Medium Intensity (🌿 Reassurance)
High Engagement + Positive → High Intensity (🌳 Deep & Vulnerable)
```

### Gemini Prompt Structure
```
You are an AI relationship coach. Generate ONE daily task.

Context:
- Partner preferences
- Recent feedback patterns
- Engagement level

Requirements:
- Appropriate intensity
- Avoid repetition
- Emotionally meaningful
```

### Fallback Tasks
If Gemini API is unavailable, the system uses curated fallback tasks:
- **Low**: Gratitude Ping, Memory Spark
- **Medium**: Emotion Decoder, Love Language Match
- **High**: Unspoken Needs, Repair Moment

## 📊 Database Schema

### User
```typescript
{
  name: string
  email: string (unique)
  password: string (hashed)
  partnerId: ObjectId | null
  coupleId: ObjectId | null
  onboardingCompleted: boolean
}
```

### Couple
```typescript
{
  partner1: ObjectId
  partner2: ObjectId | null
  inviteCode: string (unique)
  status: 'pending' | 'active'
}
```

### Task
```typescript
{
  coupleId: ObjectId
  taskTitle: string
  taskDescription: string
  emotionalGoal: string
  intensityLevel: 'low' | 'medium' | 'high'
  taskCategory: string
  status: 'active' | 'completed' | 'skipped'
}
```

### Feedback
```typescript
{
  userId: ObjectId
  taskId: ObjectId
  emotionFelt: string
  satisfactionLevel: 1-5
  textResponse: string
  sentiment: 'positive' | 'neutral' | 'negative'
}
```

## 🌐 Deployment

### Backend (Render)

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Configure:
   - **Build Command**: `cd backend && npm install && npm run build`
   - **Start Command**: `cd backend && npm start`
4. Add environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-mongodb-atlas-uri>`
   - `JWT_SECRET=<strong-secret>`
   - `GEMINI_API_KEY=<your-key>`
   - `FRONTEND_URL=<your-vercel-url>`

### Frontend (Vercel)

1. Install Vercel CLI: `npm i -g vercel`
2. Deploy:
   ```bash
   cd frontend
   vercel
   ```
3. Add environment variable:
   - `NEXT_PUBLIC_API_URL=<your-render-backend-url>/api`

### MongoDB Atlas Setup

1. Create free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create database user
3. Whitelist IP addresses (0.0.0.0/0 for development)
4. Copy connection string to `MONGODB_URI`

## 🧪 Testing

### Test Authentication
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

### Test Task Generation
Requires: Authenticated user, completed onboarding, active couple
```bash
curl -X GET http://localhost:5000/api/tasks/daily \
  -H "Authorization: Bearer <your-jwt-token>"
```

## 🎨 Design System

### Color Palette
- **Primary**: Romantic red (#E63946)
- **Secondary**: Calm blue-green (#A8DADC)
- **Accent**: Warm cream (#F1FAEE)
- **Background**: Soft white (#FAFCFD)

### Typography
- **Display**: Playfair Display (serif)
- **Body**: Inter (sans-serif)

### Animations
- Fade-in on page load
- Slide-up for cards
- Pulse for loading states
- Smooth transitions (250ms)

## 🔒 Security Features

- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT-based authentication
- ✅ Protected API routes
- ✅ Input validation with express-validator
- ✅ CORS configuration
- ✅ Environment variable protection

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Couples
- `POST /api/couple/create-invite` - Generate invite code (protected)
- `POST /api/couple/accept-invite` - Join couple (protected)
- `GET /api/couple/status` - Get couple info (protected)

### Onboarding
- `POST /api/onboarding/submit` - Submit preferences (protected)
- `GET /api/onboarding/status` - Check completion (protected)

### Tasks
- `GET /api/tasks/daily` - Get today's task (protected)
- `POST /api/tasks/generate` - Generate new task (protected)
- `POST /api/tasks/:id/complete` - Mark complete (protected)
- `GET /api/tasks/history` - Get task history (protected)

### Feedback
- `POST /api/feedback/submit` - Submit feedback (protected)
- `GET /api/feedback/history` - Get feedback history (protected)

## 🤝 Contributing

This is a complete implementation meeting all Bronze → Platinum criteria. Future enhancements could include:

- Individual mood check-ins
- Relationship progress visualization
- Push notifications
- Task intensity customization
- Multi-language support

## 📄 License

MIT License - feel free to use for personal or educational purposes.

## 💖 Built With Love

Created to help couples build deeper emotional connections, one day at a time.

---

**Happy connecting! 💕**
