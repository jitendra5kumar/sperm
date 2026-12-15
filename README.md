# Genesis Donor Care — Mobile Sperm Donor Registration App (MongoDB)

A mobile-only (`360px–430px` centered phone viewport) healthcare donor registration web application built with **React + Vite + TypeScript + Tailwind CSS** on the frontend and **Node.js + Express + MongoDB (Mongoose)** on the backend.

---

## 1. Quick Start

```bash
npm install
cp .env.example .env
# Edit MONGODB_URI in .env (local MongoDB or MongoDB Atlas URI)
npm run seed
npm run dev
```

- **Frontend (Vite)**: `http://localhost:5173` (proxies `/api/*` to `http://localhost:4000`)
- **Backend API (Express + MongoDB)**: `http://localhost:4000`
- On startup, the API server also automatically verifies and seeds the 3 sample packages (**Starter**, **Standard**, **Premium**) into MongoDB.

---

## 2. Single Config File (`src/config/appConfig.ts`)

All customizable business settings live in **`src/config/appConfig.ts`** (shared by both the React UI and the Express backend):
- **Brand Identity**: `brand.name`, `supportEmail`, `supportPhone`, `workingHours`
- **Age & Eligibility Limits**: `eligibility.minAge` (`18`) and `eligibility.maxAge` (`45`)
- **Packages & INR Pricing**: `pricing.gstRatePercent` (`18%`), `baseFeeInr`, and `perSampleRateInr` for **Starter (1–5)**, **Standard (6–15)**, **Premium (16–30)**, and **Custom**
- **Manual Payment Details**: `payment.upiId` and `payment.payeeName`

---

## 3. MongoDB Collections & Security Architecture

Defined in **`server/models/schemas.ts`** and **`server/index.ts`**:
- **`packages`**: Seeded with Starter, Standard, and Premium tiers (publicly readable).
- **`registrations`**: Donor registration records (`status` defaults to `'Payment Under Verification'`).
- **`health_questionnaires`**: Medical, lifestyle, and genetic screening answers.
- **`payments`**: Amount, fee breakdown, screenshot path inside `server/private_uploads/payment-screenshots/`, `status: 'Pending Verification'`, and a **unique uppercase index on `transactionId`** so the same UTR cannot be used twice.
- **`contact_messages`**: Confidential support inquiries.

### Strict Write-Only Access & Private File Storage
- Public visitors can **only insert** their own registration, questionnaire, payment proof, and contact messages.
- **No public `GET` API routes** expose `registrations`, `health_questionnaires`, `payments`, or `contact_messages`.
- Uploaded payment screenshots are saved in `server/private_uploads/payment-screenshots/` (`0700` permissions) and are **never served statically** over HTTP.

---

## 4. Manual Review in MongoDB Compass / MongoDB Atlas

No user or admin dashboard is exposed on the frontend. Review submissions directly in **MongoDB Compass** or **MongoDB Atlas**:
- **`registrations.status`** allowed values:
  - `Payment Under Verification` *(initial on submit)*
  - `Payment Verified`
  - `Payment Rejected`
  - `Approved`
  - `Rejected`
- **`payments.status`** allowed values:
  - `Pending Verification` *(initial on submit)*
  - `Payment Verified`
  - `Payment Rejected`
