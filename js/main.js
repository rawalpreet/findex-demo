/* ==========================================================================
   FINDEX Real Estate — Main Interactive Script
   Front-end filtering, scroll reveals, mobile drawer, demo enquiry & site-visit modal
   ========================================================================== */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '917021829266';

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.querySelector('[data-mobile-nav]');

  function closeMobileNav() {
    if (!mobileNav || !menuToggle) return;
    mobileNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        closeMobileNav();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Subtle Scroll Animations (IntersectionObserver + Progressive Enhancement)
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealItems.length > 0) {
    const revealVisibleOrAbove = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      revealItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh + 80) {
          el.classList.add('is-visible');
        }
      });
    };

    revealVisibleOrAbove();
    document.documentElement.classList.add('js-reveal');

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px 80px 0px' }
    );

    revealItems.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });

    window.addEventListener('hashchange', revealVisibleOrAbove);
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     3. Hero & Properties Filter Synchronization
     ------------------------------------------------------------------------ */
  const heroSearchForm = document.getElementById('heroSearchForm');
  const heroTransaction = document.getElementById('heroTransaction');
  const heroCategory = document.getElementById('heroCategory');
  const heroLocation = document.getElementById('heroLocation');

  const filterTransaction = document.getElementById('filterTransaction');
  const filterCategory = document.getElementById('filterCategory');
  const filterLocation = document.getElementById('filterLocation');
  const resetFilterBtns = document.querySelectorAll('[data-reset-filters]');
  const propertyCards = document.querySelectorAll('[data-property-card]');
  const propertyCountEl = document.getElementById('propertyCount');
  const emptyStateEl = document.getElementById('propertiesEmptyState');

  function syncSelects(source, target) {
    if (source && target) {
      target.value = source.value;
    }
  }

  function applyPropertyFilters() {
    if (propertyCards.length === 0) return;

    const tx = filterTransaction ? filterTransaction.value : 'all';
    const cat = filterCategory ? filterCategory.value : 'all';
    const loc = filterLocation ? filterLocation.value : 'all';

    let visibleCount = 0;

    propertyCards.forEach((card) => {
      const cardTx = (card.dataset.transaction || '').toLowerCase();
      const cardCat = (card.dataset.category || '').toLowerCase();
      const cardLoc = (card.dataset.location || '').toLowerCase();

      const matchTx = tx === 'all' || cardTx === tx;
      const matchCat = cat === 'all' || cardCat === cat;
      const matchLoc = loc === 'all' || cardLoc === loc;

      if (matchTx && matchCat && matchLoc) {
        card.classList.remove('is-hidden');
        visibleCount += 1;
      } else {
        card.classList.add('is-hidden');
      }
    });

    if (propertyCountEl) {
      propertyCountEl.textContent = `Showing ${visibleCount} of ${propertyCards.length} properties`;
    }

    if (emptyStateEl) {
      emptyStateEl.classList.toggle('is-visible', visibleCount === 0);
    }
  }

  function resetAllFilters() {
    [heroTransaction, heroCategory, heroLocation, filterTransaction, filterCategory, filterLocation].forEach((sel) => {
      if (sel) sel.value = 'all';
    });
    applyPropertyFilters();
  }

  if (heroSearchForm) {
    heroSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      syncSelects(heroTransaction, filterTransaction);
      syncSelects(heroCategory, filterCategory);
      syncSelects(heroLocation, filterLocation);
      applyPropertyFilters();

      const propertiesSection = document.getElementById('properties');
      if (propertiesSection) {
        propertiesSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  if (filterTransaction) {
    filterTransaction.addEventListener('change', () => {
      syncSelects(filterTransaction, heroTransaction);
      applyPropertyFilters();
    });
  }

  if (filterCategory) {
    filterCategory.addEventListener('change', () => {
      syncSelects(filterCategory, heroCategory);
      applyPropertyFilters();
    });
  }

  if (filterLocation) {
    filterLocation.addEventListener('change', () => {
      syncSelects(filterLocation, heroLocation);
      applyPropertyFilters();
    });
  }

  resetFilterBtns.forEach((btn) => {
    btn.addEventListener('click', resetAllFilters);
  });

  // Location cards filter shortcut + enquiry prefill
  const locationFilterTriggers = document.querySelectorAll('[data-filter-location-trigger]');
  const enquiryLocationSelect = document.getElementById('enquiryLocation');

  locationFilterTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetLoc = btn.dataset.filterLocationTrigger;
      if (!targetLoc) return;

      if (filterTransaction) filterTransaction.value = 'all';
      if (filterCategory) filterCategory.value = 'all';
      if (heroTransaction) heroTransaction.value = 'all';
      if (heroCategory) heroCategory.value = 'all';

      if (filterLocation) filterLocation.value = targetLoc;
      if (heroLocation) heroLocation.value = targetLoc;
      applyPropertyFilters();

      if (enquiryLocationSelect) {
        const optionMatch = Array.from(enquiryLocationSelect.options).find(
          (opt) => opt.value.toLowerCase() === targetLoc.toLowerCase()
        );
        if (optionMatch) enquiryLocationSelect.value = optionMatch.value;
      }

      const propertiesSection = document.getElementById('properties');
      if (propertiesSection) {
        propertiesSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Initialize filter count on page load
  applyPropertyFilters();

  /* ------------------------------------------------------------------------
     4. Front-End Demo Enquiry Form
     ------------------------------------------------------------------------ */
  const enquiryForm = document.getElementById('enquiryForm');
  const enquiryAlert = document.getElementById('enquiryDemoAlert');
  const enquiryWhatsAppLink = document.getElementById('enquiryWhatsAppLink');

  if (enquiryForm && enquiryAlert) {
    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!enquiryForm.checkValidity()) {
        enquiryForm.reportValidity();
        return;
      }

      const formData = new FormData(enquiryForm);
      const name = (formData.get('name') || '').toString().trim();
      const phone = (formData.get('phone') || '').toString().trim();
      const requirement = (formData.get('requirement') || '').toString().trim();
      const budget = (formData.get('budget') || '').toString().trim();
      const location = (formData.get('location') || '').toString().trim();
      const message = (formData.get('message') || '').toString().trim();

      const waLines = [
        `Hello FINDEX, I have a property enquiry:`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Requirement: ${requirement || 'Not specified'}`,
        `Budget: ${budget || 'Not specified'}`,
        `Preferred Location: ${location || 'Navi Mumbai'}`,
        message ? `Message: ${message}` : ''
      ].filter(Boolean);

      if (enquiryWhatsAppLink) {
        enquiryWhatsAppLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waLines.join('\n'))}`;
      }

      enquiryAlert.classList.add('is-visible');
      enquiryAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  /* ------------------------------------------------------------------------
     5. Property Page: Schedule a Site Visit Modal (Front-End Demo)
     ------------------------------------------------------------------------ */
  const visitModal = document.getElementById('siteVisitModal');
  const openVisitBtns = document.querySelectorAll('[data-open-visit-modal]');
  const closeVisitBtns = document.querySelectorAll('[data-close-visit-modal]');
  const siteVisitForm = document.getElementById('siteVisitForm');
  const visitAlert = document.getElementById('visitDemoAlert');
  const visitWhatsAppLink = document.getElementById('visitWhatsAppLink');

  function openVisitModal() {
    if (!visitModal) return;
    visitModal.classList.add('is-open');
    visitModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const firstInput = visitModal.querySelector('input');
    if (firstInput) firstInput.focus();
  }

  function closeVisitModal() {
    if (!visitModal) return;
    visitModal.classList.remove('is-open');
    visitModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (visitModal) {
    openVisitBtns.forEach((btn) => btn.addEventListener('click', openVisitModal));
    closeVisitBtns.forEach((btn) => btn.addEventListener('click', closeVisitModal));

    visitModal.addEventListener('click', (e) => {
      if (e.target === visitModal) closeVisitModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && visitModal.classList.contains('is-open')) {
        closeVisitModal();
      }
    });
  }

  if (siteVisitForm && visitAlert) {
    siteVisitForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!siteVisitForm.checkValidity()) {
        siteVisitForm.reportValidity();
        return;
      }

      const data = new FormData(siteVisitForm);
      const property = (data.get('property') || 'Property').toString().trim();
      const name = (data.get('name') || '').toString().trim();
      const phone = (data.get('phone') || '').toString().trim();
      const date = (data.get('date') || '').toString().trim();
      const time = (data.get('time') || '').toString().trim();

      const waMsg = [
        `Hello FINDEX, I would like to schedule a site visit:`,
        `Property: ${property}`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        date ? `Preferred Date: ${date}` : '',
        time ? `Preferred Time: ${time}` : ''
      ].filter(Boolean).join('\n');

      if (visitWhatsAppLink) {
        visitWhatsAppLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`;
      }

      visitAlert.classList.add('is-visible');
    });
  }
})();
