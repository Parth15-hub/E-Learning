# E-Learning Platform / LMS

Full-stack LMS project with React frontend, Node/Express backend, MongoDB database, JWT authentication, course enrollment, lesson progress tracking, admin course management, and automated onboarding workflow.

## Folder Structure

```text
E-Learning Platform/
├── Frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── index.js
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
└── Backend/
    ├── server.js
    ├── config/db.js
    ├── models/
    ├── routes/
    ├── middleware/
    ├── utils/seed.js
    ├── .env.example
    └── package.json
```

## Run Backend

```bash
cd Backend
npm install
copy .env.example .env
npm run dev
```

Backend runs on `http://localhost:5000`.

To insert sample courses and admin user:

```bash
npm run seed
```

Default seeded admin:

```text
Email: admin@educraft.com
Password: admin123
```

## Run Frontend

```bash
cd Frontend
npm install
npm start
```

Frontend runs on `http://localhost:3000`.

## Important Environment Variables

Backend `.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/elearning_lms
JWT_SECRET=change_this_secret_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

For deployment, set `REACT_APP_API_URL` in frontend environment variables, for example:

```env
REACT_APP_API_URL=https://your-backend.onrender.com/api
```
