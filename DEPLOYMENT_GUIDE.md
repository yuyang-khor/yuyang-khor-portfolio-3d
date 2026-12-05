# Deployment & Google Search Indexing Guide

This guide walks through publishing **`yuyang-khor-portfolio-3d`** as a **brand-new, standalone GitHub repository** while leaving your existing `yuyang-khor.github.io` repository 100% untouched.

Because `vite.config.js` is configured with `base: './'`, all compiled JavaScript, CSS, images, and PDFs resolve automatically whether your site is hosted at `https://yuyang-khor.github.io/portfolio-3d/`, another repository name, or a custom root domain.

---

## Step 1: Create a New Public GitHub Repository & Push (2 Commands)

1. Go to **[https://github.com/new](https://github.com/new)** while signed in to `yuyang-khor`.
2. Fill in the repository settings:
   - **Repository name:** `yuyang-khor-portfolio-3d` *(recommended — already pre-configured in `public/sitemap.xml` and `public/robots.txt`, though any repo name such as `portfolio-3d` works seamlessly too)*
   - **Visibility:** **Public** *(required for free GitHub Pages hosting on personal accounts)*
   - **Initialize this repository with:** Leave **Add a README file**, **Add .gitignore**, and **Choose a license** **UNCHECKED** (this folder is already initialized with a clean `main` commit).
3. Click **Create repository**.
4. Open PowerShell or Terminal inside `yuyang-khor-portfolio-3d` and run these **2 commands** (replace `yuyang-khor-portfolio-3d` if you chose a different repo name):

```powershell
git remote add origin https://github.com/yuyang-khor/yuyang-khor-portfolio-3d.git
git push -u origin main
```

---

## Step 2: Enable GitHub Pages via GitHub Actions

1. Open your newly pushed repository on GitHub (`https://github.com/yuyang-khor/yuyang-khor-portfolio-3d`).
2. Click **Settings** (top tab bar) -> **Pages** (left sidebar under *Code and automation*).
3. Under **Build and deployment** -> **Source**, change the dropdown from *Deploy from a branch* to **GitHub Actions**.
4. Next:
   - Go to the **Actions** tab in your repository.
   - If the `Deploy Portfolio to GitHub Pages` workflow is already running from your initial push, wait ~45 seconds for the green checkmark.
   - If it did not run yet (because Pages was enabled right after pushing), click **Deploy Portfolio to GitHub Pages** on the left -> click **Run workflow** -> **Run workflow**.
5. Once complete, your portfolio is live at:
   ```text
   https://yuyang-khor.github.io/yuyang-khor-portfolio-3d/
   ```
   *(Replace `yuyang-khor-portfolio-3d` with whatever repository name you chose in Step 1.)*

---

## Step 3: Why It Stays Live 24/7 Forever for $0 (and How Updates Work)

### Why Your Site Never Sleeps or Spins Down
- Free backend hosting tiers (like Render, Heroku, or container sandboxes) run live Linux servers that **spin down / sleep** after 15 minutes of inactivity, causing 30-50 second cold-start delays for recruiters.
- Your Three.js portfolio compiles via Vite into pure **static assets** (`HTML`, `CSS`, `JS`, `WebGL shaders`, `JPEG/PNG/MP4/PDF`) inside `./dist`.
- GitHub Pages serves those static files directly from **GitHub's global Fastly CDN** with **HTTPS/TLS enabled automatically**:
  - **$0.00 / month forever**
  - **Zero cold starts** — loads instantaneously worldwide 24/7/365
  - **Zero server maintenance** — even your contact form works serverlessly via your Google Apps Script endpoint!

### Deploying Future Edits in ~45 Seconds
Whenever you update `src/data/profile.js`, add new SUTD projects, or swap photos in `public/images/`, run:

```powershell
git add .
git commit -m "Update portfolio projects"
git push
```

GitHub Actions automatically runs `npm ci && npm run build` in the cloud and publishes the fresh `./dist` bundle in ~45 seconds.

---

## Step 4: Make Your Portfolio Searchable on Google (Google Search Console)

To ensure recruiters searching **"Khor Yu Yang"** or **"Khor Yu Yang SUTD"** find your new 3D portfolio at the top of Google Search:

### 4.1 Confirm Canonical Sitemap URLs Match Your Chosen Repo Name
`public/sitemap.xml` and `public/robots.txt` default to `https://yuyang-khor.github.io/yuyang-khor-portfolio-3d/`. If you chose a different repository name (e.g. `portfolio-3d`), update the URL in both files to `https://yuyang-khor.github.io/<your-repo-name>/`, commit, and push.

### 4.2 Add a URL Prefix Property in Google Search Console
1. Visit **[Google Search Console](https://search.google.com/search-console/)** and sign in with your Google account.
2. Click the property selector (top-left) -> **Add property**.
3. Choose the **URL prefix** card on the right (NOT *Domain*, because `github.io` is shared) and enter your exact URL including the trailing slash:
   ```text
   https://yuyang-khor.github.io/yuyang-khor-portfolio-3d/
   ```
4. Click **Continue**.

### 4.3 Verify Ownership (Recommended: HTML Tag or HTML File)
- **Option A — HTML Meta Tag (Fastest):**
  1. Expand **Other verification methods** -> **HTML tag**.
  2. Copy the `<meta name="google-site-verification" content="..." />` tag provided by Google.
  3. Paste it inside `<head>` in `index.html`, then run:
     ```powershell
     git add index.html
     git commit -m "Add Google Search Console verification meta tag"
     git push
     ```
  4. Wait ~45 seconds for the GitHub Action to turn green, then click **Verify** in Google Search Console.
- **Option B — HTML File Upload:**
  1. Download the `googleXXXXXXXX.html` verification file from Search Console.
  2. Place it inside `public/` (Vite copies everything in `public/` straight to the root of `dist/`), commit, push, wait ~45s, and click **Verify**.

### 4.4 Submit `sitemap.xml` & Request Immediate Indexing
1. In the Google Search Console left sidebar, click **Sitemaps**.
2. Under *Add a new sitemap*, enter:
   ```text
   sitemap.xml
   ```
   and click **Submit**.
3. Next, click **URL Inspection** (or the top search bar in Search Console), paste `https://yuyang-khor.github.io/yuyang-khor-portfolio-3d/`, and press **Enter**.
4. Click **Request Indexing**. Googlebot will crawl your `<title>`, meta description, `<noscript>` summary, and Schema.org `Person` structured data (linking your SUTD, Singapore Polytechnic, LinkedIn, and GitHub profiles) typically within 24–72 hours!

---

## Bonus: Boost Ranking via Cross-Linking
Search engines rank personal sites significantly faster when authoritative profiles link directly to them:
- Add `https://yuyang-khor.github.io/yuyang-khor-portfolio-3d/` to your **GitHub profile Website field** (`github.com/yuyang-khor`)
- Add it to your **LinkedIn Contact Info / Featured section** (`linkedin.com/in/khor-yu-yang-006067212/`)
