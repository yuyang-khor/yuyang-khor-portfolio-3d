import { icon } from './icons.js';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Universal Lightbox & Official Document Preview Modal Controller.
 * Supports single-image zoom, multi-image gallery navigation, and PDF preview.
 */
export function createModalController(containerEl) {
  const wrapper = document.createElement('div');
  wrapper.className = 'modal-layer';
  wrapper.innerHTML = `
    <div class="lightbox-backdrop" data-lightbox-modal hidden aria-hidden="true">
      <div class="lightbox-dialog" role="dialog" aria-modal="true" aria-label="Media Lightbox">
        <div class="lightbox-topbar">
          <div class="lightbox-counter-wrap">
            <span class="lightbox-counter" data-lb-counter>1 / 1</span>
            <span class="lightbox-title" data-lb-title></span>
          </div>
          <button type="button" class="icon-btn lightbox-close" data-lb-close aria-label="Close lightbox (Esc)">
            ${icon('close')}
          </button>
        </div>

        <div class="lightbox-stage" data-lb-stage>
          <button type="button" class="lightbox-nav lightbox-prev" data-lb-prev aria-label="Previous image">
            ${icon('chevronLeft')}
          </button>

          <figure class="lightbox-figure">
            <img class="lightbox-img" data-lb-img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="" />
            <figcaption class="lightbox-caption" data-lb-caption></figcaption>
          </figure>

          <button type="button" class="lightbox-nav lightbox-next" data-lb-next aria-label="Next image">
            ${icon('chevronRight')}
          </button>
        </div>
      </div>
    </div>

    <div class="pdf-modal-backdrop" data-pdf-modal hidden aria-hidden="true">
      <div class="pdf-modal-dialog glass-panel" role="dialog" aria-modal="true" aria-label="Official Commendation Letter Preview">
        <div class="pdf-modal-header">
          <div class="pdf-modal-heading-group">
            <span class="eyebrow-pill">${icon('fileText')} Official Document</span>
            <h3 class="pdf-modal-title" data-pdf-title>Sport Singapore Commendation Letter</h3>
          </div>
          <div class="pdf-modal-actions">
            <a class="btn btn-secondary btn-sm" data-pdf-external href="#" target="_blank" rel="noopener noreferrer">
              <span>Open Official PDF</span>
              ${icon('arrowUpRight')}
            </a>
            <button type="button" class="icon-btn" data-pdf-close aria-label="Close document preview (Esc)">
              ${icon('close')}
            </button>
          </div>
        </div>
        <div class="pdf-modal-body">
          <iframe class="pdf-preview-frame" data-pdf-frame title="Official Testimonial PDF Preview"></iframe>
          <div class="pdf-modal-fallback">
            <p>Having trouble viewing the embedded PDF in this browser?</p>
            <a class="btn btn-primary btn-sm" data-pdf-fallback-link href="#" target="_blank" rel="noopener noreferrer">
              <span>Open Full PDF in New Tab</span>
              ${icon('arrowUpRight')}
            </a>
          </div>
        </div>
      </div>
    </div>
  `;

  containerEl.appendChild(wrapper);

  const lbBackdrop = wrapper.querySelector('[data-lightbox-modal]');
  const lbImg = wrapper.querySelector('[data-lb-img]');
  const lbTitle = wrapper.querySelector('[data-lb-title]');
  const lbCaption = wrapper.querySelector('[data-lb-caption]');
  const lbCounter = wrapper.querySelector('[data-lb-counter]');
  const lbPrev = wrapper.querySelector('[data-lb-prev]');
  const lbNext = wrapper.querySelector('[data-lb-next]');
  const lbClose = wrapper.querySelector('[data-lb-close]');
  const lbStage = wrapper.querySelector('[data-lb-stage]');

  const pdfBackdrop = wrapper.querySelector('[data-pdf-modal]');
  const pdfTitle = wrapper.querySelector('[data-pdf-title]');
  const pdfFrame = wrapper.querySelector('[data-pdf-frame]');
  const pdfExternal = wrapper.querySelector('[data-pdf-external]');
  const pdfFallbackLink = wrapper.querySelector('[data-pdf-fallback-link]');
  const pdfClose = wrapper.querySelector('[data-pdf-close]');

  let galleryItems = [];
  let activeIndex = 0;
  let mode = null; // 'lightbox' | 'pdf' | null
  let previousActiveElement = null;

  function lockBodyScroll(locked) {
    document.body.classList.toggle('modal-open', locked);
  }

  function renderLightboxItem() {
    if (!galleryItems.length) return;
    const item = galleryItems[activeIndex] || galleryItems[0];
    const src = item?.src || '';
    const title = item?.title || item?.alt || '';
    const caption = item?.caption || item?.alt || '';

    lbImg.classList.remove('is-loaded');
    lbImg.src = src;
    lbImg.alt = item?.alt || title || caption || 'Portfolio media preview';

    lbTitle.textContent = title;
    lbCaption.textContent = caption;
    lbCaption.hidden = !caption;

    const multi = galleryItems.length > 1;
    lbCounter.textContent = `${activeIndex + 1} / ${galleryItems.length}`;
    lbCounter.hidden = !multi;
    lbPrev.hidden = !multi;
    lbNext.hidden = !multi;
  }

  lbImg.addEventListener('load', () => {
    lbImg.classList.add('is-loaded');
  });

  function openGallery(items, startIndex = 0, triggerEl = null) {
    const valid = (Array.isArray(items) ? items : []).filter((it) => it && it.src);
    if (!valid.length) return;

    previousActiveElement = triggerEl || document.activeElement;
    galleryItems = valid;
    activeIndex = Math.max(0, Math.min(startIndex, valid.length - 1));
    mode = 'lightbox';

    renderLightboxItem();
    lbBackdrop.hidden = false;
    lbBackdrop.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      lbBackdrop.classList.add('is-open');
    });
    lockBodyScroll(true);
    lbClose.focus({ preventScroll: true });
  }

  function stepGallery(delta) {
    if (mode !== 'lightbox' || galleryItems.length <= 1) return;
    activeIndex = (activeIndex + delta + galleryItems.length) % galleryItems.length;
    renderLightboxItem();
  }

  function openPdf({ url, title = 'Official Commendation Letter' }, triggerEl = null) {
    if (!url) return;
    previousActiveElement = triggerEl || document.activeElement;
    mode = 'pdf';

    pdfTitle.innerHTML = escapeHtml(title);
    pdfExternal.href = url;
    pdfFallbackLink.href = url;
    pdfFrame.src = url;

    pdfBackdrop.hidden = false;
    pdfBackdrop.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      pdfBackdrop.classList.add('is-open');
    });
    lockBodyScroll(true);
    pdfClose.focus({ preventScroll: true });
  }

  function closeAll() {
    if (!mode) return;
    const closingMode = mode;
    mode = null;

    if (closingMode === 'lightbox') {
      lbBackdrop.classList.remove('is-open');
      lbBackdrop.setAttribute('aria-hidden', 'true');
      lbBackdrop.hidden = true;
    } else if (closingMode === 'pdf') {
      pdfBackdrop.classList.remove('is-open');
      pdfBackdrop.setAttribute('aria-hidden', 'true');
      pdfBackdrop.hidden = true;
      pdfFrame.removeAttribute('src');
    }

    lockBodyScroll(false);
    if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
      previousActiveElement.focus({ preventScroll: true });
    }
    previousActiveElement = null;
  }

  const onKeyDown = (event) => {
    if (!mode) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeAll();
    } else if (mode === 'lightbox' && event.key === 'ArrowLeft') {
      event.preventDefault();
      stepGallery(-1);
    } else if (mode === 'lightbox' && event.key === 'ArrowRight') {
      event.preventDefault();
      stepGallery(1);
    }
  };

  lbPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    stepGallery(-1);
  });

  lbNext.addEventListener('click', (e) => {
    e.stopPropagation();
    stepGallery(1);
  });

  lbClose.addEventListener('click', closeAll);
  pdfClose.addEventListener('click', closeAll);

  lbBackdrop.addEventListener('click', (e) => {
    if (e.target === lbBackdrop || e.target === lbStage) {
      closeAll();
    }
  });

  pdfBackdrop.addEventListener('click', (e) => {
    if (e.target === pdfBackdrop) {
      closeAll();
    }
  });

  window.addEventListener('keydown', onKeyDown);

  return {
    openGallery,
    openPdf,
    closeAll,
    isOpen: () => Boolean(mode),
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      lockBodyScroll(false);
      wrapper.remove();
    },
  };
}
