# GitHub to Hostinger Deployment Guide (`softwaresolutiontechnology.com`)

This repository includes an automated GitHub Actions pipeline (`.github/workflows/deploy-hostinger.yml`) and Apache SPA routing (`public/.htaccess`) so every push to `main` builds and deploys directly to Hostinger.

## Step 1: Store Project on GitHub
1. Create a new empty repository on GitHub (e.g., `smart-hrms-saas`).
2. Push this codebase from your terminal (or use AI Studio's **Save to GitHub** export if available):
   ```bash
   git remote add origin https://github.com/<your-username>/smart-hrms-saas.git
   git push -u origin main
   ```

## Step 2: Connect GitHub to Hostinger (Choose Either Method)

### Method A: GitHub Actions Auto-Deploy (Works on All Hostinger Shared, Cloud & Business Plans)
1. In **Hostinger hPanel → Files → FTP Accounts**, copy your:
   - FTP Hostname / IP (e.g., `ftp.softwaresolutiontechnology.com`)
   - FTP Username
   - FTP Password
   - Directory path (usually `./public_html/` or `./domains/softwaresolutiontechnology.com/public_html/`)
2. In your **GitHub Repository → Settings → Secrets and variables → Actions**, add:
   - `HOSTINGER_FTP_SERVER`
   - `HOSTINGER_FTP_USERNAME`
   - `HOSTINGER_FTP_PASSWORD`
   - `HOSTINGER_SERVER_DIR` (optional, defaults to `./public_html/`)
3. Every `git push` to `main` automatically runs `npm ci`, `npm run build`, and uploads `dist/` (including `.htaccess` and generated images) live to `softwaresolutiontechnology.com`.

### Method B: Hostinger hPanel Node.js / Git Web Hosting
1. In **Hostinger hPanel → Advanced → Git** (or **Websites → Deploy Node.js / Git App**), connect your GitHub repository (`main` branch).
2. Set Build Command to `npm install && npm run build` and Output Directory to `dist`.

## Step 3: Enable Google Sign-In on Your Live Domain
In **Firebase Console → Authentication → Settings → Authorized domains**, add:
- `softwaresolutiontechnology.com`
- `www.softwaresolutiontechnology.com`
