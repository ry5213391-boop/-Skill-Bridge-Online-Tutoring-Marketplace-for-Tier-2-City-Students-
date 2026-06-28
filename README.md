# Skill Bridge - Online Tutoring Marketplace for Tier-2 City Students

Skill Bridge is a complete, production-ready MERN Stack tutoring marketplace tailored specifically for students in Indian Tier-2 and Tier-3 cities. It matches students with qualified neighborhood mentors for JEE, NEET, school boards, government exams, and coding lessons starting at budget rates.

---

## 🚀 Key Features

* **Advanced Tutor Search:** Filter by subject, price range, city (Lucknow, Patna, Ranchi, Jaipur), ratings, and language filters.
* **Slot-Based Booking & Calendar:** Interactive slot calendars let students schedule lessons based on active tutor availability.
* **Simulated Wallet & Checkout:** Credit-based wallet system allowing quick checkouts, full refunds on cancellations, and balance top-ups.
* **Real-Time Communication:** In-app messaging engine with Socket.io supporting read status, typing notifications, and live notification counts.
* **Role-Based Dashboards:**
  * **Students:** Manage lessons, wallet funds, saved tutors, and message drawers.
  * **Tutors:** Dashboard analytics, edit availability slots, upload credentials for verification, and consult student history.
  * **Admin:** Auditor tool to verify degrees/resumes, approve/reject public listings, toggle user suspension, and review transaction logs.
* **Pre-seeded Dataset:** Contains mock students, tutors, reviews, and test messages for immediate out-of-the-box exploration.

---

## 🛠️ Tech Stack

* **Frontend:** React 19, Vite, Tailwind CSS, Lucide Icons, Axios, React Router, React Hot Toast
* **Backend:** Node.js, Express, MongoDB, Mongoose, Socket.io, JWT Authentication, Bcrypt
* **Database:** MongoDB Atlas (or local MongoDB fallback)

---

## 📁 Repository Structure

```
skill-bridge/
├── server/
│   ├── src/
│   │   ├── config/          # DB connection & Socket bindings
│   │   ├── controllers/     # Auth, booking, messaging, and admin operations
│   │   ├── middleware/      # JWT auth guard, rate limit
│   │   ├── models/          # Mongoose Schemas (User, Student, Tutor, Booking, Payment, Message)
│   │   ├── routes/          # Express route bindings
│   │   └── utils/           # Database seeding scripts
│   ├── .env.example
│   └── package.json
└── client/
    ├── src/
    │   ├── components/      # Navbar, Footer
    │   ├── context/         # AuthContext, SocketContext
    │   ├── pages/           # Landing, Search, Profile, Dashboards, Auth
    │   ├── index.css        # Stylesheet & Glassmorphic variables
    │   └── App.jsx          # Route configuration
    ├── package.json
    └── tailwind.config.js
```

---

## ⚙️ Environment Variables

### Backend Configuration (`server/.env`)
Create a `.env` file in the `server` directory:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/skillbridge
JWT_SECRET=super_secret_jwt_key_skill_bridge_2026
JWT_REFRESH_SECRET=super_secret_jwt_refresh_key_skill_bridge_2026
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

---

## ⚡ Setup & Run Instructions

### 1. Install Dependencies
Run from the workspace root directory:
```bash
# Install backend and frontend dependencies
npm run install:all
```

### 2. Seed Database
Run from the workspace root directory:
```bash
# Seeds admin, students, tutors, reviews, and booking transactions
npm run seed
```

### 3. Start Development Servers
You can launch client and server simultaneously using root commands or individual folders:

**Start Server:**
```bash
cd server
npm run dev
```

**Start Client:**
```bash
cd client
npm run dev
```

---

## 🔑 Sample Test Credentials

Seeded accounts for easy testing (all passwords are `password123`):
* **Admin:** `admin@skillbridge.in`
* **Student 1:** `amit@student.in`
* **Student 2:** `pooja@student.in`
* **Tutor 1 (Approved):** `anand@tutor.in` (JEE Math)
* **Tutor 2 (Approved):** `neha@tutor.in` (Computer Science/Python)
* **Tutor 3 (Approved):** `vikram@tutor.in` (UPSC Preparations)
* **Tutor 4 (Pending):** `shruti@tutor.in` (NEET Physics)
