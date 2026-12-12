# GitHub to Hostinger Deployment Guide (`softwaresolutiontechnology.com`)

This repository is configured for both **Hostinger Node.js 24 Web Hosting** and **Hostinger Shared / Cloud Hosting (`public_html/`)**.

## Important File Map (Where Each File Goes)
- `package.json` — Scripts (`npm run build`, `npm start`) & Node.js engine range (`<=24.x`)
- `server.js` — Entry point for **Hostinger Node.js Web App** (`npm start` runs `node server.js`, serving `dist/`)
- `.nvmrc` & `.node-version` — Auto-selects **Node.js 24** on Hostinger & CI
- `public/.htaccess` — Automatically copied into `dist/.htaccess` during `npm run build` for Apache SPA routing on Hostinger Shared/Cloud Hosting
- `.github/workflows/deploy-hostinger.yml` — GitHub Actions pipeline that runs `npm install`, `npm run build`, and uploads `dist/` to Hostinger `public_html/`

---

## Step 1: Push This Code to GitHub
1. In AI Studio, click **Save to GitHub / Export to GitHub** (or download the ZIP and push from your computer):
   ```bash
   git init -b main
   git add -A
   git commit -m "Smart HRMS SaaS ready for Hostinger"
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

---

## Step 2: Connect GitHub to Hostinger (Pick Your Plan Type)

### Option A: Hostinger Node.js Web App (Recommended for Direct GitHub Connect)
1. In **Hostinger hPanel → Websites → Add Website → Node.js Web App**, connect your GitHub repository (`main` branch).
2. Use these exact settings:
   - **Node.js version:** `24`
   - **Entry file / Root file:** `server.js`
   - **Build command:** `npm install && npm run build`
   - **Start command:** `npm start`
   - **Output directory (if asked for Vite/Static):** `dist`
3. Add **Environment Variable** in Hostinger before building:
   - `VITE_GOOGLE_MAPS_API_KEY` = your Google Maps API key

### Option B: Hostinger Shared / Cloud Hosting (`public_html/` via GitHub Actions FTPS)
> **Why raw Git upload fails on Shared Hosting:** Shared Hosting Apache cannot run `src/main.tsx` directly—it must receive the built **`dist/`** folder inside `public_html/`.

1. In **Hostinger hPanel → Files → FTP Accounts**, copy your FTP Server, Username, Password, and target folder (`./public_html/` or `./domains/softwaresolutiontechnology.com/public_html/`).
2. In **GitHub Repository → Settings → Secrets and variables → Actions**, add:
   - `HOSTINGER_FTP_SERVER`
   - `HOSTINGER_FTP_USERNAME`
   - `HOSTINGER_FTP_PASSWORD`
   - `HOSTINGER_SERVER_DIR` (optional, defaults to `./public_html/`)
   - `VITE_GOOGLE_MAPS_API_KEY`
3. Push to `main` (or trigger **Run workflow** in GitHub Actions) — it builds `dist/` with Node 24 and uploads `dist/index.html`, `dist/.htaccess`, `dist/assets/`, and `dist/src/assets/images/` directly into `public_html/`.

### Option C: Manual ZIP Upload to Hostinger File Manager (`public_html/`)
1. Run `npm install && npm run build` locally.
2. Upload the **contents inside `dist/`** (NOT the `src/` folder) directly into `public_html/` so `public_html/index.html` and `public_html/.htaccess` sit at the root.

---

## Step 3: Allow Your Live Domain in Firebase & Google Maps
1. **Firebase Console → Authentication → Settings → Authorized domains**: add `softwaresolutiontechnology.com` and `www.softwaresolutiontechnology.com`.
2. **Google Cloud Console → APIs & Services → Credentials**: restrict `VITE_GOOGLE_MAPS_API_KEY` HTTP referrers to `https://softwaresolutiontechnology.com/*` and `https://*.softwaresolutiontechnology.com/*`.
