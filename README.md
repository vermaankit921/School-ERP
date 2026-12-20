# 🏫 School ERP — Complete School Management System

<div align="center">

![MERN Stack](https://img.shields.io/badge/Stack-MERN-00d8ff?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js)
![Express.js](https://img.shields.io/badge/Express.js-Backend-000000?style=for-the-badge&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb)
![TailwindCSS](https://img.shields.io/badge/Tailwind-Cyber%20Dark-06B6D4?style=for-the-badge&logo=tailwindcss)
![Socket.io](https://img.shields.io/badge/Socket.io-Realtime-010101?style=for-the-badge&logo=socket.io)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

**A full-stack institutional ERP built with MongoDB, Express.js, React (Vite) and Node.js**

🎓 **4 User Roles** &nbsp;•&nbsp; 🔌 **90+ REST API Endpoints** &nbsp;•&nbsp; 🧩 **40+ Modules** &nbsp;•&nbsp; 📄 **15,000+ Lines of Code**

[Features](#-features) • [Security](#️-security--ghost-admin-gateway) • [Architecture](#️-system-architecture) • [Tech Stack](#️-tech-stack) • [Installation](#-installation--setup) • [API](#-api-overview) • [Author](#-author)

</div>

---

## 📑 Table of Contents

- [About the Project](#-about-the-project)
- [Features](#-features)
- [Security & Ghost Admin Gateway](#️-security--ghost-admin-gateway)
- [System Architecture](#️-system-architecture)
- [Tech Stack](#️-tech-stack)
- [User Roles & Permissions](#-user-roles--permissions)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [Accessing the Portals](#-accessing-the-portals)
- [API Overview](#-api-overview)
- [Project Metrics](#-project-metrics)
- [Roadmap](#️-roadmap)
- [Contributing](#-contributing)
- [License](#-license)
- [Author](#-author)

---

## 📖 About the Project

**School ERP** is an end-to-end school management platform that digitizes admissions, attendance, examinations, fee collection, payroll, library, transport and more. It is built around real-world institutional workflows: role isolation, audit logging, compliance documents and online payments, rather than being just a demo dashboard.

Four roles — **Admin, Teacher, Student and Parent** — each get a tailored dashboard, with permissions enforced on both frontend and backend.

The platform uses a **Dual-Gateway Model**:

1. **Public Academic Portal** — day-to-day access for students, teachers and parents.
2. **Ghost Admin Gateway** — a separate administrative login, hidden behind a clearance key and a decoy 404 page.

---

## ✨ Features

### 🔐 1. Authentication & Identity
- JWT-based authentication with **Role-Based Access Control (RBAC)**
- Controller-level **bcrypt** hashing, password change and time-limited email reset links (Nodemailer)
- Profile editing and Cloudinary avatar uploads with automatic cleanup of old images

### 🎓 2. Admissions & Student Lifecycle
- Multi-step public admission form with document upload and status tracking via application ID
- Admin approval/rejection pipeline with **one-click conversion** of approved applicants into students (auto roll numbers)
- Class-wide **batch promotion** across academic sessions
- 360° student profiles: personal info, emergency contacts, parent links, attendance and grades

### 📝 3. Attendance
- Mobile-friendly daily marking for teachers (Present / Absent / Late)
- Admin analytics: monthly graphs, date-range filters, low-attendance defaulter lists
- Calendar view with live percentage for students and parents

### 📚 4. Exams & Report Cards
- Term/assessment setup with weightages and max-mark caps
- Subject-wise marks entry; auto-calculation of totals, percentages, grades and pass/fail
- School-branded **PDF report cards** (`jsPDF` + `jspdf-autotable`)

### 💳 5. Fees & Online Payments
- Class-wise fee structures (tuition, lab, library, sports, transport)
- Bulk invoice generation with due dates
- **Razorpay** integration (UPI / Cards / Net Banking) with HMAC signature verification
- Downloadable receipts and a live fee-defaulters ledger

### 👨‍🏫 6. HR & Payroll
- Faculty directory with qualifications, class assignments and workload
- Monthly salary generation (basic, allowances, deductions, tax) with downloadable **PDF salary slips**

### 🗓️ 7. Timetable Engine
- Master timetable planner with teacher and class-wise views
- Overlap/conflict prevention; read-only daily and weekly views for students and teachers

### 📖 8. Library Management
- Catalog with ISBN, author, category and stock
- Issue/return tracking, due dates and overdue fine calculation
- Student dashboard for borrowed books and deadlines

### 🚌 9. Transport
- Bus, driver, route and stop management with seating capacity
- Student-to-route mapping with pickup/drop points

### 🏖️ 10. Leave Management
- Leave applications with date range and reason
- Admin approves teacher leaves; teachers review student leaves

### ☁️ 11. Study Materials
- Cloudinary-backed uploads for notes, worksheets and syllabi
- Class/subject filtering and direct downloads

### 📜 12. Certificates (PDF)
- Transfer Certificate (TC), Bonafide, Character, Migration and Fee Clearance certificates

### 🪪 13. ID Cards
- Print-ready student and faculty ID cards with photo, details, emergency contact and validity

### 📣 14. Communication
- Category-tagged notice board (General, Academic, Exam, Holiday, Urgent)
- **Socket.io** real-time broadcasts and live online-user presence
- Automated emails for admissions, fee receipts and security alerts

### 📊 15. Bulk Import / Export
- Excel (`.xlsx`) import for students and teachers via SheetJS, with templates and validation

### 🧾 16. Audit Logs
- Live activity stream: logins, marks updates, fee collections, user creation
- Audit records with actor ID, role, action, timestamp and IP address

### 📅 17. Academic Calendar
- Unified calendar of holidays, exams and events for all four roles

### 📱 18. UI / UX
- Fully responsive **cyber-dark** interface with glassmorphism, cursor glow and interactive grid effects
- Interactive charts with Recharts

---

## 🛡️ Security & Ghost Admin Gateway

Admin authentication is decoupled from the public portal to reduce brute-force attempts, URL enumeration and privilege escalation.

```text
                  ┌──────────────────────────────┐
                  │      Incoming HTTP Traffic   │
                  └──────────────┬───────────────┘
                                 │
         ┌───────────────────────┴───────────────────────┐
         ▼                                               ▼
  /login (Public Portal)                       /admin/login (Admin Route)
         │                                               │
 Student / Teacher / Parent                    Clearance key check (?key=)
         │                                               │
 Is user Admin/Superadmin?                  ┌─────────────┴─────────────┐
    │              │                        ▼                           ▼
   YES            NO                   Valid key                Missing / invalid key
    │              │                        │                           │
    ▼              ▼                        ▼                           ▼
 403 Forbidden   Session created     Admin console unlocked     Decoy "404 Not Found"
```

**Highlights**
- **Decoy 404 page:** `/admin/login` without a valid key renders a normal-looking *Page Not Found*, which confuses scanners and casual probing.
- **Strict role separation:** admin credentials submitted on `/login` are rejected with `403 Forbidden`.
- **Server-side key validation:** `POST /api/auth/admin-login` checks `gatewayKey` against the `ADMIN_GATEWAY_KEY` environment variable; requests without it get a generic `404`.
- **Per-tab sessions:** auth state lives in `sessionStorage` (optional remember-me), so multi-role testing in several tabs doesn't clash.
- **Controller-level hashing:** `bcryptjs` with `genSaltSync(10)` inside controllers, avoiding Mongoose `pre('save')` double-hashing.
- **Hardening:** Helmet, CORS origin restriction, `express-rate-limit`, `express-mongo-sanitize`, secrets only via `.env`, and HMAC verification for Razorpay payments.

> ⚠️ The gateway key and decoy page are an **extra obscurity layer**, not a replacement for strong admin passwords, rate limiting and JWT checks. Always use a long random key and change default credentials before deploying.

---

## 🏗️ System Architecture

The project follows the **MVC pattern**, with WebSockets for real-time features and client-side PDF compilation.

```text
┌───────────────────────────────────────────────────────────────────────┐
│                    CLIENT TIER  (React 18 + Vite)                     │
│  Cyber-Dark UI & Effects │ Context (Auth/Theme/Socket) │ Recharts+jsPDF│
└───────────────┬──────────────────────────┬────────────────────────────┘
                │ HTTPS (Axios REST)       │ WSS (Socket.io)
                ▼                          ▼
┌───────────────────────────────────────────────────────────────────────┐
│                APPLICATION TIER  (Node.js + Express)                  │
│   Helmet • CORS • Rate Limiter • JWT Auth • Role Guard • Multer       │
│   Auth Controllers │ Domain Controllers │ Socket.io Helper            │
└───────────────┬──────────────────┬──────────────────┬─────────────────┘
                │ Mongoose ODM     │ Cloud API        │ Payments
                ▼                  ▼                  ▼
        ┌──────────────┐   ┌──────────────┐   ┌──────────────────┐
        │   MongoDB    │   │  Cloudinary  │   │ Razorpay Gateway │
        │ (20+ schemas)│   │ (PDF/Images) │   │ (HMAC signature) │
        └──────────────┘   └──────────────┘   └──────────────────┘
```

**Key decisions**
- Stateless JWT auth for easy horizontal scaling
- Centralized error-handling middleware for consistent API responses
- Auth + role middleware on every protected route
- Clear separation: routes → controllers → models

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 18 (Vite)** | Component-based UI |
| **React Router 6** | Routing and protected routes |
| **Tailwind CSS 3** | Cyber-dark styling, responsive layouts |
| **Lucide React** | Icon set |
| **Recharts** | Attendance, finance and grade charts |
| **jsPDF + AutoTable** | Report cards, certificates, receipts, ID cards |
| **Socket.io-client** | Real-time notices and presence |
| **Axios** | HTTP client with JWT interceptors |
| **React Hot Toast** | Notifications |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js 18+** | Runtime |
| **Express 4** | REST API and middleware pipeline |
| **MongoDB + Mongoose 8** | Database and ODM |
| **JWT** | Stateless sessions |
| **Bcrypt.js** | Password hashing |
| **Socket.io** | Real-time server |
| **Cloudinary SDK** | Cloud file storage |
| **Razorpay SDK** | Payments and HMAC verification |
| **Nodemailer** | Transactional emails |
| **Multer** | Multipart uploads |
| **SheetJS (XLSX)** | Excel import/export |

### Tooling
`Git` • `GitHub Actions` • `Postman` • `MongoDB Compass` • `MongoDB Atlas` • `Vercel / Netlify` • `Render / Railway` • `Nodemon` • `Vite`

---

## 👥 User Roles & Permissions

| Module | Admin | Teacher | Student | Parent |
|---|:---:|:---:|:---:|:---:|
| **Login entry** | `/admin/login?key=...` | `/login` | `/login` | `/login` |
| Audit logs & governance | ✅ Full | ❌ | ❌ | ❌ |
| Admissions & promotion | ✅ Full | ❌ | ❌ | ❌ |
| Attendance | View reports | Mark & update | View own | View children's |
| Marks & grading | View & publish | Upload & edit | View own | View children's |
| Report cards | All students | Assigned classes | Own PDF | Children's PDF |
| Fees & invoicing | Configure & generate | ❌ | View own | Pay online |
| Payroll & slips | Generate & disburse | View own slip | ❌ | ❌ |
| Timetables | Create & modify | View | View | View children's |
| Certificates | Issue any | ❌ | Download approved | Download children's |
| Study materials | View all | Upload & delete | Download | ❌ |
| Leave | Approve staff leave | Apply & review student leave | Apply | View status |
| Library | Issue & catalog | View catalog | View borrowed | View children's fines |

---

## 📁 Project Structure

```text
school-erp/
├── backend/
│   ├── config/
│   │   ├── cloudinary.js        # Cloudinary storage & file handling
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Public login & Ghost Admin auth
│   │   ├── studentController.js # CRUD, admission, promotion
│   │   ├── teacherController.js
│   │   ├── attendanceController.js
│   │   ├── feeController.js     # Fee structures, Razorpay, receipts
│   │   ├── examController.js    # Exams, marks, report cards
│   │   ├── certificateController.js
│   │   └── ...                  # 20+ controllers
│   ├── middleware/
│   │   ├── auth.js              # JWT verification
│   │   ├── roleCheck.js         # Role-based guards
│   │   └── upload.js            # Multer config
│   ├── models/                  # 20+ Mongoose schemas
│   ├── routes/                  # Modular Express routes
│   ├── utils/
│   │   ├── activityLogger.js    # Audit logging
│   │   ├── emailService.js      # Email templates & dispatch
│   │   └── socketHelper.js      # Socket rooms & broadcasts
│   └── server.js
├── frontend/
│   └── src/
│       ├── api/axios.js         # Axios instance + interceptors
│       ├── components/          # Layout, Navbar, Sidebar, ProtectedRoute, effects/
│       ├── context/             # Auth, Socket, Theme providers
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── AdminLogin.jsx   # Ghost gateway with decoy 404
│       │   ├── admin/           # 25+ pages
│       │   ├── teacher/         # 10+ pages
│       │   ├── student/         # 10+ pages
│       │   └── parent/          # Multi-child portal
│       ├── utils/               # pdfGenerator, certificateGenerator, idCardGenerator
│       ├── App.jsx
│       └── index.css
└── README.md
```

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** v18+ and **npm** v9+
- **MongoDB** (local or MongoDB Atlas URI)
- **Cloudinary** account (images and PDFs)
- **Razorpay** account (test mode is enough; optional for local runs)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/school-erp.git
cd school-erp
```

### 2. Backend setup
```bash
cd backend
npm install
```

Create `backend/.env`:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/school_erp?retryWrites=true&w=majority

# Auth
JWT_SECRET=your_long_random_secret
JWT_EXPIRE=30d

# Admin gateway key (use a long random value)
ADMIN_GATEWAY_KEY=your_long_random_gateway_key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

# Razorpay (optional for local testing)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_SECRET=your_key_secret
```

### 3. Frontend setup
```bash
cd ../frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_ADMIN_GATEWAY_KEY=your_long_random_gateway_key   # must match backend
```

### 4. Run the app

```bash
# Terminal 1 — backend (http://localhost:5000)
cd backend && npm run dev

# Terminal 2 — frontend (http://localhost:5173)
cd frontend && npm run dev
```

---

## 🔑 Accessing the Portals

**Academic Portal (Student / Teacher / Parent)**
```text
http://localhost:5173/login
```
Choose your role tab and log in (or use the demo **Autofill** button). Admin emails entered here are rejected automatically.

**Ghost Admin Gateway**
```text
http://localhost:5173/admin/login?key=<ADMIN_GATEWAY_KEY>
```
Opening `/admin/login` without the correct `?key=` shows a realistic **404 Page Not Found**.

> 🔒 Create your admin account through the seed script / database and **change default credentials immediately**. Never commit real keys or passwords.

---

## 🔌 API Overview

The backend exposes **90+ RESTful routes**. Primary endpoints:

| Domain | Method | Route | Description | Guard |
|---|---|---|---|---|
| Auth | POST | `/api/auth/login` | Student / Teacher / Parent login | Public |
| Admin Gateway | POST | `/api/auth/admin-login` | Verify clearance key & admin login | Key + Public |
| Profile | GET | `/api/auth/me` | Current session profile | JWT |
| Students | GET | `/api/students` | Paginated roster with filters | Admin, Teacher |
| Students | POST | `/api/students` | Manual enrollment | Admin |
| Admissions | POST | `/api/admissions/apply` | Public admission application | Public |
| Admissions | PUT | `/api/admissions/:id/status` | Approve/reject (auto-creates student) | Admin |
| Attendance | POST | `/api/attendance/mark` | Submit class attendance | Teacher |
| Attendance | GET | `/api/attendance/report` | Attendance analytics | Admin, Teacher |
| Exams | POST | `/api/exams/marks` | Record assessment scores | Teacher |
| Report Cards | GET | `/api/exams/report-card/:id` | Compile report card | Role-scoped |
| Fees | POST | `/api/fees/bulk-create` | Bulk invoices for a class | Admin |
| Payments | POST | `/api/fees/create-order` | Create Razorpay order | Admin, Parent |
| Payments | POST | `/api/fees/verify-payment` | Verify HMAC signature, log receipt | Admin, Parent |
| Salaries | POST | `/api/salaries/generate` | Monthly payroll | Admin |
| Certificates | POST | `/api/certificates/generate` | Issue TC, Bonafide, etc. | Admin |
| Bulk Data | POST | `/api/bulk/students/upload` | Import `.xlsx` students | Admin |
| Audit | GET | `/api/activity-logs` | Audit log records | Admin |

---

## 📊 Project Metrics

| Metric | Value |
|---|---|
| Codebase | 15,000+ lines |
| REST endpoints | 90+ |
| Mongoose models | 20+ |
| Frontend views | 50+ |
| User roles | 4 |
| Real-time | Socket.io presence & broadcasts |
| Documents | Client-side PDFs (reports, receipts, IDs, certificates) |

---

## 🗺️ Roadmap

- [ ] React Native mobile app using the shared REST API
- [ ] Automated timetable generation with constraint solving
- [ ] Biometric / RFID attendance via webhooks
- [ ] SMS & WhatsApp notifications (Twilio)
- [ ] Predictive analytics for at-risk students
- [ ] Multi-tenant SaaS support for multi-branch institutions

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. Commit using Conventional Commits
   ```bash
   git commit -m "feat: add automated attendance notifications"
   ```
4. Push and open a Pull Request
   ```bash
   git push origin feature/AmazingFeature
   ```

---

## 📝 License

Distributed under the **MIT License**. See the `LICENSE` file for details.

---

## 👨‍💻 Author

**Ankit Verma**
B.Tech in Computer Science & Engineering
Malaviya National Institute of Technology (MNIT), Jaipur

<div align="center">

⭐ If you find this project useful, please give it a star! ⭐

</div>