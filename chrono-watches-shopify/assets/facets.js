class FacetFiltersForm extends HTMLElement {
  constructor() {
    super();
    this.form = this.querySelector('form');
    
    // Auto-submit on change for desktop/native experience
    this.form.addEventListener('change', this.debouncedOnSubmit.bind(this));
    
    // Desktop Sort select
    const sortSelect = this.form.querySelector('select[name="sort_by"]');
    if (sortSelect) {
      sortSelect.addEventListener('change', () => this.form.submit());
    }
  }

  debouncedOnSubmit(event) {
    event.preventDefault();
    // On mobile, if we are inside the bottom sheet, we don't want to auto-submit on every checkbox.
    // We let the user hit "Show Results" (which triggers the form submit).
    // On desktop, auto-submit is nice. 
    // For simplicity in Step 6, we just rely on standard form submission if screen is wide.
    if (window.innerWidth >= 1024) {
      this.form.submit();
    }
  }
}

customElements.define('facet-filters-form', FacetFiltersForm);

/* ── Mobile Bottom Sheet Logic ── */
document.addEventListener('DOMContentLoaded', () => {
  const facetsBtn = document.getElementById('FacetsMobileBtn');
  const facetsContainer = document.getElementById('FacetsContainer');
  const closeButtons = document.querySelectorAll('[data-close-facets]');

  if (facetsBtn && facetsContainer) {
    const openFacets = () => {
      facetsContainer.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };

    const closeFacets = () => {
      facetsContainer.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    facetsBtn.addEventListener('click', openFacets);
    
    closeButtons.forEach(btn => {
      btn.addEventListener('click', closeFacets);
    });
  }
});
