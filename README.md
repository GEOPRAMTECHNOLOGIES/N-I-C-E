# 🗺️ Geopram — Professional Geospatial Services Platform

Full-stack service ordering platform with M-Pesa STK Push integration, admin dashboard, and transaction management.

## Tech Stack

- **Frontend**: React 18 + Vite + React Router
- **Backend**: Node.js + Express
- **Database**: MongoDB Atlas (Mongoose)
- **Payments**: Safaricom M-Pesa Daraja API (STK Push)
- **Auth**: JWT
- **Deploy**: Vercel

---

## 🚀 Deploy to Vercel (Step by Step)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Geopram platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/geopram.git
git push -u origin main
```

### 2. Deploy Backend to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repository
3. Set **Root Directory** to `backend`
4. Add these **Environment Variables** in Vercel dashboard:

```
MONGO_URI=mongodb+srv://geopramtech_db_user:bZZA50KjO6AT1382@cluster0.58midep.mongodb.net/?appName=Cluster0
JWT_SECRET=d44d56ec39e2c8d400dafd94da658dce5e8f5d87d04883250c642e00781
ADMIN_EMAIL=celestaki018@gmail.com
ADMIN_PASSWORD=kim@7222
MPESA_CONSUMER_KEY=zy6Tc09PA8eteY3Mf5zOFgnPGmYJnCpJVdbF3ZeG
MPESA_CONSUMER_SECRET=KZ7pRIGv7y0FrdPThgVxxrvXHQhX8kHkj7XtRZLSKQxgMzA1RleT
MPESA_SHORTCODE=4574727
MPESA_TILL_NUMBER=5367886
MPESA_PASSKEY=9d09b38cbf40d3dc7bb1b627954fdc4b7273353279209905e96ce031
MPESA_CALLBACK_URL=https://YOUR_BACKEND_URL.vercel.app/api/payments/callback
NODE_ENV=production
```

5. Deploy → copy your backend URL (e.g. `https://geopram-api.vercel.app`)
6. Update `MPESA_CALLBACK_URL` with your actual backend URL

### 3. Deploy Frontend to Vercel

1. New Project → same repo, **Root Directory**: `frontend`
2. Add environment variable:
```
VITE_API_URL=https://YOUR_BACKEND_URL.vercel.app/api
```
3. Deploy → your frontend is live!

---

## 🛠️ Local Development

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### Setup

```bash
# Install all dependencies
npm run install:all

# Backend setup
cd backend
cp .env.example .env
# Edit .env with your values
cd ..

# Frontend setup
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api
cd ..

# Run both together
npm run dev
```

### Backend runs on: `http://localhost:5000`
### Frontend runs on: `http://localhost:5173`

---

## 📡 API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/login` | — | Admin login |
| GET | `/api/services` | — | List active services |
| GET | `/api/services/all` | Admin | All services |
| POST | `/api/services` | Admin | Create service |
| PUT | `/api/services/:id` | Admin | Update service |
| DELETE | `/api/services/:id` | Admin | Remove service |
| POST | `/api/payments/initiate` | — | Start M-Pesa STK push |
| POST | `/api/payments/callback` | — | M-Pesa callback |
| GET | `/api/payments/status/:ref` | — | Check payment status |
| GET | `/api/payments/transactions` | Admin | All transactions |
| GET | `/api/health` | — | Health check |

---

## 🏦 M-Pesa Integration

The app uses **Safaricom Daraja API** (production). Flow:
1. User submits order form
2. Backend sends STK Push to user's phone
3. User enters M-Pesa PIN
4. Safaricom calls `/api/payments/callback`
5. Frontend polls `/api/payments/status/:ref` every 3 seconds
6. Success popup shown when confirmed

---

## 👤 Admin Access

URL: `/admin/login`
- Email: `celestaki018@gmail.com`
- Password: `kim@7222`

---

## 📁 Project Structure

```
geopram/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── middleware/auth.js     # JWT middleware
│   ├── models/
│   │   ├── Service.js         # Service schema
│   │   └── Transaction.js     # Transaction schema
│   ├── routes/
│   │   ├── auth.js            # Login/verify
│   │   ├── services.js        # CRUD services
│   │   └── payments.js        # M-Pesa + transactions
│   ├── server.js              # Express entry
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── UI.jsx         # Reusable components
│   │   │   └── OrderModal.jsx # Payment flow
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   └── AdminDashboard.jsx
│   │   └── utils/api.js       # Axios config
│   └── .env.example
├── vercel.json
└── README.md
```
