import '../styles/gym-journey.css';
import { sportalyticsSummary, sportalyticsPhotos } from '../data/sportalytics.js';
import { icon, renderMonogramSVG } from './icons.js';
import { createModalController } from './lightbox.js';

const THEME_STORAGE_KEY = 'kyy-theme';

const NAV_SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Case Study' },
  { id: 'certifications', label: 'Credentials' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'contact', label: 'Contact' },
];

const METRIC_DESCRIPTIONS = {
  Retention: 'Multi-term youth programme continuation rate',
  Progression: 'Advancement across skill tiers & age cohorts',
  Conversion: 'Trial-to-active Academy & Club enrollment',
  Transfer: 'Cross-sport mobility across ActiveSG clubs',
};

function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toMailto(rawEmail = '') {
  const trimmed = String(rawEmail || '').trim();
  if (!trimmed) return 'mailto:yuyangkhor89@gmail.com';
  return trimmed.startsWith('mailto:') ? trimmed : `mailto:${trimmed}`;
}

function cleanEmail(rawEmail = '') {
  return String(rawEmail || '').replace(/^mailto:/i, '').trim();
}

function getStoredTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'dark';
}

function saveTheme(theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Mounts the full editorial portfolio UI and interactive systems.
 *
 * @param {HTMLElement} rootElement
 * @param {object} profileData
 * @param {{
 *   onSectionChange?: (sectionId: string) => void,
 *   onScrollProgress?: (progress: number) => void,
 *   onThemeChange?: (theme: 'dark' | 'light') => void
 * }} callbacks
 */
export function mountPortfolioUI(rootElement, profileData = {}, callbacks = {}) {
  if (!rootElement) return { destroy() {} };

  const meta = profileData?.meta ?? {};
  const roles = Array.isArray(profileData?.roles) && profileData.roles.length
    ? profileData.roles
    : ['Applied AI & Machine Learning', 'Computer Science & Design @ SUTD'];
  const socials = profileData?.socials ?? {};
  const heroStats = Array.isArray(profileData?.heroStats) ? profileData.heroStats : [];
  const about = profileData?.about ?? {};
  const paragraphs = Array.isArray(about?.paragraphs) ? about.paragraphs : [];
  const portraits = Array.isArray(about?.portraits) ? about.portraits.filter((p) => p?.src) : [];
  const skills = Array.isArray(about?.skills) ? about.skills : [];
  const education = Array.isArray(about?.education) ? about.education : [];
  const passions = Array.isArray(about?.passions) ? about.passions : [];
  const experiences = Array.isArray(profileData?.experience) ? profileData.experience : [];
  const featured = profileData?.featuredProject ?? {};
  const project = { ...featured, ...sportalyticsSummary, media: { ...featured.media, photos: sportalyticsPhotos } };
  const certifications = Array.isArray(profileData?.certifications) ? profileData.certifications : [];
  const leadership = profileData?.leadership ?? {};
  const milestones = Array.isArray(leadership?.milestones) ? leadership.milestones : [];

  const emailAddress = cleanEmail(meta?.email || socials?.email || 'yuyangkhor89@gmail.com');
  const mailtoHref = toMailto(socials?.email || emailAddress);

  // Split experience into featured entry (Oracle Singapore with gallery) & timeline entries
  const featuredExpIndex = Math.max(
    0,
    experiences.findIndex((exp) => Array.isArray(exp?.gallery) && exp.gallery.length > 0)
  );
  const featuredExp = experiences[featuredExpIndex] ?? experiences[0] ?? null;
  const secondaryExps = experiences.filter((_, idx) => idx !== featuredExpIndex);

  // Build project lightbox items (poster + team photos)
  const projectGalleryItems = [];
  if (project?.media?.poster?.src) {
    projectGalleryItems.push({
      src: project.media.poster.src,
      alt: project.media.poster.title || 'SPORTALYTICS Research Poster',
      title: project.media.poster.title || 'SPORTALYTICS Research Poster',
      caption: project.media.poster.caption || '',
    });
  }
  const projectPhotos = Array.isArray(project?.media?.photos) ? project.media.photos : [];
  projectPhotos.forEach((photo) => {
    if (photo?.src) {
      projectGalleryItems.push({
        src: photo.src,
        alt: photo.title || photo.caption || 'SportSG project photo',
        title: photo.title || 'SportSG Collaboration',
        caption: photo.caption || '',
      });
    }
  });

  const [handoverPhoto, ...teamPhotos] = projectPhotos;
  const firstPhotoIndex = project.media?.poster?.src ? 1 : 0;
  function renderProjectPhoto(photo, galleryIdx, attributes = '') {
    return `
    <article class="glass-card team-photo-card" ${attributes}>
      <button
        type="button"
        class="media-lightbox-trigger team-photo-trigger"
        data-project-media="${galleryIdx}"
        aria-label="Zoom ${escapeHtml(photo.title || 'SportSG Team Photo')}"
      >
        <img
          src="${escapeHtml(photo.src)}"
          alt="${escapeHtml(photo.title || photo.caption || 'SportSG Team Photo')}"
          loading="lazy"
        />
        <span class="media-zoom-pill">${icon('expand')} Zoom</span>
      </button>
      <div class="media-card-caption">
        <h4>${escapeHtml(photo.title || '')}</h4>
        <p>${escapeHtml(photo.caption || '')}</p>
      </div>
    </article>
    `;
  }

  // 1. Initialize Theme Immediately
  let currentTheme = getStoredTheme();
  document.documentElement.dataset.theme = currentTheme;
  callbacks.onThemeChange?.(currentTheme);

  // 2. Render Full Portfolio Markup
  rootElement.innerHTML = `
    <a class="skip-link" href="#home">Skip to content</a>

    <div class="ambient-vignette" aria-hidden="true"></div>

    <div class="scroll-progress-track" aria-hidden="true">
      <div class="scroll-progress-bar" data-scroll-progress></div>
    </div>

    <header class="site-header" data-site-header>
      <div class="header-inner container">
        <a class="brand-link" href="#home" aria-label="${escapeHtml(meta.name || 'Khor Yu Yang')} — Back to top">
          ${renderMonogramSVG('brand-monogram')}
          <span class="brand-text">
            <span class="brand-name">${escapeHtml(meta.name || 'Khor Yu Yang')}</span>
            <span class="brand-sub">SUTD · CSD &amp; Applied AI</span>
          </span>
        </a>

        <nav class="desktop-nav" aria-label="Primary sections">
          <ul class="nav-list">
            ${NAV_SECTIONS.map(
              (item, index) => `
              <li>
                <a
                  class="nav-link${index === 0 ? ' is-active' : ''}"
                  href="#${item.id}"
                  data-nav-link="${item.id}"
                  ${index === 0 ? 'aria-current="location"' : ''}
                >${escapeHtml(item.label)}</a>
              </li>
            `
            ).join('')}
          </ul>
        </nav>

        <div class="header-actions">
          <button
            type="button"
            class="theme-toggle-btn"
            data-theme-toggle
            aria-label="Toggle color theme"
            title="Switch Light / Dark theme"
          >
            <span class="theme-icon theme-icon-sun">${icon('sun')}</span>
            <span class="theme-icon theme-icon-moon">${icon('moon')}</span>
            <span class="theme-toggle-label" data-theme-label>${currentTheme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>

          <a class="btn btn-primary btn-sm header-cta-desktop" href="#contact">
            <span>Let's Connect</span>
          </a>

          <button
            type="button"
            class="icon-btn mobile-menu-btn"
            data-drawer-open
            aria-label="Open navigation menu"
            aria-expanded="false"
            aria-controls="mobile-nav-drawer"
          >
            ${icon('menu')}
          </button>
        </div>
      </div>
    </header>

    <div class="drawer-backdrop" data-drawer-backdrop hidden aria-hidden="true"></div>
    <aside
      id="mobile-nav-drawer"
      class="mobile-drawer"
      data-mobile-drawer
      aria-label="Mobile navigation"
      aria-hidden="true"
    >
      <div class="mobile-drawer-header">
        <a class="brand-link" href="#home" data-drawer-link>
          ${renderMonogramSVG('brand-monogram')}
          <span class="brand-text">
            <span class="brand-name">${escapeHtml(meta.name || 'Khor Yu Yang')}</span>
            <span class="brand-sub">Portfolio Navigation</span>
          </span>
        </a>
        <button type="button" class="icon-btn" data-drawer-close aria-label="Close navigation menu">
          ${icon('close')}
        </button>
      </div>

      <nav class="mobile-drawer-nav" aria-label="Mobile sections">
        ${NAV_SECTIONS.map(
          (item, index) => `
          <a
            class="mobile-nav-link${index === 0 ? ' is-active' : ''}"
            href="#${item.id}"
            data-nav-link="${item.id}"
            data-drawer-link
          >
            <span class="mobile-nav-index">0${index + 1}</span>
            <span>${escapeHtml(item.label)}</span>
            ${icon('arrowRight')}
          </a>
        `
        ).join('')}
      </nav>

      <div class="mobile-drawer-footer">
        <button type="button" class="btn btn-secondary btn-full" data-theme-toggle>
          <span class="theme-icon theme-icon-sun">${icon('sun')}</span>
          <span class="theme-icon theme-icon-moon">${icon('moon')}</span>
          <span>Switch Theme (<span data-theme-label>${currentTheme === 'dark' ? 'Dark' : 'Light'}</span>)</span>
        </button>
        <div class="drawer-socials">
          ${socials.linkedin ? `<a class="social-pill" href="${escapeHtml(socials.linkedin)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">${icon('linkedin')}</a>` : ''}
          ${socials.github ? `<a class="social-pill" href="${escapeHtml(socials.github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${icon('github')}</a>` : ''}
          ${socials.instagram ? `<a class="social-pill" href="${escapeHtml(socials.instagram)}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">${icon('instagram')}</a>` : ''}
          <a class="social-pill" href="${escapeHtml(mailtoHref)}" aria-label="Email">${icon('mail')}</a>
        </div>
      </div>
    </aside>

    <main class="portfolio-main">
      <!-- 01 / HERO -->
      <section id="home" class="section hero-section" data-section="home">
        <div class="container hero-container">
          <div class="hero-editorial is-visible">
            <div class="status-badge">
              <span class="status-pulse" aria-hidden="true"></span>
              <span>${escapeHtml(meta.statusBadge || 'SUTD Year 1 · CSD Track')}</span>
            </div>

            <p class="hero-eyebrow mono-label">${escapeHtml(meta.headline || 'Year 1 Undergraduate @ SUTD · Incoming CSD Pillar')}</p>

            <h1 class="hero-title">${escapeHtml(meta.name || 'Khor Yu Yang')}</h1>

            <div class="hero-role-row" aria-live="polite">
              <span class="role-prefix mono-label">Focus //</span>
              <span class="role-typewriter" data-typewriter>${escapeHtml(roles[0] || '')}</span>
              <span class="typewriter-cursor" aria-hidden="true"></span>
            </div>

            <p class="hero-tagline">
              ${escapeHtml(meta.tagline || '')}
            </p>

            <div class="hero-cta-group">
              <a class="btn btn-primary" href="#projects">
                <span>Explore Case Study</span>
                ${icon('arrowRight')}
              </a>
              <a class="btn btn-secondary" href="#experience">
                <span>Oracle Experience</span>
                ${icon('briefcase')}
              </a>
            </div>

            <div class="hero-quick-links" aria-label="Quick social and contact links">
              ${
                socials.linkedin
                  ? `<a class="quick-chip" href="${escapeHtml(socials.linkedin)}" target="_blank" rel="noopener noreferrer">
                      ${icon('linkedin')}
                      <span>LinkedIn</span>
                      ${icon('arrowUpRight')}
                    </a>`
                  : ''
              }
              ${
                socials.github
                  ? `<a class="quick-chip" href="${escapeHtml(socials.github)}" target="_blank" rel="noopener noreferrer">
                      ${icon('github')}
                      <span>GitHub</span>
                      ${icon('arrowUpRight')}
                    </a>`
                  : ''
              }
              <a class="quick-chip" href="${escapeHtml(mailtoHref)}">
                ${icon('mail')}
                <span>${escapeHtml(emailAddress)}</span>
              </a>
            </div>
          </div>

          ${
            heroStats.length
              ? `
              <div class="hero-stats-grid" aria-label="Key highlights">
                ${heroStats
                  .map(
                    (stat) => `
                  <article class="glass-card stat-card">
                    <span class="stat-value">${escapeHtml(stat.value)}</span>
                    <span class="stat-label">${escapeHtml(stat.label)}</span>
                  </article>
                `
                  )
                  .join('')}
              </div>
            `
              : ''
          }
        </div>
      </section>

      <!-- 02 / ABOUT, SKILLS, EDUCATION & PASSIONS -->
      <section id="about" class="section" data-section="about">
        <div class="container">
          <div class="section-header reveal-up">
            <span class="section-index mono-label">01 / Profile &amp; Foundations</span>
            <h2 class="section-title">Bridging Applied AI, Data Systems &amp; Human-Centered Design</h2>
            <p class="section-subtitle">
              From shipping enterprise Customer 360 integrations at Oracle Singapore and completed SAF 3SG leadership to pursuing Computer Science and Design (CSD) at SUTD.
            </p>
          </div>

          <div class="about-grid">
            <!-- Left: Interactive Portrait Carousel -->
            <div class="about-portrait-col reveal-up">
              <div class="glass-card portrait-card" data-portrait-tilt>
                <div class="portrait-viewport" data-portrait-viewport>
                  ${portraits
                    .map(
                      (portrait, idx) => `
                    <figure
                      class="portrait-slide${idx === 0 ? ' is-active' : ''}"
                      data-portrait-slide="${idx}"
                      aria-hidden="${idx === 0 ? 'false' : 'true'}"
                    >
                      <img
                        src="${escapeHtml(portrait.src)}"
                        alt="${escapeHtml(portrait.alt || meta.name || 'Khor Yu Yang')}"
                        loading="${idx === 0 ? 'eager' : 'lazy'}"
                      />
                    </figure>
                  `
                    )
                    .join('')}

                  <div class="portrait-overlay-top">
                    <span class="mono-pill" data-portrait-counter>01 / 0${portraits.length || 1}</span>
                    <button
                      type="button"
                      class="icon-btn icon-btn-glass"
                      data-portrait-zoom
                      aria-label="Expand portrait in full resolution"
                      title="Expand photo"
                    >
                      ${icon('expand')}
                    </button>
                  </div>

                  ${
                    portraits.length > 1
                      ? `
                    <button type="button" class="carousel-arrow carousel-prev" data-portrait-prev aria-label="Previous portrait">
                      ${icon('chevronLeft')}
                    </button>
                    <button type="button" class="carousel-arrow carousel-next" data-portrait-next aria-label="Next portrait">
                      ${icon('chevronRight')}
                    </button>
                  `
                      : ''
                  }
                </div>

                <div class="portrait-footer">
                  <p class="portrait-caption" data-portrait-caption>
                    ${escapeHtml(portraits[0]?.caption || '')}
                  </p>
                  ${
                    portraits.length > 1
                      ? `
                    <div class="portrait-dots" role="tablist" aria-label="Select portrait photo">
                      ${portraits
                        .map(
                          (_, idx) => `
                        <button
                          type="button"
                          class="portrait-dot${idx === 0 ? ' is-active' : ''}"
                          data-portrait-dot="${idx}"
                          aria-label="Show photo ${idx + 1}"
                          aria-selected="${idx === 0 ? 'true' : 'false'}"
                        ></button>
                      `
                        )
                        .join('')}
                    </div>
                  `
                      : ''
                  }
                </div>
              </div>
            </div>

            <!-- Right: Narrative + Interactive Segmented Tabs -->
            <div class="about-content-col reveal-up">
              <div class="glass-card bio-card">
                <div class="bio-meta-strip">
                  <span class="eyebrow-pill">${icon('graduationCap')} SUTD Year 1 · Incoming CSD</span>
                  <span class="eyebrow-pill eyebrow-pill-subtle">${icon('mapPin')} ${escapeHtml(meta.location || 'Singapore')}</span>
                </div>
                <div class="bio-paragraphs">
                  ${paragraphs.map((para) => `<p>${escapeHtml(para)}</p>`).join('')}
                </div>
              </div>

              <div class="glass-card tabs-container-card" data-about-tabs>
                <div class="segmented-tabs" role="tablist" aria-label="Profile dimensions">
                  <button
                    type="button"
                    role="tab"
                    id="tab-btn-skills"
                    class="seg-tab-btn is-active"
                    aria-selected="true"
                    aria-controls="tab-panel-skills"
                    data-tab-target="skills"
                  >
                    ${icon('cpu')}
                    <span>Skills &amp; Stack</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="tab-btn-education"
                    class="seg-tab-btn"
                    aria-selected="false"
                    aria-controls="tab-panel-education"
                    data-tab-target="education"
                  >
                    ${icon('graduationCap')}
                    <span>Education</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="tab-btn-passions"
                    class="seg-tab-btn"
                    aria-selected="false"
                    aria-controls="tab-panel-passions"
                    data-tab-target="passions"
                  >
                    ${icon('flame')}
                    <span>Passions</span>
                  </button>
                </div>

                <!-- Panel 1: Skills & Stack -->
                <div
                  id="tab-panel-skills"
                  role="tabpanel"
                  aria-labelledby="tab-btn-skills"
                  class="tab-panel is-active"
                  data-tab-panel="skills"
                >
                  <div class="skills-stack-list">
                    ${skills
                      .map(
                        (skill) => `
                      <article class="skill-domain-card">
                        <div class="skill-domain-head">
                          ${
                            skill.iconImage
                              ? `<div class="skill-icon-thumb">
                                  <img src="${escapeHtml(skill.iconImage)}" alt="${escapeHtml(skill.category)}" loading="lazy" />
                                </div>`
                              : `<div class="skill-icon-thumb skill-icon-svg">${icon('layers')}</div>`
                          }
                          <div>
                            <h3 class="skill-domain-title">${escapeHtml(skill.category)}</h3>
                            <p class="skill-domain-sub">${escapeHtml(skill.subtitle || '')}</p>
                          </div>
                        </div>
                        <p class="skill-domain-desc">${escapeHtml(skill.description || '')}</p>
                        <div class="tag-cloud">
                          ${(skill.tags ?? [])
                            .map((tag) => `<span class="tech-tag">${escapeHtml(tag)}</span>`)
                            .join('')}
                        </div>
                      </article>
                    `
                      )
                      .join('')}
                  </div>
                </div>

                <!-- Panel 2: Education -->
                <div
                  id="tab-panel-education"
                  role="tabpanel"
                  aria-labelledby="tab-btn-education"
                  class="tab-panel"
                  data-tab-panel="education"
                  hidden
                >
                  <div class="edu-timeline">
                    ${education
                      .map(
                        (edu) => `
                      <article class="edu-item${edu.current ? ' is-current' : ''}">
                        <div class="edu-logo-wrap">
                          ${
                            edu.logo
                              ? `<img src="${escapeHtml(edu.logo)}" alt="${escapeHtml(edu.institution)}" loading="lazy" />`
                              : icon('graduationCap')
                          }
                        </div>
                        <div class="edu-body">
                          <div class="edu-top-row">
                            <span class="mono-label edu-period">${escapeHtml(edu.period)}</span>
                            ${
                              edu.current
                                ? `<span class="current-pill"><span class="status-pulse"></span>CURRENT · YEAR 1 → CSD</span>`
                                : ''
                            }
                          </div>
                          <h3 class="edu-degree">${escapeHtml(edu.degree)}</h3>
                          <p class="edu-inst">${escapeHtml(edu.institution)}</p>
                          <p class="edu-desc">${escapeHtml(edu.description || '')}</p>
                        </div>
                      </article>
                    `
                      )
                      .join('')}
                  </div>
                </div>

                <!-- Panel 3: Passions -->
                <div
                  id="tab-panel-passions"
                  role="tabpanel"
                  aria-labelledby="tab-btn-passions"
                  class="tab-panel"
                  data-tab-panel="passions"
                  hidden
                >
                  <section class="gym-journey" aria-labelledby="gym-journey-title">
                    <h3 id="gym-journey-title">My gym journey</h3>
                    <p>I started going to the gym in 2022. Looking back at these photos is how I notice changes I miss from week to week.</p>
                    <div class="gym-timeline">
                      <figure><img loading="lazy" src="./images/strength-training/2019.jpg" alt="Secondary 3, 2019"><figcaption><time>2019</time><h4>Secondary 3</h4><p>Before I started going to the gym.</p></figcaption></figure>
                      <figure><img loading="lazy" src="./images/strength-training/2022.jpg" alt="Getting started, 2022"><figcaption><time>2022</time><h4>Getting started</h4><p>My first year of strength training.</p></figcaption></figure>
                      <figure><img loading="lazy" src="./images/strength-training/2023.jpg" alt="One year in, 2023"><figcaption><time>2023</time><h4>One year in</h4><p>A progress photo from June.</p></figcaption></figure>
                      <figure><img loading="lazy" src="./images/strength-training/2026.jpg" alt="Four years on, 2026"><figcaption><time>2026</time><h4>Four years on</h4><p>An August check-in.</p></figcaption></figure>
                    </div>
                  </section>
                  <div class="passions-grid">
                    ${passions
                      .map(
                        (passion, idx) => `
                      <article class="passion-card">
                        ${
                          passion.image
                            ? `
                          <button
                            type="button"
                            class="passion-media-btn"
                            data-passion-lightbox="${idx}"
                            aria-label="Inspect ${escapeHtml(passion.title)} photo"
                          >
                            <img src="${escapeHtml(passion.image)}" alt="${escapeHtml(passion.title)}" loading="lazy" />
                            <span class="media-zoom-pill">${icon('expand')} Zoom</span>
                          </button>
                        `
                            : ''
                        }
                        <div class="passion-copy">
                          <h3 class="passion-title">${escapeHtml(passion.title)}</h3>
                          <p class="passion-desc">${escapeHtml(passion.description || '')}</p>
                        </div>
                      </article>
                    `
                      )
                      .join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 03 / EXPERIENCE & ORACLE SINGAPORE BENTO GALLERY -->
      <section id="experience" class="section" data-section="experience">
        <div class="container">
          <div class="section-header reveal-up">
            <span class="section-index mono-label">02 / Industry &amp; Operations</span>
            <h2 class="section-title">Enterprise Engineering &amp; Operational Experience</h2>
            <p class="section-subtitle">
              Building live REST API customer intelligence solutions at Oracle Singapore alongside completed military leadership and high-tempo operations.
            </p>
          </div>

          ${
            featuredExp
              ? `
            <article class="glass-card featured-exp-card reveal-up">
              <div class="featured-exp-header">
                <div class="featured-exp-title-group">
                  <div class="exp-badge-row">
                    <span class="eyebrow-pill">${icon('sparkles')} ${escapeHtml(featuredExp.badge || 'Featured Experience')}</span>
                    <span class="mono-pill">${escapeHtml(featuredExp.period || '')}</span>
                    ${
                      featuredExp.location
                        ? `<span class="mono-pill">${icon('mapPin')} ${escapeHtml(featuredExp.location)}</span>`
                        : ''
                    }
                  </div>
                  <h3 class="featured-exp-role">${escapeHtml(featuredExp.role)}</h3>
                  <p class="featured-exp-company">${escapeHtml(featuredExp.company)}</p>
                </div>
              </div>

              <p class="featured-exp-summary">${escapeHtml(featuredExp.summary || '')}</p>

              <ul class="highlight-list">
                ${(featuredExp.highlights ?? [])
                  .map(
                    (bullet) => `
                  <li>
                    <span class="bullet-icon" aria-hidden="true">${icon('check')}</span>
                    <span>${escapeHtml(bullet)}</span>
                  </li>
                `
                  )
                  .join('')}
              </ul>

              <div class="tag-cloud">
                ${(featuredExp.techTags ?? [])
                  .map((tag) => `<span class="tech-tag">${escapeHtml(tag)}</span>`)
                  .join('')}
              </div>

              ${
                Array.isArray(featuredExp.gallery) && featuredExp.gallery.length
                  ? `
                <div class="oracle-gallery-block">
                  <div class="gallery-block-header">
                    <div>
                      <span class="mono-label">Oracle Singapore Moments · ${featuredExp.gallery.length} Photos</span>
                      <h4 class="gallery-block-title">Inside Solution Engineering @ Oracle Singapore</h4>
                    </div>
                    <button
                      type="button"
                      class="btn btn-secondary btn-sm"
                      data-oracle-photo="0"
                    >
                      ${icon('expand')}
                      <span>Open Lightbox Gallery</span>
                    </button>
                  </div>

                  <div class="oracle-bento-grid">
                    ${featuredExp.gallery
                      .map(
                        (img, idx) => `
                      <button
                        type="button"
                        class="bento-photo-item bento-slot-${idx + 1}"
                        data-oracle-photo="${idx}"
                        aria-label="Open photo ${idx + 1}: ${escapeHtml(img.caption || img.alt || 'Oracle Singapore')}"
                      >
                        <img
                          src="${escapeHtml(img.src)}"
                          alt="${escapeHtml(img.alt || img.caption || `Oracle Singapore photo ${idx + 1}`)}"
                          loading="lazy"
                        />
                        <span class="bento-zoom-chip" aria-hidden="true">${icon('expand')}</span>
                        <span class="bento-caption-bar">
                          <span class="bento-index mono-label">0${idx + 1}</span>
                          <span class="bento-caption-text">${escapeHtml(img.caption || img.alt || '')}</span>
                        </span>
                      </button>
                    `
                      )
                      .join('')}
                  </div>
                </div>
              `
                  : ''
              }
            </article>
          `
              : ''
          }

          ${
            secondaryExps.length
              ? `
            <div class="secondary-exp-grid">
              ${secondaryExps
                .map(
                  (exp) => `
                <article class="glass-card compact-exp-card reveal-up">
                  <div class="compact-exp-top">
                    <span class="eyebrow-pill eyebrow-pill-subtle">${escapeHtml(exp.badge || exp.location || 'Experience')}</span>
                    <span class="mono-label">${escapeHtml(exp.period || '')}</span>
                  </div>
                  <h3 class="compact-exp-role">${escapeHtml(exp.role)}</h3>
                  <p class="compact-exp-company">${escapeHtml(exp.company)} · ${escapeHtml(exp.location || 'Singapore')}</p>
                  <p class="compact-exp-summary">${escapeHtml(exp.summary || '')}</p>
                  <ul class="highlight-list highlight-list-compact">
                    ${(exp.highlights ?? [])
                      .map(
                        (bullet) => `
                      <li>
                        <span class="bullet-icon" aria-hidden="true">${icon('check')}</span>
                        <span>${escapeHtml(bullet)}</span>
                      </li>
                    `
                      )
                      .join('')}
                  </ul>
                  <div class="tag-cloud">
                    ${(exp.techTags ?? [])
                      .map((tag) => `<span class="tech-tag">${escapeHtml(tag)}</span>`)
                      .join('')}
                  </div>
                </article>
              `
                )
                .join('')}
            </div>
          `
              : ''
          }
        </div>
      </section>

      <!-- 04 / SPORTALYTICS FEATURED CASE STUDY -->
      <section id="projects" class="section" data-section="projects">
        <div class="container">
          <div class="section-header reveal-up">
            <span class="section-index mono-label">03 / ${escapeHtml(project.eyebrow || 'Featured Case Study')}</span>
            <h2 class="section-title">${escapeHtml(project.title || 'SPORTALYTICS')}</h2>
            <p class="section-subtitle">${escapeHtml(project.subtitle || '')}</p>
          </div>

          <!-- Executive Summary Header Card -->
          <div class="glass-card case-overview-card reveal-up">
            <div class="case-meta-bar">
              <span class="eyebrow-pill">${icon('award')} Client: ${escapeHtml(project.client || 'Sport Singapore')}</span>
              <span class="mono-pill">${icon('calendar')} ${escapeHtml(project.period || 'Apr 2023 – Aug 2023')}</span>
            </div>
            <p class="case-summary-lead">${escapeHtml(project.summary || '')}</p>
            <div class="tag-cloud">
              ${(project.techTags ?? [])
                .map((tag) => `<span class="tech-tag tech-tag-accent">${escapeHtml(tag)}</span>`)
                .join('')}
            </div>
          </div>

          <!-- 3-Column Breakdown: Challenge, Solution, Impact & Metrics -->
          <div class="case-pillars-grid">
            <article class="glass-card case-pillar-card reveal-up">
              <div class="pillar-icon-wrap">${icon('target')}</div>
              <span class="mono-label pillar-step">01 · Problem Statement</span>
              <h3 class="pillar-title">The Challenge</h3>
              <p class="pillar-text">${escapeHtml(project.challenge || '')}</p>
            </article>

            <article class="glass-card case-pillar-card reveal-up">
              <div class="pillar-icon-wrap">${icon('cpu')}</div>
              <span class="mono-label pillar-step">02 · Architecture &amp; ML</span>
              <h3 class="pillar-title">AI &amp; Data Solution</h3>
              <p class="pillar-text">${escapeHtml(project.solution || '')}</p>
            </article>

            <article class="glass-card case-pillar-card case-pillar-impact reveal-up">
              <div class="pillar-icon-wrap">${icon('trendingUp')}</div>
              <span class="mono-label pillar-step">03 · Measurable Value</span>
              <h3 class="pillar-title">Impact &amp; Analytical Metrics</h3>
              <p class="pillar-text">${escapeHtml(project.impact || '')}</p>

              ${
                Array.isArray(project.metrics) && project.metrics.length
                  ? `
                <div class="kpi-metrics-grid" aria-label="Engineered behavioral KPIs">
                  ${project.metrics
                    .map((metric) => {
                      const label = typeof metric === 'string' ? metric : metric?.label || '';
                      const desc =
                        typeof metric === 'object' && metric?.description
                          ? metric.description
                          : METRIC_DESCRIPTIONS[label] || 'Custom ActiveSG behavioral KPI';
                      return `
                        <div class="kpi-chip">
                          <span class="kpi-chip-name">${escapeHtml(label)}</span>
                          <span class="kpi-chip-desc">${escapeHtml(desc)}</span>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              `
                  : ''
              }
            </article>
          </div>

          <!-- Executive Commendation Highlight Card (Joey Teo, SportSG) -->
          ${
            project.testimonial?.quote
              ? `
            <article class="glass-card testimonial-highlight-card reveal-up">
              <div class="testimonial-quote-mark" aria-hidden="true">${icon('quote')}</div>
              <div class="testimonial-content">
                <div class="testimonial-eyebrow-row">
                  <span class="eyebrow-pill">${icon('shieldCheck')} Executive Commendation · ${escapeHtml(project.testimonial.organization || 'Sport Singapore')}</span>
                  ${project.testimonial.date ? `<span class="mono-label">${escapeHtml(project.testimonial.date)}</span>` : ''}
                </div>

                <blockquote class="testimonial-quote">
                  “${escapeHtml(project.testimonial.quote)}”
                </blockquote>

                <div class="testimonial-footer">
                  <div class="testimonial-author-block">
                    <strong class="testimonial-author">${escapeHtml(project.testimonial.author || 'Joey Teo')}</strong>
                    <span class="testimonial-role">
                      ${escapeHtml(project.testimonial.role || '')}${project.testimonial.organization ? ` · ${escapeHtml(project.testimonial.organization)}` : ''}
                    </span>
                  </div>

                  ${
                    project.testimonial.pdfUrl
                      ? `
                    <div class="testimonial-actions">
                      <button
                        type="button"
                        class="btn btn-primary btn-sm"
                        data-open-pdf="${escapeHtml(project.testimonial.pdfUrl)}"
                        data-pdf-doc-title="Official Letter of Commendation — ${escapeHtml(project.testimonial.organization || 'Sport Singapore')}"
                      >
                        ${icon('fileText')}
                        <span>Preview Letter (Modal)</span>
                      </button>
                      <a
                        class="btn btn-secondary btn-sm"
                        href="${escapeHtml(project.testimonial.pdfUrl)}"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>Open Official PDF</span>
                        ${icon('arrowUpRight')}
                      </a>
                    </div>
                  `
                      : ''
                  }
                </div>
              </div>
            </article>
          `
              : ''
          }

          <!-- Media Showcase: Research Poster, Team Photos & 16:9 Video Walkthrough -->
          <div class="project-media-layout reveal-up">
            ${
              project.media?.poster?.src
                ? `
              <article class="glass-card media-poster-card">
                <button
                  type="button"
                  class="media-lightbox-trigger poster-trigger"
                  data-project-media="0"
                  aria-label="Zoom ${escapeHtml(project.media.poster.title || 'SPORTALYTICS Research Poster')}"
                >
                  <img
                    src="${escapeHtml(project.media.poster.src)}"
                    alt="${escapeHtml(project.media.poster.title || 'SPORTALYTICS Research Poster')}"
                    loading="lazy"
                  />
                  <span class="media-zoom-pill">${icon('expand')} High-Res Poster</span>
                </button>
                <div class="media-card-caption">
                  <h4>${escapeHtml(project.media.poster.title || 'Research Poster')}</h4>
                  <p>${escapeHtml(project.media.poster.caption || '')}</p>
                </div>
              </article>
            `
                : ''
            }

            <div class="media-right-stack">
              ${
                project.media?.video?.src
                  ? `
                <article class="glass-card video-showcase-card">
                  <div class="video-window-bar">
                    <div class="window-dots" aria-hidden="true">
                      <span></span><span></span><span></span>
                    </div>
                    <span class="window-title mono-label">
                      ${icon('video')} ${escapeHtml(project.media.video.title || 'Interactive Solution Walkthrough')}
                    </span>
                  </div>
                  <div class="video-frame-16x9">
                    <video
                      controls
                      preload="metadata"
                      playsinline
                    >
                      <source src="${escapeHtml(project.media.video.src)}" type="video/mp4" />
                      Your browser does not support embedded HTML5 video.
                    </video>
                  </div>
                  <div class="media-card-caption">
                    <p>${escapeHtml(project.media.video.caption || '')}</p>
                  </div>
                </article>
              `
                  : ''
              }

              ${handoverPhoto ? renderProjectPhoto(handoverPhoto, firstPhotoIndex) : ''}

              ${teamPhotos.length ? `
                <section data-team-gallery aria-labelledby="sportalytics-team-heading">
                  <h3 id="sportalytics-team-heading" class="pillar-title">Project team photos</h3>
                  ${teamPhotos.map((photo, index) => renderProjectPhoto(
                    photo, firstPhotoIndex + index + 1, index === 0 ? 'data-team-slide' : 'data-team-slide hidden'
                  )).join('')}
                  ${teamPhotos.length > 1 ? `
                    <div class="testimonial-actions" aria-label="Team photo controls">
                      <button type="button" class="btn btn-secondary btn-sm" data-team-toggle></button>
                      <button type="button" class="btn btn-secondary btn-sm" data-team-next>Next photo</button>
                    </div>` : ''}
                </section>
              `
                  : ''
              }
            </div>
          </div>

          <article class="glass-card case-overview-card reveal-up" id="google-buildathon">
            <span class="mono-label">Google &amp; 65Labs · December 2026</span>
            <h3 class="pillar-title">Gemini Buildathon · ReturnRight SG</h3>
            <p class="pillar-text">Christopher Chng and I built ReturnRight SG to help people find nearby beverage container return machines and check their capacity. We used location-based challenges and points to make recycling a little more fun.</p>
            <div class="buildathon-photos" role="region" aria-label="Buildathon photos" tabindex="0">
              <a href="./images/buildathon/1.webp"><img src="./images/buildathon/1.webp" alt="Our group at the Buildathon entrance" loading="lazy"></a>
              <a href="./images/buildathon/2.webp"><img src="./images/buildathon/2.webp" alt="A group photo at the Google office" loading="lazy"></a>
              <a href="./images/buildathon/3.webp"><img src="./images/buildathon/3.webp" alt="Friends at the Gemini Buildathon" loading="lazy"></a>
              <a href="./images/buildathon/4.webp"><img src="./images/buildathon/4.webp" alt="Buildathon participants with their event badges" loading="lazy"></a>
              <a href="./images/buildathon/5.webp"><img src="./images/buildathon/5.webp" alt="Just Build Lah! event slide" loading="lazy"></a>
              <a href="./images/buildathon/6.webp"><img src="./images/buildathon/6.webp" alt="ReturnRight SG map and return machine details" loading="lazy"></a>
            </div>
          </article>
        </div>
      </section>

      <!-- 05 / VERIFIED CERTIFICATIONS & CREDENTIALS -->
      <section id="certifications" class="section" data-section="certifications">
        <div class="container">
          <div class="section-header reveal-up">
            <span class="section-index mono-label">04 / Verified Credentials</span>
            <h2 class="section-title">Cloud AI, Visual Analytics &amp; AI Governance Certifications</h2>
            <p class="section-subtitle">
              Industry-recognized credentials spanning Oracle Cloud Infrastructure AI, Microsoft Azure AI, Tableau Desktop, and Responsible AI Ethics.
            </p>
          </div>

          <div class="certs-grid">
            ${certifications
              .map((cert, idx) => {
                const isExternal = cert.credentialType === 'external';
                return `
                  <article class="glass-card cert-card reveal-up">
                    <div class="cert-preview-strip">
                      ${
                        !isExternal && cert.credentialUrl
                          ? `
                        <button
                          type="button"
                          class="cert-thumb-btn"
                          data-cert-lightbox="${idx}"
                          aria-label="Inspect ${escapeHtml(cert.title)} certificate"
                        >
                          <img
                            src="${escapeHtml(cert.credentialUrl)}"
                            alt="${escapeHtml(cert.title)} certificate"
                            loading="lazy"
                          />
                          <span class="media-zoom-pill">${icon('expand')} Inspect</span>
                        </button>
                      `
                          : `
                        <a
                          class="cert-external-visual"
                          href="${escapeHtml(cert.credentialUrl || '#')}"
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Verify ${escapeHtml(cert.title)} on Credly"
                        >
                          <div class="credly-badge-emblem">
                            ${icon('shieldCheck')}
                            <span class="mono-label">AI-900 · VERIFIED DIGITAL BADGE</span>
                          </div>
                          <span class="credly-host-tag">credly.com ${icon('arrowUpRight')}</span>
                        </a>
                      `
                      }
                    </div>

                    <div class="cert-card-body">
                      <div class="cert-meta-row">
                        <span class="eyebrow-pill eyebrow-pill-subtle">${icon('award')} ${escapeHtml(cert.issuer || '')}</span>
                        <span class="mono-label">${escapeHtml(cert.year || '')}</span>
                      </div>

                      <h3 class="cert-title">${escapeHtml(cert.title)}</h3>
                      <p class="cert-desc">${escapeHtml(cert.description || '')}</p>

                      <div class="tag-cloud">
                        ${(cert.tags ?? [])
                          .map((tag) => `<span class="tech-tag">${escapeHtml(tag)}</span>`)
                          .join('')}
                      </div>

                      <div class="cert-actions">
                        ${
                          isExternal
                            ? `
                          <a
                            class="btn btn-secondary btn-sm"
                            href="${escapeHtml(cert.credentialUrl || '#')}"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>Verify on Credly</span>
                            ${icon('arrowUpRight')}
                          </a>
                        `
                            : `
                          <button
                            type="button"
                            class="btn btn-secondary btn-sm"
                            data-cert-lightbox="${idx}"
                          >
                            ${icon('expand')}
                            <span>View Certificate</span>
                          </button>
                        `
                        }
                      </div>
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>
        </div>
      </section>

      <!-- 06 / LEADERSHIP — SAF 3SG NATIONAL SERVICE JOURNEY (COMPLETED) -->
      <section id="leadership" class="section" data-section="leadership">
        <div class="container">
          <div class="section-header reveal-up">
            <div class="leadership-status-row">
              <span class="section-index mono-label">05 / Leadership &amp; Service</span>
              <span class="completed-status-pill">
                ${icon('shieldCheck')}
                <span>Status: ${escapeHtml(leadership.status || 'Completed (ORD)')}</span>
              </span>
            </div>
            <h2 class="section-title">${escapeHtml(leadership.title || 'National Service Leadership Journey')}</h2>
            <p class="section-subtitle">${escapeHtml(leadership.subtitle || '')}</p>
            ${leadership.summary ? `<p class="leadership-lead">${escapeHtml(leadership.summary)}</p>` : ''}
          </div>

          <div class="milestones-grid">
            ${milestones
              .map((ms, mIdx) => {
                const imgs = Array.isArray(ms.images) ? ms.images.filter((i) => i?.src) : [];
                return `
                  <article class="glass-card milestone-card reveal-up" data-milestone-card="${mIdx}">
                    <div class="milestone-top-meta">
                      <span class="mono-pill">0${mIdx + 1} · ${escapeHtml(ms.date || '')}</span>
                      <span class="eyebrow-pill eyebrow-pill-subtle">${escapeHtml(ms.badge || '')}</span>
                    </div>

                    <h3 class="milestone-title">${escapeHtml(ms.title)}</h3>
                    <p class="milestone-desc">${escapeHtml(ms.description || '')}</p>

                    ${
                      imgs.length
                        ? `
                      <div class="milestone-media-widget" data-ms-widget="${mIdx}">
                        <button
                          type="button"
                          class="milestone-stage-btn"
                          data-ms-zoom="${mIdx}"
                          aria-label="Zoom ${escapeHtml(ms.title)} photo"
                        >
                          <img
                            class="milestone-main-img"
                            data-ms-main-img
                            src="${escapeHtml(imgs[0].src)}"
                            alt="${escapeHtml(imgs[0].alt || ms.title)}"
                            loading="lazy"
                          />
                          <span class="media-zoom-pill">${icon('expand')} Zoom</span>
                        </button>
                        <p class="milestone-img-caption" data-ms-caption>
                          ${escapeHtml(imgs[0].caption || '')}
                        </p>

                        ${
                          imgs.length > 1
                            ? `
                          <div class="milestone-thumbs" role="group" aria-label="Switch milestone photo">
                            ${imgs
                              .map(
                                (img, iIdx) => `
                              <button
                                type="button"
                                class="ms-thumb-btn${iIdx === 0 ? ' is-active' : ''}"
                                data-ms-switch="${mIdx}"
                                data-ms-img-idx="${iIdx}"
                                aria-label="View photo ${iIdx + 1}: ${escapeHtml(img.caption || img.alt || '')}"
                              >
                                <img
                                  src="${escapeHtml(img.src)}"
                                  alt="${escapeHtml(img.alt || `${ms.title} ${iIdx + 1}`)}"
                                  loading="lazy"
                                />
                                <span>${iIdx === 0 ? 'Solo' : 'Cohort'}</span>
                              </button>
                            `
                              )
                              .join('')}
                          </div>
                        `
                            : ''
                        }
                      </div>
                    `
                        : `
                      <div class="ord-transition-panel">
                        <div class="ord-route-row">
                          <div class="ord-node">
                            <span class="mono-label">SAF · 3SG</span>
                            <strong>Completed NS (ORD)</strong>
                          </div>
                          <span class="ord-arrow" aria-hidden="true">${icon('arrowRight')}</span>
                          <div class="ord-node ord-node-active">
                            <span class="mono-label">SUTD · 2026</span>
                            <strong>Year 1 → CSD Track</strong>
                          </div>
                        </div>
                        <p class="ord-note">
                          Full-time National Service completed with operational readiness—now channeling disciplined team execution into software &amp; AI engineering at SUTD.
                        </p>
                      </div>
                    `
                    }
                  </article>
                `;
              })
              .join('')}
          </div>
        </div>
      </section>

      <!-- 07 / CONTACT -->
      <section id="contact" class="section contact-section" data-section="contact">
        <div class="container">
          <div class="section-header reveal-up">
            <span class="section-index mono-label">06 / Let's Connect</span>
            <h2 class="section-title">Open to Internships, AI Projects &amp; Engineering Conversations</h2>
            <p class="section-subtitle">
              Whether you are hiring for software, data, or applied AI roles—or want to collaborate on a new build at SUTD—I would love to hear from you.
            </p>
          </div>

          <div class="contact-grid">
            <!-- Left Column: Direct Email Copy + Social Channels -->
            <div class="glass-card contact-info-card reveal-up">
              <div class="status-badge">
                <span class="status-pulse" aria-hidden="true"></span>
                <span>Available for Internships &amp; Collaborations</span>
              </div>

              <h3 class="contact-card-heading">Direct Reach</h3>
              <p class="contact-card-copy">
                Based in <strong>${escapeHtml(meta.location || 'Singapore')}</strong> · Year 1 Undergraduate at <strong>SUTD</strong> (Incoming Computer Science and Design Pillar).
              </p>

              <div class="email-copy-box">
                <div class="email-copy-meta">
                  <span class="mono-label">Primary Email</span>
                  <a class="email-address-link" href="${escapeHtml(mailtoHref)}">${escapeHtml(emailAddress)}</a>
                </div>
                <button
                  type="button"
                  class="btn btn-secondary btn-sm copy-email-btn"
                  data-copy-email="${escapeHtml(emailAddress)}"
                >
                  <span class="copy-icon-default">${icon('copy')}</span>
                  <span class="copy-icon-done" hidden>${icon('check')}</span>
                  <span data-copy-label>Copy Email</span>
                </button>
              </div>

              <div class="social-cards-stack">
                ${
                  socials.linkedin
                    ? `
                  <a class="social-connect-card" href="${escapeHtml(socials.linkedin)}" target="_blank" rel="noopener noreferrer">
                    <span class="social-card-icon">${icon('linkedin')}</span>
                    <span class="social-card-body">
                      <strong>LinkedIn</strong>
                      <span>Connect professionally &amp; view updates</span>
                    </span>
                    <span class="social-card-arrow">${icon('arrowUpRight')}</span>
                  </a>
                `
                    : ''
                }
                ${
                  socials.github
                    ? `
                  <a class="social-connect-card" href="${escapeHtml(socials.github)}" target="_blank" rel="noopener noreferrer">
                    <span class="social-card-icon">${icon('github')}</span>
                    <span class="social-card-body">
                      <strong>GitHub</strong>
                      <span>Explore repositories, ML &amp; web code</span>
                    </span>
                    <span class="social-card-arrow">${icon('arrowUpRight')}</span>
                  </a>
                `
                    : ''
                }
                ${
                  socials.instagram
                    ? `
                  <a class="social-connect-card" href="${escapeHtml(socials.instagram)}" target="_blank" rel="noopener noreferrer">
                    <span class="social-card-icon">${icon('instagram')}</span>
                    <span class="social-card-body">
                      <strong>Instagram</strong>
                      <span>Basketball, life &amp; snapshots (@yxyxngg)</span>
                    </span>
                    <span class="social-card-arrow">${icon('arrowUpRight')}</span>
                  </a>
                `
                    : ''
                }
              </div>
            </div>

            <!-- Right Column: Live Google Sheets Form -->
            <div class="glass-card contact-form-card reveal-up">
              <h3 class="contact-card-heading">Send a Message</h3>
              <p class="contact-card-copy">
                Messages go directly to my inbox tracker—I typically respond within 24–48 hours.
              </p>

              <form class="contact-form" data-contact-form novalidate>
                <div class="form-field">
                  <label for="contact-name">Your Name</label>
                  <input
                    id="contact-name"
                    name="Name"
                    type="text"
                    required
                    autocomplete="name"
                    placeholder="Jane Tan"
                  />
                </div>

                <div class="form-field">
                  <label for="contact-email">Email Address</label>
                  <input
                    id="contact-email"
                    name="Email"
                    type="email"
                    required
                    autocomplete="email"
                    placeholder="jane@company.com"
                  />
                </div>

                <div class="form-field">
                  <label for="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    name="Message"
                    rows="5"
                    required
                    placeholder="Hi Yu Yang, I'd love to chat about an AI / software engineering opportunity..."
                  ></textarea>
                </div>

                <button type="submit" class="btn btn-primary btn-full contact-submit-btn" data-submit-btn>
                  <span class="submit-default-content">
                    <span>Send Message</span>
                    ${icon('send')}
                  </span>
                  <span class="submit-loading-content" hidden>
                    ${icon('loader')}
                    <span>Sending...</span>
                  </span>
                </button>

                <div class="form-status" data-form-status role="status" aria-live="polite" hidden></div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="footer-brand-col">
          <a class="brand-link" href="#home">
            ${renderMonogramSVG('brand-monogram')}
            <span class="brand-text">
              <span class="brand-name">${escapeHtml(meta.name || 'Khor Yu Yang')}</span>
              <span class="brand-sub">Year 1 Undergraduate @ SUTD · Incoming CSD Pillar</span>
            </span>
          </a>
          <p class="footer-note">
            Crafted with Three.js, Vite &amp; custom editorial glassmorphism. © ${new Date().getFullYear()} ${escapeHtml(meta.name || 'Khor Yu Yang')}.
          </p>
        </div>

        <div class="footer-right-col">
          <a class="btn btn-secondary btn-sm" href="#home" aria-label="Scroll back to top">
            ${icon('arrowUp')}
            <span>Back to Top</span>
          </a>
        </div>
      </div>
    </footer>

    <div class="toast-notification" data-toast role="status" aria-live="polite" hidden>
      ${icon('check')}
      <span data-toast-text>Copied to clipboard!</span>
    </div>
  `;

  // 3. Mount Universal Lightbox & PDF Preview Modal
  const modalController = createModalController(rootElement);

  // 4. Theme Toggle Controller
  const themeButtons = Array.from(rootElement.querySelectorAll('[data-theme-toggle]'));
  const themeLabels = Array.from(rootElement.querySelectorAll('[data-theme-label]'));

  function applyTheme(nextTheme) {
    currentTheme = nextTheme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = currentTheme;
    saveTheme(currentTheme);

    const displayLabel = currentTheme === 'dark' ? 'Dark' : 'Light';
    themeLabels.forEach((el) => {
      el.textContent = displayLabel;
    });
    themeButtons.forEach((btn) => {
      btn.setAttribute(
        'aria-label',
        currentTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
      btn.setAttribute('aria-pressed', String(currentTheme === 'light'));
    });

    callbacks.onThemeChange?.(currentTheme);
  }

  // Sync initial button attributes
  themeButtons.forEach((btn) => {
    btn.setAttribute(
      'aria-label',
      currentTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
    );
    btn.setAttribute('aria-pressed', String(currentTheme === 'light'));
    btn.addEventListener('click', () => {
      applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });
  });

  // 5. Mobile Slide-Over Drawer
  const drawer = rootElement.querySelector('[data-mobile-drawer]');
  const drawerBackdrop = rootElement.querySelector('[data-drawer-backdrop]');
  const drawerOpenBtn = rootElement.querySelector('[data-drawer-open]');
  const drawerCloseBtn = rootElement.querySelector('[data-drawer-close]');
  const drawerLinks = Array.from(rootElement.querySelectorAll('[data-drawer-link]'));
  let drawerOpen = false;

  function setDrawerOpen(open) {
    drawerOpen = Boolean(open);
    if (!drawer || !drawerBackdrop) return;

    drawer.classList.toggle('is-open', drawerOpen);
    drawer.setAttribute('aria-hidden', String(!drawerOpen));
    drawerOpenBtn?.setAttribute('aria-expanded', String(drawerOpen));

    if (drawerOpen) {
      drawerBackdrop.hidden = false;
      requestAnimationFrame(() => drawerBackdrop.classList.add('is-open'));
      document.body.classList.add('drawer-open');
    } else {
      drawerBackdrop.classList.remove('is-open');
      drawerBackdrop.hidden = true;
      document.body.classList.remove('drawer-open');
    }
  }

  drawerOpenBtn?.addEventListener('click', () => setDrawerOpen(!drawerOpen));
  drawerCloseBtn?.addEventListener('click', () => setDrawerOpen(false));
  drawerBackdrop?.addEventListener('click', () => setDrawerOpen(false));
  drawerLinks.forEach((link) => link.addEventListener('click', () => setDrawerOpen(false)));

  const onGlobalKeyDown = (event) => {
    if (event.key === 'Escape' && drawerOpen && !modalController.isOpen()) {
      setDrawerOpen(false);
      drawerOpenBtn?.focus({ preventScroll: true });
    }
  };
  window.addEventListener('keydown', onGlobalKeyDown);

  // 6. Smooth JS Typewriter for Hero Roles
  const typewriterEl = rootElement.querySelector('[data-typewriter]');
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  let typewriterTimer = null;

  if (typewriterEl && roles.length > 1 && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    const stepTypewriter = () => {
      const currentPhrase = roles[roleIdx] || '';
      if (!deleting) {
        charIdx = Math.min(currentPhrase.length, charIdx + 1);
        typewriterEl.textContent = currentPhrase.slice(0, charIdx);
        if (charIdx >= currentPhrase.length) {
          deleting = true;
          typewriterTimer = window.setTimeout(stepTypewriter, 2200);
          return;
        }
        typewriterTimer = window.setTimeout(stepTypewriter, 44);
      } else {
        charIdx = Math.max(0, charIdx - 1);
        typewriterEl.textContent = currentPhrase.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          typewriterTimer = window.setTimeout(stepTypewriter, 260);
          return;
        }
        typewriterTimer = window.setTimeout(stepTypewriter, 24);
      }
    };

    typewriterTimer = window.setTimeout(stepTypewriter, 2100);
  }

  // 7. Navigation Scroll Spy + Scroll Progress Bar
  const siteHeader = rootElement.querySelector('[data-site-header]');
  const progressBar = rootElement.querySelector('[data-scroll-progress]');
  const navLinks = Array.from(rootElement.querySelectorAll('[data-nav-link]'));
  const sectionEls = Array.from(rootElement.querySelectorAll('[data-section]'));
  let activeSectionId = 'home';

  function setActiveSection(sectionId, forceCallback = false) {
    if (!sectionId || (sectionId === activeSectionId && !forceCallback)) return;
    activeSectionId = sectionId;

    navLinks.forEach((link) => {
      const matches = link.dataset.navLink === sectionId;
      link.classList.toggle('is-active', matches);
      if (matches) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    callbacks.onSectionChange?.(sectionId);
  }

  // Sync initial section immediately
  setActiveSection('home', true);

  const visibleRatios = new Map();
  let sectionObserver = null;

  if ('IntersectionObserver' in window) {
    sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.getAttribute('data-section');
          if (!id) return;
          visibleRatios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        if (window.scrollY < 100) {
          setActiveSection('home');
          return;
        }

        // Pick section whose top/center aligns best in viewport
        const viewportProbe = window.innerHeight * 0.36;
        let bestId = null;
        for (const sec of sectionEls) {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= viewportProbe && rect.bottom >= viewportProbe) {
            bestId = sec.getAttribute('data-section');
            break;
          }
        }

        if (!bestId) {
          let maxRatio = 0;
          visibleRatios.forEach((ratio, id) => {
            if (ratio > maxRatio) {
              maxRatio = ratio;
              bestId = id;
            }
          });
        }

        if (bestId) setActiveSection(bestId);
      },
      {
        rootMargin: '-22% 0px -48% 0px',
        threshold: [0, 0.12, 0.3, 0.6],
      }
    );

    sectionEls.forEach((sec) => sectionObserver.observe(sec));
  }

  let scrollTicking = false;
  function updateScrollTelemetry() {
    scrollTicking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const progress = Math.max(0, Math.min(1, scrollTop / maxScroll));

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }
    siteHeader?.classList.toggle('is-scrolled', scrollTop > 24);
    callbacks.onScrollProgress?.(progress);

    // Ensure top & bottom extremes stay rock-solid
    if (scrollTop < 80) {
      setActiveSection('home');
    } else if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 48) {
      setActiveSection('contact');
    } else {
      const probeY = window.innerHeight * 0.36;
      for (const sec of sectionEls) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          setActiveSection(sec.getAttribute('data-section'));
          break;
        }
      }
    }
  }

  const onScrollOrResize = () => {
    if (window.innerWidth >= 900 && drawerOpen) {
      setDrawerOpen(false);
    }
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollTelemetry);
    }
  };

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });
  updateScrollTelemetry();

  // 8. Crisp Scroll Reveal Observer
  const revealEls = Array.from(rootElement.querySelectorAll('.reveal-up'));
  let revealObserver = null;

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver?.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '120px 0px 80px 0px', threshold: 0.02 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 9. About Section: Interactive Portrait Carousel + Subtle 3D Hover Tilt
  const portraitSlides = Array.from(rootElement.querySelectorAll('[data-portrait-slide]'));
  const portraitDots = Array.from(rootElement.querySelectorAll('[data-portrait-dot]'));
  const portraitCaptionEl = rootElement.querySelector('[data-portrait-caption]');
  const portraitCounterEl = rootElement.querySelector('[data-portrait-counter]');
  const portraitPrevBtn = rootElement.querySelector('[data-portrait-prev]');
  const portraitNextBtn = rootElement.querySelector('[data-portrait-next]');
  const portraitZoomBtn = rootElement.querySelector('[data-portrait-zoom]');
  const portraitTiltCard = rootElement.querySelector('[data-portrait-tilt]');
  let activePortraitIdx = 0;

  function setPortraitSlide(nextIndex) {
    if (!portraits.length) return;
    activePortraitIdx = (nextIndex + portraits.length) % portraits.length;

    portraitSlides.forEach((slide, idx) => {
      const isCurrent = idx === activePortraitIdx;
      slide.classList.toggle('is-active', isCurrent);
      slide.setAttribute('aria-hidden', String(!isCurrent));
    });

    portraitDots.forEach((dot, idx) => {
      const isCurrent = idx === activePortraitIdx;
      dot.classList.toggle('is-active', isCurrent);
      dot.setAttribute('aria-selected', String(isCurrent));
    });

    if (portraitCaptionEl) {
      portraitCaptionEl.textContent = portraits[activePortraitIdx]?.caption || '';
    }
    if (portraitCounterEl) {
      portraitCounterEl.textContent = `0${activePortraitIdx + 1} / 0${portraits.length}`;
    }
  }

  portraitPrevBtn?.addEventListener('click', () => setPortraitSlide(activePortraitIdx - 1));
  portraitNextBtn?.addEventListener('click', () => setPortraitSlide(activePortraitIdx + 1));
  portraitDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      setPortraitSlide(Number(dot.dataset.portraitDot || 0));
    });
  });

  portraitZoomBtn?.addEventListener('click', (e) => {
    modalController.openGallery(portraits, activePortraitIdx, e.currentTarget);
  });

  if (portraitTiltCard && !prefersReducedMotion) {
    portraitTiltCard.addEventListener('pointermove', (e) => {
      if (window.innerWidth < 900) return;
      const rect = portraitTiltCard.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      portraitTiltCard.style.setProperty('--tilt-x', `${(-ny * 5).toFixed(2)}deg`);
      portraitTiltCard.style.setProperty('--tilt-y', `${(nx * 5).toFixed(2)}deg`);
    });
    portraitTiltCard.addEventListener('pointerleave', () => {
      portraitTiltCard.style.setProperty('--tilt-x', '0deg');
      portraitTiltCard.style.setProperty('--tilt-y', '0deg');
    });
  }

  // 10. About Section: Segmented Tabs (Skills, Education, Passions)
  const tabButtons = Array.from(rootElement.querySelectorAll('[data-tab-target]'));
  const tabPanels = Array.from(rootElement.querySelectorAll('[data-tab-panel]'));

  function activateAboutTab(tabKey) {
    tabButtons.forEach((btn) => {
      const isMatch = btn.dataset.tabTarget === tabKey;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    tabPanels.forEach((panel) => {
      const isMatch = panel.dataset.tabPanel === tabKey;
      panel.classList.toggle('is-active', isMatch);
      panel.hidden = !isMatch;
    });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activateAboutTab(btn.dataset.tabTarget);
    });
  });

  // Passions Lightbox triggers
  rootElement.querySelectorAll('[data-passion-lightbox]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const idx = Number(btn.dataset.passionLightbox || 0);
      const item = passions[idx];
      if (item?.image) {
        modalController.openGallery(
          [{ src: item.image, alt: item.title, title: item.title, caption: item.description }],
          0,
          e.currentTarget
        );
      }
    });
  });

  // 11. Experience Section: Oracle 5-Photo Bento Gallery Lightbox
  const oracleGallery = Array.isArray(featuredExp?.gallery) ? featuredExp.gallery : [];
  rootElement.querySelectorAll('[data-oracle-photo]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const idx = Number(btn.dataset.oraclePhoto || 0);
      modalController.openGallery(
        oracleGallery.map((g) => ({
          src: g.src,
          alt: g.alt || g.caption,
          title: `${featuredExp?.company || 'Oracle Singapore'} · Solution Engineering`,
          caption: g.caption || g.alt || '',
        })),
        idx,
        e.currentTarget
      );
    });
  });

  // 12. Featured Project: PDF Commendation Letter Modal & Media Gallery Lightbox
  rootElement.querySelectorAll('[data-open-pdf]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const url = btn.dataset.openPdf;
      const title = btn.dataset.pdfDocTitle || 'Official Commendation Letter';
      modalController.openPdf({ url, title }, e.currentTarget);
    });
  });

  const teamGallery = rootElement.querySelector('[data-team-gallery]');
  const teamSlides = teamGallery?.querySelectorAll('[data-team-slide]');
  let teamPhotoTimer;
  if (teamSlides?.length > 1) {
    let currentPhoto = 0;
    const toggle = teamGallery.querySelector('[data-team-toggle]');

    function advancePhoto() {
      teamSlides[currentPhoto].hidden = true;
      currentPhoto = (currentPhoto + 1) % teamSlides.length;
      teamSlides[currentPhoto].hidden = false;
    }

    function setPlaying(playing) {
      window.clearInterval(teamPhotoTimer);
      teamPhotoTimer = playing ? window.setInterval(advancePhoto, 5000) : null;
      toggle.textContent = playing ? 'Pause photos' : 'Play photos';
    }

    toggle.addEventListener('click', () => setPlaying(teamPhotoTimer === null));
    teamGallery.querySelector('[data-team-next]').addEventListener('click', () => {
      setPlaying(false);
      advancePhoto();
    });
    teamGallery.addEventListener('focusin', (event) => {
      if (event.target.closest('[data-project-media]')) setPlaying(false);
    });
    setPlaying(!prefersReducedMotion);
  }

  rootElement.querySelectorAll('[data-project-media]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const idx = Number(btn.dataset.projectMedia || 0);
      modalController.openGallery(projectGalleryItems, idx, e.currentTarget);
    });
  });

  // 13. Certifications Lightbox
  rootElement.querySelectorAll('[data-cert-lightbox]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const idx = Number(btn.dataset.certLightbox || 0);
      const cert = certifications[idx];
      if (cert && cert.credentialType === 'image' && cert.credentialUrl) {
        modalController.openGallery(
          [
            {
              src: cert.credentialUrl,
              alt: cert.title,
              title: `${cert.title} (${cert.issuer})`,
              caption: cert.description || '',
            },
          ],
          0,
          e.currentTarget
        );
      }
    });
  });

  // 14. Leadership Milestones: Dual-Image Switcher + Lightbox Zoom
  const milestoneActivePhotoIdx = new Map();

  rootElement.querySelectorAll('[data-ms-switch]').forEach((thumbBtn) => {
    thumbBtn.addEventListener('click', () => {
      const mIdx = Number(thumbBtn.dataset.msSwitch || 0);
      const imgIdx = Number(thumbBtn.dataset.msImgIdx || 0);
      const ms = milestones[mIdx];
      const imgs = Array.isArray(ms?.images) ? ms.images : [];
      const chosen = imgs[imgIdx];
      if (!chosen) return;

      milestoneActivePhotoIdx.set(mIdx, imgIdx);
      const widget = rootElement.querySelector(`[data-ms-widget="${mIdx}"]`);
      if (!widget) return;

      const mainImg = widget.querySelector('[data-ms-main-img]');
      const captionEl = widget.querySelector('[data-ms-caption]');
      if (mainImg) {
        mainImg.src = chosen.src;
        mainImg.alt = chosen.alt || ms.title || '';
      }
      if (captionEl) {
        captionEl.textContent = chosen.caption || '';
      }

      widget.querySelectorAll('[data-ms-switch]').forEach((b) => {
        b.classList.toggle('is-active', Number(b.dataset.msImgIdx) === imgIdx);
      });
    });
  });

  rootElement.querySelectorAll('[data-ms-zoom]').forEach((zoomBtn) => {
    zoomBtn.addEventListener('click', (e) => {
      const mIdx = Number(zoomBtn.dataset.msZoom || 0);
      const ms = milestones[mIdx];
      const imgs = Array.isArray(ms?.images) ? ms.images.filter((i) => i?.src) : [];
      if (!imgs.length) return;
      const startIdx = milestoneActivePhotoIdx.get(mIdx) ?? 0;
      modalController.openGallery(
        imgs.map((img) => ({
          src: img.src,
          alt: img.alt || ms.title,
          title: `${ms.title} (${ms.date || ''})`,
          caption: img.caption || '',
        })),
        startIdx,
        e.currentTarget
      );
    });
  });

  // 15. Contact: 1-Click Copy Email + Toast Notification
  const toastEl = rootElement.querySelector('[data-toast]');
  const toastTextEl = rootElement.querySelector('[data-toast-text]');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastTextEl) return;
    toastTextEl.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add('is-visible'));
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
      window.setTimeout(() => {
        toastEl.hidden = true;
      }, 240);
    }, 2600);
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }

  const copyBtn = rootElement.querySelector('[data-copy-email]');
  copyBtn?.addEventListener('click', async () => {
    const targetEmail = copyBtn.dataset.copyEmail || emailAddress;
    try {
      await copyTextToClipboard(targetEmail);
      const labelEl = copyBtn.querySelector('[data-copy-label]');
      const iconDefault = copyBtn.querySelector('.copy-icon-default');
      const iconDone = copyBtn.querySelector('.copy-icon-done');
      copyBtn.classList.add('is-copied');
      if (labelEl) labelEl.textContent = 'Copied!';
      if (iconDefault) iconDefault.hidden = true;
      if (iconDone) iconDone.hidden = false;
      showToast(`Copied ${targetEmail} to clipboard!`);

      window.setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        if (labelEl) labelEl.textContent = 'Copy Email';
        if (iconDefault) iconDefault.hidden = false;
        if (iconDone) iconDone.hidden = true;
      }, 2400);
    } catch {
      showToast(`Email: ${targetEmail}`);
    }
  });

  // 16. Contact: Live Google Sheets Form Submission
  const contactForm = rootElement.querySelector('[data-contact-form]');
  const submitBtn = rootElement.querySelector('[data-submit-btn]');
  const formStatus = rootElement.querySelector('[data-form-status]');

  function renderFormStatus(type, message) {
    if (!formStatus) return;
    formStatus.hidden = false;
    formStatus.className = `form-status is-${type}`;
    formStatus.textContent = message;
  }

  contactForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const nameInput = contactForm.elements.namedItem('Name');
    const emailInput = contactForm.elements.namedItem('Email');
    const msgInput = contactForm.elements.namedItem('Message');

    const nameVal = String(nameInput?.value || '').trim();
    const emailVal = String(emailInput?.value || '').trim();
    const msgVal = String(msgInput?.value || '').trim();

    if (!nameVal || !emailVal || !msgVal) {
      renderFormStatus('error', 'Please complete your name, email address, and message.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      renderFormStatus('error', 'Please enter a valid email address so I can reply to you.');
      return;
    }

    const scriptUrl = meta.formScriptUrl;
    if (!scriptUrl) {
      renderFormStatus('error', `Form endpoint unavailable. Please email ${emailAddress} directly.`);
      return;
    }

    const defaultSpan = submitBtn?.querySelector('.submit-default-content');
    const loadingSpan = submitBtn?.querySelector('.submit-loading-content');
    if (submitBtn) submitBtn.disabled = true;
    if (defaultSpan) defaultSpan.hidden = true;
    if (loadingSpan) loadingSpan.hidden = false;
    if (formStatus) formStatus.hidden = true;

    try {
      const formData = new FormData(contactForm);
      const response = await fetch(scriptUrl, {
        method: 'POST',
        body: formData,
      });

      if (response.ok || response.type === 'opaque') {
        contactForm.reset();
        renderFormStatus(
          'success',
          'Thank you! Your message has been received—I will get back to you soon.'
        );
        showToast('Message sent successfully!');
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch {
      renderFormStatus(
        'error',
        `Unable to reach the form server right now. Please email me directly at ${emailAddress}.`
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (defaultSpan) defaultSpan.hidden = false;
      if (loadingSpan) loadingSpan.hidden = true;
    }
  });

  return {
    destroy() {
      window.clearInterval(teamPhotoTimer);
      window.clearTimeout(typewriterTimer);
      window.clearTimeout(toastTimer);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('keydown', onGlobalKeyDown);
      sectionObserver?.disconnect();
      revealObserver?.disconnect();
      modalController.destroy();
    },
  };
}
