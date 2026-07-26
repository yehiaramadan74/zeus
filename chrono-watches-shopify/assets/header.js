class StickyHeader extends HTMLElement {
  constructor() {
    super();
    this.header = document.querySelector('.header');
    this.headerBounds = {};
    this.currentScrollTop = 0;
    this.preventReveal = false;
    this.predictiveSearch = this.querySelector('predictive-search');

    this.onScrollHandler = this.onScroll.bind(this);
    this.hideHeaderOnScrollUp = () => this.preventReveal = true;

    this.addEventListener('preventHeaderReveal', this.hideHeaderOnScrollUp);
    window.addEventListener('scroll', this.onScrollHandler, false);

    this.createObserver();
  }

  disconnectedCallback() {
    this.removeEventListener('preventHeaderReveal', this.hideHeaderOnScrollUp);
    window.removeEventListener('scroll', this.onScrollHandler);
  }

  createObserver() {
    let observer = new IntersectionObserver((entries, observer) => {
      this.headerBounds = entries[0].boundingClientRect;
      observer.disconnect();
    });

    observer.observe(this.header);
  }

  onScroll() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    if (this.predictiveSearch && this.predictiveSearch.isOpen) return;

    if (scrollTop > this.currentScrollTop && scrollTop > this.headerBounds.bottom) {
      if (this.preventHide) return;
      requestAnimationFrame(this.hide.bind(this));
    } else if (scrollTop < this.currentScrollTop && scrollTop > this.headerBounds.bottom) {
      if (!this.preventReveal) {
        requestAnimationFrame(this.reveal.bind(this));
      } else {
        window.clearTimeout(this.isScrolling);
        this.isScrolling = setTimeout(() => {
          this.preventReveal = false;
        }, 66);
        requestAnimationFrame(this.hide.bind(this));
      }
    } else if (scrollTop <= this.headerBounds.top) {
      requestAnimationFrame(this.reset.bind(this));
    }

    this.currentScrollTop = scrollTop;
  }

  hide() {
    this.classList.add('is-sticky', 'is-hidden');
  }

  reveal() {
    this.classList.add('is-sticky');
    this.classList.remove('is-hidden');
  }

  reset() {
    this.classList.remove('is-sticky', 'is-hidden');
  }
}

customElements.define('sticky-header', StickyHeader);

/* ── Mobile Nav & Search Modal ── */
document.addEventListener('DOMContentLoaded', () => {
  // Mobile Drawer
  const menuIcon = document.querySelector('.header__icon--menu');
  const mobileDrawer = document.getElementById('MobileNavDrawer');
  const closeDrawerBtn = document.querySelector('.mobile-drawer__close');
  const drawerOverlay = document.querySelector('.mobile-drawer__overlay');

  const openDrawer = () => {
    mobileDrawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    mobileDrawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (menuIcon && mobileDrawer) {
    menuIcon.addEventListener('click', openDrawer);
    closeDrawerBtn.addEventListener('click', closeDrawer);
    drawerOverlay.addEventListener('click', closeDrawer);
  }

  // Search Modal
  const searchIcon = document.querySelector('.header__icon--search');
  const searchModal = document.getElementById('SearchModal');
  const closeSearchBtn = document.querySelector('.search-modal__close');
  const searchOverlay = document.querySelector('.search-modal__overlay');
  const searchInput = document.querySelector('.search-modal__input');

  const openSearch = () => {
    searchModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => searchInput && searchInput.focus(), 100);
  };

  const closeSearch = () => {
    searchModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (searchIcon && searchModal) {
    searchIcon.addEventListener('click', openSearch);
    closeSearchBtn.addEventListener('click', closeSearch);
    searchOverlay.addEventListener('click', closeSearch);
  }
});
