class CartDrawer extends HTMLElement {
  constructor() {
    super();
    this.closeButtons = this.querySelectorAll('[data-close-drawer]');
    this.overlay = this.querySelector('.drawer__overlay');
    
    this.bindEvents();
    this.interceptAddToCart();
  }

  bindEvents() {
    this.closeButtons.forEach(btn => btn.addEventListener('click', this.close.bind(this)));
    if (this.overlay) {
      this.overlay.addEventListener('click', this.close.bind(this));
    }
    
    // Listen for custom event to open drawer
    document.addEventListener('cart:updated', this.open.bind(this));
  }

  open() {
    this.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Intercept all add-to-cart forms to use AJAX
  interceptAddToCart() {
    const forms = document.querySelectorAll('form[action^="/cart/add"]');
    forms.forEach(form => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Show loading state on button
        submitBtn.innerHTML = '<span class="spinner" style="width: 20px; height: 20px; display: inline-block;"></span>';
        submitBtn.disabled = true;

        const formData = new FormData(form);

        try {
          const response = await fetch(window.Shopify.routes.root + 'cart/add.js', {
            method: 'POST',
            body: formData,
            headers: {
              'X-Requested-With': 'XMLHttpRequest'
            }
          });

          if (response.ok) {
            // Fetch updated cart to re-render drawer contents
            const cartRes = await fetch(window.Shopify.routes.root + '?section_id=cart-drawer');
            const cartHtml = await cartRes.text();
            
            // Dispatch event to open drawer
            document.dispatchEvent(new CustomEvent('cart:updated', { detail: { html: cartHtml } }));
          }
        } catch (error) {
          console.error('Error adding to cart:', error);
        } finally {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        }
      });
    });
  }
}

customElements.define('cart-drawer', CartDrawer);

/* ── Sticky Add To Cart (PDP Logic) ── */
class StickyATC extends HTMLElement {
  constructor() {
    super();
    this.mainAtcButton = document.querySelector('.product-form__submit'); // The main buy button on PDP
    
    if (this.mainAtcButton) {
      this.createObserver();
      this.bindEvents();
    }
  }

  createObserver() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
          // Main button scrolled out of view upwards -> show sticky
          this.setAttribute('aria-hidden', 'false');
        } else {
          // Main button in view -> hide sticky
          this.setAttribute('aria-hidden', 'true');
        }
      });
    }, { threshold: 0 });

    observer.observe(this.mainAtcButton);
  }

  bindEvents() {
    const stickyBtn = this.querySelector('#StickyAtcButton');
    if (stickyBtn) {
      stickyBtn.addEventListener('click', () => {
        // Trigger the main form submission
        this.mainAtcButton.click();
      });
    }
  }
}

customElements.define('sticky-atc', StickyATC);

// Setup Shopify routes config
window.Shopify = window.Shopify || {};
window.Shopify.routes = window.Shopify.routes || { root: '/' };
