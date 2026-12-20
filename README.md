# CampusVoice - Anonymous Grievance and Feedback System

An MCA mini project that allows college students to submit grievances and feedback anonymously, track complaint status using a secret tracking ID, upvote common campus issues on a public board, and lets administrators manage and analyze complaints using Chart.js dashboards.

**Developer Credit:**  
Vishal Srivastava  
MCA 2nd Year, Azad Institute of Engineering and Technology, Lucknow  
Session 2026-27

---

## 1. Overview

Students often hesitate to report issues in hostels, mess halls, laboratories, academics, or harassment incidents because they fear being identified. Paper suggestion boxes and emails provide no tracking, no accountability, and no overview for management.

This web application solves that with plain, explainable rule-based logic:
- **Students** verify college membership anonymously, submit complaints, track status via a secret `GRV-XXXXXXXX` ID, and upvote recurring public issues.
- **Harassment reports** are automatically hidden from the public board and visible only to administrators (and to the student who holds the tracking ID).
- **Administrators** review complaints, assign priority and department labels from a fixed dropdown, advance complaints through a strict status workflow, post public replies or internal notes, and view category and status charts.

---

## 2. Tech Stack

- **Frontend:** React 18 (Vite), React Router, Tailwind CSS v3, Axios
- **Charts:** Chart.js via `react-chartjs-2` (Doughnut chart by category, Bar chart by status)
- **Backend:** Node.js, Express 4 (ES Modules)
- **Database:** MongoDB Atlas (free M0 cloud cluster) with Mongoose
- **Security & Validation:** `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`, `express-validator`, `express-mongo-sanitize`, Node.js `crypto` (HMAC-SHA256 & random bytes)
- **Language:** Plain JavaScript (no TypeScript)
- **Dev Runner:** `concurrently` (starts backend and frontend together)

---

## 3. Environment Variables

### `server/.env` (from `server/.env.example`)

| Variable | Description | Example |
| --- | --- | --- |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/grievance_system?retryWrites=true&w=majority` |
| `JWT_SECRET` | Secret key used to sign student and admin JWT tokens | 32+ character random string |
| `TOKEN_SECRET` | Separate secret key used for HMAC-SHA256 hashing of enrollment numbers and `anonId` | 32+ character random string |
| `CLIENT_URL` | Allowed frontend origin for CORS | `http://localhost:5173` |
| `PORT` | Backend Express server port | `5000` |
| `NODE_ENV` | `development` or `production` (hides stack traces in production) | `development` |

### `client/.env` (optional, from `client/.env.example`)

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for backend REST API | `http://localhost:5000/api` |

---

## 4. Setup & Run Commands

From the project root:

```bash
# 1. Install root, server, and client dependencies
npm install

# 2. Configure environment variables
# Copy server/.env.example -> server/.env and fill in MONGO_URI, JWT_SECRET, TOKEN_SECRET

# 3. Seed demo admins, 30 hashed student enrollment numbers, and 40 complaints
#    (clears and refills ONLY this app's collections; never drops the database)
npm run seed

# 4. Run backend (port 5000) and frontend (port 5173) together
npm run dev
```

Other helpful scripts:
- `npm run build` — builds the production React bundle in `client/dist`.
- `npm start` — starts only the backend server.

---

## 5. Demo Credentials

Created by `npm run seed`:

### Admin Accounts
| Role / Department | Email | Password |
| --- | --- | --- |
| Hostel Administration | `hostel.admin@campus.edu` | `Admin@123` |
| Academics | `academic.admin@campus.edu` | `Admin@123` |

Both admins have identical permissions.

### Demo Student Enrollment Numbers
30 enrollment numbers are hashed into `EligibleStudent`:
- Range: `2500530140001` through `2500530140030`
- Quick examples: `2500530140001`, `2500530140002`, `2500530140010`

`npm run seed` also prints 3 public tracking IDs and 1 private (harassment) tracking ID in the terminal for testing the Track page immediately.

---

## 6. Architecture Overview

```text
React + Vite Client (http://localhost:5173)
  ├── Public & Student Pages (Home, Verify, Submit, Track, Public Board, Detail)
  └── Admin Pages (Login, Dashboard + 2 Charts, Complaints Table, Complaint Detail)
          │
          │ Axios (REST JSON + Bearer JWT)
          ▼
Express API Server (http://localhost:5000/api)
  ├── CORS restricted to CLIENT_URL
  ├── express-mongo-sanitize (NoSQL injection protection)
  ├── express-validator (input validation)
  ├── JWT Middleware (requireStudent / requireAdmin)
  ├── Controllers + Rules (statusFlow, HMAC hashing, random trackingId)
  └── Central Error Handler (no req.body / IP logging, hides stack in prod)
          │
          │ Mongoose
          ▼
MongoDB Atlas (grievance_system database)
  ├── EligibleStudent  (enrollmentHash only)
  ├── Complaint        (trackingId, details, status, statusHistory — NO author identity)
  ├── Vote             (complaintId + anonId, unique compound index)
  ├── Response         (complaintId, adminId, message, isPublic)
  └── Admin            (name, email, passwordHash, department)
```

---

## 7. Anonymity Design & Honest Limitations

### How Anonymity Works
1. **Verification proves membership only:** `EligibleStudent` stores only `enrollmentHash = HMAC-SHA256(enrollmentNumber, TOKEN_SECRET)`. Plain enrollment numbers are never saved or logged.
2. **Separated anonymous token:** `POST /api/auth/verify` validates `enrollmentHash`, computes `anonId = HMAC-SHA256(enrollmentNumber + ':anon', TOKEN_SECRET)`, and issues a 2-hour student JWT containing only `{ role: 'student', anonId }`. The `:anon` suffix prevents `anonId` from matching `enrollmentHash` directly.
3. **Zero author fields on complaints:** The `Complaint` schema has no `anonId`, no email, no name, no roll number, no IP address, and no user agent. The server never writes or logs request bodies or IP addresses.
4. **Decoupled upvoting:** `Vote` stores `{ complaintId, anonId }` with a unique compound index to block double upvotes. Because `Complaint` does not store `anonId`, a vote cannot be linked to a complaint's author.
5. **Two separate IDs:** Each complaint gets a secret `trackingId` (`GRV-` + 8 random uppercase characters from `crypto.randomBytes`) shown once after submission for status tracking, and a separate public MongoDB `_id` used on the public board and upvote endpoint. Public APIs never return `trackingId`.
6. **No "My Complaints" list:** The server has no mapping from a student to their submitted complaints. As a convenience, the browser optionally saves submitted tracking IDs in `localStorage`, clearly labelled *stored only on this device*.

### Honest Limitations
- For this MCA demo, `POST /api/auth/verify` accepts the enrollment number alone without OTP verification. Anyone who knows a valid student enrollment number could obtain a student JWT. Production deployment must add college email OTP verification.
- This design minimizes stored identity rather than claiming absolute cryptographic perfection. A server administrator with simultaneous access to the live database, `TOKEN_SECRET`, and external web server/hosting logs could theoretically attempt timing correlation.
- If a student writes identifying details inside the complaint description text itself (e.g., their own room number or name), the system cannot prevent self-identification.

---

## 8. REST API Reference

Base prefix: `/api`

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | None | Basic server health check |
| `POST` | `/api/auth/verify` | None | Verify enrollment number, return 2h student JWT |
| `POST` | `/api/auth/admin/login` | None | Admin login, return 8h admin JWT |
| `GET` | `/api/auth/admin/me` | Admin JWT | Fetch current admin profile |
| `POST` | `/api/complaints` | Student JWT | Submit anonymous complaint, returns `{ trackingId, id, isPublic }` |
| `GET` | `/api/complaints/public` | None | List public complaints (`category`, `status`, `search`, `sort=recent\|top`, `page`, `limit`) |
| `GET` | `/api/complaints/public/:id` | None | Public complaint detail, status history, and public replies |
| `POST` | `/api/complaints/:id/upvote` | Student JWT | Toggle upvote on a public complaint, returns `{ upvoteCount, upvoted }` |
| `GET` | `/api/track/:trackingId` | None | Track complaint status, history, and public replies (no internal notes) |
| `GET` | `/api/admin/complaints` | Admin JWT | Admin table with filters (`status`, `category`, `priority`, `department`, `search`) and pagination |
| `GET` | `/api/admin/complaints/:id` | Admin JWT | Full complaint detail including internal notes and allowed next statuses |
| `PATCH` | `/api/admin/complaints/:id` | Admin JWT | Update status (strict flow), priority, department, or rejection reason |
| `POST` | `/api/admin/complaints/:id/responses` | Admin JWT | Add public reply (`isPublic: true`) or internal note (`isPublic: false`) |
| `GET` | `/api/admin/stats` | Admin JWT | KPI totals (`total`, `open`, `resolved`, `rejected`) plus `byCategory` and `byStatus` counts |

All validation and server errors return consistent JSON: `{ message, errors? }`.

### Enforced Status Workflow
`Submitted` → `Under Review` → `In Progress` → `Resolved`  
`Rejected` is allowed from `Submitted`, `Under Review`, or `In Progress` and requires a non-empty `rejectionReason`. Backward moves and skipped stages are rejected by the server.

---

## 9. Folder Structure

```text
f:\CampusVoice\
├── package.json                  # Root workspaces & scripts (dev, seed, build)
├── .gitignore                    # Excludes .env, node_modules, dist
├── README.md
├── server/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── config/db.js          # MongoDB Atlas connection & clear error hints
│       ├── models/               # Complaint, Vote, Response, Admin, EligibleStudent
│       ├── routes/               # auth, complaints, track, admin
│       ├── controllers/          # auth, complaints, track, admin
│       ├── middleware/           # auth, validate, error
│       ├── utils/                # token.js, trackingId.js, statusFlow.js
│       ├── seed.js               # Seeds 2 admins, 30 students, 40 complaints
│       ├── app.js                # Express app setup
│       └── server.js             # Entry point
└── client/
    ├── package.json
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── api/                  # client, auth, complaints, admin
        ├── context/              # AuthContext, ToastContext
        ├── utils/                # constants & localStorage helper
        ├── components/           # Layout, Navbar, Footer, Badges, Stepper, Cards, ProtectedRoute
        └── pages/                # Home, Verify, Submit, Track, PublicBoard, ComplaintDetail
            └── admin/            # Login, Dashboard, Complaints, ComplaintDetail
```

---

## 10. Assumptions

- The repository files are placed directly inside the workspace root (`f:\CampusVoice\`) so `npm install`, `npm run seed`, and `npm run dev` run immediately from the root folder.
- All administrators share equal permissions; the `department` field on an admin profile is informational.
- Enrollment numbers are normalized to uppercase with whitespace trimmed before hashing so accidental spaces or lowercase letters do not cause mismatches.
- The characters `0`, `O`, `1`, and `I` are omitted from generated tracking IDs to make them easier to read and type accurately.
- Private (`harassment`) complaints cannot be upvoted or viewed on the public board; only admins and holders of the secret `trackingId` can view them.
- The client communicates with `http://localhost:5000/api` by default so CORS against `CLIENT_URL` is actively verified during development.

---

## 11. Known Limitations & Future Scope

Current scope is intentionally small for an MCA mini project. Planned future enhancements (not implemented in this version):
- College email OTP verification during student verification
- Email or SMS status notifications when an admin updates a complaint
- Evidence attachments / image upload with safe cloud storage
- Feedback ratings after a complaint is marked Resolved
- Request rate limiting to reduce spam on public endpoints
