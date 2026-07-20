# 🔗 TrimURL | Premium URL Shortener & Click Analytics Tracker

<p align="center">
  <img src="https://img.shields.io/badge/MERN-Stack-6366f1?style=for-the-badge" alt="MERN Stack" />
  <img src="https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-v20-green?style=for-the-badge&logo=nodedotjs" alt="Node" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47a248?style=for-the-badge&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/License-MIT-purple?style=for-the-badge" alt="License" />
</p>

**TrimURL** is a premium, high-converting MERN stack URL shortener application designed with a state-of-the-art interactive dashboard. Instantly shorten long messy URLs, download QR codes, search through targets, and analyze click metrics including device distribution and referrer domains in real-time.

---

## 📸 Application Screenshot

Here is the premium dark glassmorphic user interface demonstrating active real-time visitor analytics:

<p align="center">
  <img src="docs/assets/dashboard_preview.png" alt="TrimURL Premium Dashboard" width="100%" style="border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.5);" />
</p>

---

## 🔥 Key features

- **🌌 Stunning Dark Aesthetics**: Features an immersive space-slate dark theme with custom colorful linear gradients and glassmorphism.
- **📊 Advanced Analytics Drawer**: Displays real-time device type metrics (Desktop, Mobile, Tablet) & referrer mapping (Direct, Google, Facebook, custom hostnames).
- **📱 On-Demand QR Codes**: Instant custom QR code generation for every trimmed URL, with direct image download capabilities.
- **🔍 Active Target Search**: Local search bar to look up target links quickly.
- **⚡ Custom Toast Notifications**: Elegant alerts sliding in to notify copy status, deletions, and validation reports.
- **🗑️ Complete Manageability**: Delete any shortened links to clean up records instantly.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Lucide React (Icons), Vanilla CSS (Custom design variables, animations & layout).
- **Backend**: Node.js, Express, Mongoose (MongoDB ODM), Cors, Dotenv.
- **Database**: MongoDB (Local database service or MongoDB Atlas).

---

## ⚙️ Project Structure

```text
day3-URL-shortner/
├── backend/
│   ├── package.json        # Backend configuration
│   ├── .env                # Local environmental variables
│   └── server.js           # Server APIs (Redirects, Clicks Analytics, Deletions)
├── frontend/
│   ├── package.json        # Frontend configuration
│   ├── vite.config.js      # Vite build settings
│   ├── index.html          # SEO-optimized viewport template
│   └── src/
│       ├── main.jsx        # App mounting entry
│       ├── App.jsx         # Business logic, charts, QR drawers
│       └── index.css       # Core design layers & keyframed animation rules
├── docs/
│   └── assets/
│       └── dashboard_preview.png   # Active interface capture
└── README.md               # User guide documentation
```

---

## 🚀 Setup Installs & Local Launch

### Prerequisites
- Node.js installed (v18+)
- MongoDB running locally at `mongodb://127.0.0.1:27017`

### 1. Backend Setup
1. Open a new terminal inside the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set your environment variables in a new `.env` file (copied from `.env` template):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/trimurl
   ```
4. Start your development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup
1. Open a new terminal inside the frontend directory:
   ```bash
   cd frontend
   ```
2. Install React and rendering packages:
   ```bash
   npm install
   ```
3. Spin up the Vite development server:
   ```bash
   npm run dev
   ```
4. Navigate layout inside your browser at **[http://localhost:5173](http://localhost:5173)**.

---

## 📄 License
TrimURL is open-source software licensed under the [MIT License](LICENSE).

<p align="center">
  <sub>Created with 💜 as Day 3 of 100 Days of Code challenge.</sub>
</p>
