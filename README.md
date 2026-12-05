# Khor Yu Yang — 3D Interactive Personal Portfolio

Interactive Three.js + Vite personal portfolio website for **Khor Yu Yang** — Year 1 Undergraduate at **Singapore University of Technology and Design (SUTD)** planning to enter **Computer Science and Design (CSD)** in Year 2, and **Singapore Polytechnic Diploma in Applied AI & Analytics** graduate.

Built as a lightweight, zero-backend static web application with a custom Three.js WebGL background scene, responsive editorial UI, light/dark theme support, SEO structured data, and automated GitHub Pages CI/CD deployment.

---

## Tech Stack

- **3D Engine:** [Three.js](https://threejs.org/) (`^0.175.0`) — interactive WebGL scene synchronized with section navigation, scroll progress, and color theme
- **Bundler:** [Vite](https://vite.dev/) (`^6.2.0`) — configured with `base: './'` so production assets work seamlessly on local preview, any GitHub Pages project subpath (`https://yuyang-khor.github.io/<repo-name>/`), or a custom domain
- **Typography:** Google Fonts (`Geist` & `Geist Mono`)
- **SEO & Social Sharing:** Semantic HTML5, OpenGraph, Twitter/X Cards, Schema.org `Person` JSON-LD, `robots.txt`, and `sitemap.xml`
- **CI/CD Hosting:** GitHub Actions (`.github/workflows/deploy.yml`) -> GitHub Pages global Fastly CDN (24/7 uptime, $0/month)

---

## Local Development

### Prerequisites

- **Node.js** 18+ (Node 22 LTS recommended)
- **npm** 9+

### Commands

```bash
# Install dependencies
npm install

# Start local Vite dev server with HMR
npm run dev

# Build optimized static bundle into ./dist
npm run build

# Preview production build locally
npm run preview
```

---

## Project Structure

```text
yuyang-khor-portfolio-3d/
├── .github/
│   └── workflows/
│       └── deploy.yml          # Auto-builds & deploys ./dist to GitHub Pages on push to main
├── public/
│   ├── images/                 # Portrait, Oracle Singapore internship, SportSG SPORTALYTICS FYP, NS & certification media (incl. test_fyp.pdf)
│   ├── favicon.svg             # Vector site icon (KYY monogram)
│   ├── robots.txt              # Search crawler directives
│   └── sitemap.xml             # XML sitemap for Google Search Console
├── src/
│   ├── data/
│   │   └── profile.js          # Structured portfolio content, projects, milestones & links
│   ├── styles/
│   │   └── main.css            # Responsive layout, typography & light/dark theme tokens
│   ├── three/
│   │   └── SceneController.js  # Three.js WebGL scene, particles/geometry & camera transitions
│   ├── ui/
│   │   └── renderApp.js        # Interactive DOM sections, tabs, lightbox, drawer & contact form
│   └── main.js                 # Application entry wiring Three.js scene + UI callbacks
├── index.html                  # SEO meta tags, OpenGraph, JSON-LD Schema.org & root mount nodes
├── vite.config.js              # Relative base ('./') build configuration
├── DEPLOYMENT_GUIDE.md         # Step-by-step GitHub Pages + Google Search Console handbook
└── package.json
```

---

## Deploying to a New GitHub Repository & Google Search

See **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** for the complete step-by-step handbook covering:

1. Creating a brand-new standalone GitHub repository (keeping your legacy `yuyang-khor.github.io` repository completely untouched) and pushing in 2 commands.
2. Activating GitHub Actions Pages publishing (`Settings -> Pages -> Source: GitHub Actions`).
3. How static Fastly CDN hosting keeps your site **live 24/7 forever for $0** with 45-second auto-deploys.
4. Indexing your portfolio on Google via **Google Search Console**.
