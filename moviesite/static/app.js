/* ==========================================================================
   ScoreVerse — Lightweight Vanilla JS Enhancements
   Handles: mobile nav, modals, alert dismiss, file preview,
   rating slider sync, and instant genre highlighting.
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- Header Scroll State ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  /* ---------- Mobile Nav Drawer ---------- */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const navDrawer = document.querySelector('[data-nav-drawer]');
  if (navToggle && navDrawer) {
    const setOpen = (open) => {
      navDrawer.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    };

    navToggle.addEventListener('click', () => {
      setOpen(!navDrawer.classList.contains('is-open'));
    });

    document.addEventListener('click', (e) => {
      if (
        navDrawer.classList.contains('is-open') &&
        !navDrawer.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navDrawer.classList.contains('is-open')) {
        setOpen(false);
        navToggle.focus();
      }
    });
  }

  /* ---------- Dismissible Flash Alerts ---------- */
  document.querySelectorAll('[data-alert-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const alert = btn.closest('.alert');
      if (!alert) return;
      alert.classList.add('is-dismissing');
      setTimeout(() => alert.remove(), 220);
    });
  });

  /* ---------- Accessible Confirmation Modals ---------- */
  let lastTrigger = null;

  const openModal = (modal, trigger) => {
    if (!modal) return;
    lastTrigger = trigger || null;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const focusTarget = modal.querySelector('[data-modal-close], button, input');
    if (focusTarget) focusTarget.focus();
  };

  const closeModal = (modal) => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  document.querySelectorAll('[data-modal-open]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const id = trigger.getAttribute('data-modal-open');
      openModal(document.getElementById(id), trigger);
    });
  });

  document.querySelectorAll('[data-modal-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeModal(btn.closest('.modal-backdrop'));
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const open = document.querySelector('.modal-backdrop.is-open');
      if (open) closeModal(open);
    }
  });

  /* ---------- Live File Image Preview (Poster / Avatar) ---------- */
  document.querySelectorAll('[data-preview-target]').forEach((input) => {
    input.addEventListener('change', () => {
      const targetId = input.getAttribute('data-preview-target');
      const img = document.getElementById(targetId);
      if (!img || !input.files || !input.files[0]) return;
      const file = input.files[0];
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  });

  /* ---------- Interactive Rating Slider (Write Review) ---------- */
  const ratingInput = document.querySelector('[data-rating-input]');
  const ratingSlider = document.querySelector('[data-rating-slider]');
  const ratingBadge = document.querySelector('[data-rating-badge]');
  const ratingLabel = document.querySelector('[data-rating-label]');

  if (ratingInput && ratingSlider) {
    const classify = (val) => {
      if (isNaN(val)) return { cls: 'badge-muted', text: 'Pick a score' };
      if (val >= 9) return { cls: 'badge-score-high', text: 'Masterpiece' };
      if (val >= 8) return { cls: 'badge-score-high', text: 'Great' };
      if (val >= 6.5) return { cls: 'badge-score-mid', text: 'Good' };
      if (val >= 5) return { cls: 'badge-score-mid', text: 'Mixed' };
      if (val >= 3) return { cls: 'badge-score-low', text: 'Poor' };
      return { cls: 'badge-score-low', text: 'Avoid' };
    };

    const syncUI = (raw) => {
      const num = parseFloat(raw);
      const clamped = isNaN(num) ? 0 : Math.min(10, Math.max(0, num));
      const { cls, text } = classify(num);
      if (ratingBadge) {
        ratingBadge.className = 'badge ' + cls + ' tabular';
        ratingBadge.textContent = isNaN(num) ? '— / 10' : clamped.toFixed(1) + ' / 10';
      }
      if (ratingLabel) {
        ratingLabel.textContent = text;
      }
    };

    // Initialize from existing value if editing a review
    if (ratingInput.value !== '') {
      const init = parseFloat(ratingInput.value);
      if (!isNaN(init)) ratingSlider.value = String(Math.min(10, Math.max(0, init)));
    }
    syncUI(ratingInput.value);

    ratingSlider.addEventListener('input', () => {
      ratingInput.value = ratingSlider.value;
      syncUI(ratingSlider.value);
    });

    ratingInput.addEventListener('input', () => {
      const val = parseFloat(ratingInput.value);
      if (!isNaN(val)) ratingSlider.value = String(Math.min(10, Math.max(0, val)));
      syncUI(ratingInput.value);
    });
  }

  /* ---------- Client-Side Genre Filter Chips (Home page) ---------- */
  const chips = document.querySelectorAll('[data-genre-filter]');
  const movieCards = document.querySelectorAll('[data-movie-genres]');
  if (chips.length && movieCards.length) {
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const chosen = chip.getAttribute('data-genre-filter');
        chips.forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');

        movieCards.forEach((card) => {
          if (chosen === 'all') {
            card.classList.remove('is-hidden');
            return;
          }
          const genres = (card.getAttribute('data-movie-genres') || '')
            .split(',')
            .map((g) => g.trim().toLowerCase());
          card.classList.toggle('is-hidden', !genres.includes(chosen.toLowerCase()));
        });
      });
    });
  }
})();
