# QuizMaster - Online Test Platform

QuizMaster is a full-stack MERN application where users can attempt timed quizzes, review detailed results, and track progress, while admins can create and manage quizzes and questions.

URL_LINK FOR THIS REPOSITARY: https://quizmaster-dun.vercel.app/

## Tech Stack

- Frontend: React, Vite, React Router, Tailwind CSS, Axios
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, Nodemailer
- Features: authentication, role-based access, timed quiz attempts, attempt history, leaderboard, category and difficulty support, dark mode, profile management, and contact form email delivery
- GATE PYQs: year-wise and subject-wise filters, dedicated timer flow, explanations, accuracy percentage, and GATE leaderboard

## Folder Structure

```text
QuizMaster/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── utils/
│   └── .env.example
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seeders/
│   │   └── utils/
│   └── .env.example
└── README.md
```

## Core Features

- User registration and login with JWT authentication
- Role-based authorization for `user` and `admin`
- User profile page with editable name, email, and profile image
- Contact page that sends messages through the backend email service
- Home page listing quizzes with category, difficulty, and search filters
- Dedicated GATE PYQs page with year, subject, and difficulty filters
- Quiz attempt page with:
  - timer
  - one question at a time
  - previous and next navigation
  - auto-submit when time ends
- GATE result review with explanations for each question
- Result page with score, answer review, and correct answers
- User dashboard with attempt history and performance stats
- Admin dashboard for quiz creation, question management, and leaderboard viewing
- Optional attempt prevention enabled by default for one attempt per user per quiz
- Dark mode toggle
- Leaderboard support

## Backend API Overview

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Quizzes

- `GET /api/quizzes`
- `GET /api/quizzes/leaderboard`
- `GET /api/quizzes/:id/leaderboard`
- `GET /api/quizzes/:id/attempt`
- `GET /api/quizzes/admin/all`
- `GET /api/quizzes/:id`
- `POST /api/quizzes`
- `PUT /api/quizzes/:id`
- `DELETE /api/quizzes/:id`

### GATE PYQs

- `GET /api/gate-quizzes`
- `GET /api/gate-quizzes/leaderboard`
- `GET /api/gate-quizzes/:quizId`
- `GET /api/gate-quizzes/questions/:quizId`
- `POST /api/gate-quizzes/submit-gate-quiz`
- `GET /api/gate-quizzes/attempts/:attemptId`

### Questions

- `POST /api/questions/:quizId`
- `PUT /api/questions/:id`
- `DELETE /api/questions/:id`

### Attempts

- `POST /api/attempts`
- `GET /api/attempts/:id`

### Users

- `GET /api/users/history`

### User Profile

- `GET /api/user/profile`
- `PUT /api/user/profile`

### Contact

- `POST /api/contact`

## Setup Instructions

### 1. Install dependencies

```bash
cd /Users/singhvivek2103/Documents/Test\ Website/server
npm install

cd /Users/singhvivek2103/Documents/Test\ Website/client
npm install
```

### 2. Configure environment variables

Copy the example files and update values as needed:

```bash
cp /Users/singhvivek2103/Documents/Test\ Website/server/.env.example /Users/singhvivek2103/Documents/Test\ Website/server/.env
cp /Users/singhvivek2103/Documents/Test\ Website/client/.env.example /Users/singhvivek2103/Documents/Test\ Website/client/.env
```

### 3. Start MongoDB

Use a local MongoDB instance or MongoDB Atlas and place the connection string in `server/.env`.

### 4. Seed sample data

```bash
cd /Users/singhvivek2103/Documents/Test\ Website/server
npm run seed
```

Seeded demo accounts:

- Admin: `admin@quizmaster.com` / `Admin123!`
- User: `user@quizmaster.com` / `User123!`

Seeded GATE PYQ sets:

- `GATE 2024 - Computer Networks`
- `GATE 2023 - Computer Networks`
- `GATE 2024 - Operating Systems`
- `GATE 2023 - Operating Systems`
- `GATE 2024 - DBMS`
- `GATE 2023 - DBMS`

### 5. Run the app

Backend:

```bash
cd /Users/singhvivek2103/Documents/Test\ Website/server
npm run dev
```

Frontend:

```bash
cd /Users/singhvivek2103/Documents/Test\ Website/client
npm run dev
```

### 6. Open the app

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend health check: [http://localhost:5001/api/health](http://localhost:5001/api/health)

## Environment Variables

### Server `.env`

```env
PORT=5001
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/quizmaster
JWT_SECRET=replace_with_a_strong_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password
CONTACT_RECEIVER_EMAIL=vk2103singh@gmail.com
```

### Client `.env`

```env
VITE_API_URL=http://localhost:5001/api
```

## Notes

- Public registration creates regular users only.
- Admins are expected to be provisioned through seeded data or manual database setup.
- The current flow prevents multiple attempts for the same user on the same quiz.
- GATE PYQs are stored separately with their own quiz, question, attempt, and leaderboard flow.
- Profile images are stored as a simple Base64/data URL string for beginner-friendly local development.
- For Gmail delivery, create an App Password and use it in `SMTP_PASS`.
- You can extend the admin dashboard further with quiz editing, analytics charts, and richer moderation tools.
