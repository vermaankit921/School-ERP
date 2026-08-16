# 🏫 School ERP — Complete School Management System

<div align="center">

![MERN Stack](https://img.shields.io/badge/Stack-MERN-00d8ff?style=for-the-badge&logo=react)
![Status](https://img.shields.io/badge/Status-Production--Ready-brightgreen?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

**A full-stack, production-grade School ERP built with MongoDB, Express.js, React.js & Node.js**

🎓 4 User Roles &nbsp;•&nbsp; 🔌 90+ API Endpoints &nbsp;•&nbsp; 🧩 40+ Features &nbsp;•&nbsp; 📄 15,000+ Lines of Code

[Features](#-features) • [Tech Stack](#️-tech-stack) • [Installation](#-installation) • [Project Structure](#-project-structure) • [Roadmap](#-future-enhancements)

</div>

---

## 📖 About The Project

**School ERP** is a complete, real-world school management platform that digitizes end-to-end school operations — from admissions and attendance to fee payments and report cards. Built on the **MERN stack**, it's designed to be secure, scalable, and genuinely usable by real schools, not just a demo project.

Four distinct roles — **Admin, Teacher, Student, and Parent** — each get a tailored dashboard with permissions enforced both on the frontend and backend.

---

## ✨ Features

- 🔐 **JWT Authentication** with role-based access control (RBAC)
- 🔔 **Real-time notifications** via Socket.io (live announcements, online user count)
- 💳 **Online fee payments** with Razorpay (Card / UPI / Net Banking)
- ☁️ **Cloud file storage** with Cloudinary (profile photos, study materials)
- 📄 **PDF generation** — report cards, receipts, salary slips, ID cards, certificates (Bonafide, TC, Migration, etc.)
- 📊 **Bulk Excel import/export** for student & teacher data
- 📈 **Interactive charts & analytics** with Recharts
- 📧 **Automated emails** — welcome mails, fee reminders, password resets
- 📱 **Fully responsive** design with **dark mode**
- 🛡️ **Production-grade security** — Helmet, CORS, rate limiting, input sanitization

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React.js | UI library (component-based architecture) |
| React Router | Client-side routing & protected routes |
| Tailwind CSS | Utility-first styling with dark mode |
| Recharts | Charts & data visualization |
| jsPDF | Client-side PDF generation |
| Socket.io-client | Real-time communication |
| Axios | HTTP requests |

### Backend
| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| MongoDB + Mongoose | Database & ODM |
| JWT | Stateless authentication |
| Bcrypt.js | Password hashing |
| Socket.io | Real-time server events |
| Cloudinary | Cloud file storage |
| Razorpay | Payment gateway |
| Nodemailer | Transactional emails |
| Multer | File upload handling |
| XLSX | Excel import/export |

### DevOps & Tooling
`Git` • `GitHub Actions (CI/CD)` • `Postman` • `MongoDB Compass` • `MongoDB Atlas` • `Vercel/Netlify` • `Render/Railway` • `Nodemon` • `Vite`

---

## 🏗️ Architecture

This project follows the **MVC pattern**:

```
User Request → Express Router → Middleware (Auth/Role/Upload)
    → Controller → Mongoose Model → MongoDB
    → Response → React (View)
```

**Key architectural decisions:**
- Stateless JWT auth for easy horizontal scaling
- Centralized error-handling middleware for consistent API responses
- Role & auth middleware guarding every protected route
- Clean separation of concerns: routes → controllers → models

---

## 🔒 Security

- ✅ Password hashing with **bcrypt**
- ✅ **JWT**-based stateless authentication
- ✅ **Helmet.js** for secure HTTP headers
- ✅ **CORS** configuration restricting allowed origins
- ✅ **express-rate-limit** to prevent brute-force attacks
- ✅ **express-mongo-sanitize** to block NoSQL injection
- ✅ Environment variables for all secrets (`.env`, never committed)
- ✅ HMAC signature verification for Razorpay payments
- ✅ HTTPS enforced in production

---

## 📁 Project Structure

```
school-erp/
├── backend/
│   ├── config/          # DB & Cloudinary config
│   ├── models/          # Mongoose schemas
│   ├── controllers/     # Business logic
│   ├── routes/          # API routes
│   ├── middleware/      # Auth, role-check, upload
│   ├── utils/           # Email, PDF helpers
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── pages/       # Route-level pages
│       ├── context/     # Global state
│       ├── hooks/       # Custom hooks
│       └── App.jsx
└── README.md
```

---

## 🚀 Installation

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account
- Razorpay account (for payments)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/school-erp.git
cd school-erp

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

### Environment Setup

Create a `.env` file inside `backend/`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
CLOUDINARY_URL=your_cloudinary_url
EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password
```

### Run the App

```bash
# Backend (from /backend)
npm run dev

# Frontend (from /frontend)
npm run dev
```

The app will be running at `http://localhost:5173` (frontend) and `http://localhost:5000` (backend API).

---

## 👥 User Roles & Permissions

| Role | Access |
|---|---|
| **Admin / Superadmin** | Full system access |
| **Teacher** | Mark attendance, upload marks — cannot manage other teachers |
| **Student** | View own data only |
| **Parent** | View children's data, pay fees online |

---

## 📊 Project Stats

| Metric | Count |
|---|---|
| Total Features | 40+ |
| Frontend Pages | 50+ |
| API Endpoints | 90+ |
| Database Models | 20+ |
| User Roles | 4 |
| Lines of Code | 15,000+ |

---

## 🗺️ Future Enhancements

- [ ] React Native mobile app (shared backend APIs)
- [ ] AI-based attendance via facial recognition
- [ ] Automated timetable generation with conflict detection
- [ ] SMS notifications via Twilio
- [ ] Biometric staff attendance
- [ ] Predictive analytics dashboard (at-risk students)
- [ ] Multi-school / multi-tenant SaaS support

---

## 🤝 Contributing

Contributions are welcome! Please fork the repo and submit a pull request.

```bash
# Create a feature branch
git checkout -b feature/your-feature-name

# Commit using conventional commits
git commit -m "feat: add your feature"

# Push and open a PR
git push origin feature/your-feature-name
```

---

## 📝 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Ankit Verma**
Roll No: 2024UCP1794

<div align="center">

⭐ **If you find this project useful, consider giving it a star!** ⭐

</div>
