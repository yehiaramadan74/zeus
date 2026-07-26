class VariantSelects extends HTMLElement {
  constructor() {
    super();
    this.addEventListener('change', this.onVariantChange);
  }

  onVariantChange() {
    this.updateOptions();
    this.updateMasterId();
    this.toggleAddButton(true, '', false);
    this.updateURL();
    
    if (!this.currentVariant) {
      this.toggleAddButton(true, '', true);
      this.setUnavailable();
    } else {
      this.updateMedia();
      this.updatePrice();
      this.renderProductInfo();
    }
  }

  updateOptions() {
    this.options = Array.from(this.querySelectorAll('select, fieldset input:checked'), (element) => element.value);
  }

  updateMasterId() {
    const variants = this.getVariantData();
    this.currentVariant = variants.find((variant) => {
      return !variant.options.map((option, index) => {
        return this.options[index] === option;
      }).includes(false);
    });
  }

  updateMedia() {
    if (!this.currentVariant || !this.currentVariant.featured_media) return;
    
    // Find the media item in the gallery
    const newMedia = document.querySelector(`[data-media-id="${this.currentVariant.featured_media.id}"]`);
    if (newMedia) {
      // Scroll to it on mobile, or just let it be on desktop
      newMedia.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    }
  }

  updateURL() {
    if (!this.currentVariant) return;
    window.history.replaceState({ }, '', `${this.dataset.url}?variant=${this.currentVariant.id}`);
  }

  updatePrice() {
    if (!this.currentVariant) return;
    fetch(`${this.dataset.url}?variant=${this.currentVariant.id}&section_id=${this.dataset.section}`)
      .then((response) => response.text())
      .then((responseText) => {
        const html = new DOMParser().parseFromString(responseText, 'text/html');
        const id = `price-${this.dataset.section}`;
        const destination = document.getElementById(id);
        const source = html.getElementById(id);
        if (source && destination) destination.innerHTML = source.innerHTML;
        
        // Update Sticky ATC price
        const stickyPrice = document.getElementById('StickyAtcPrice');
        if (stickyPrice) {
          const newPriceEl = source.querySelector('.price:not(.price--compare)');
          if (newPriceEl) stickyPrice.textContent = newPriceEl.textContent;
        }
      });
  }

  renderProductInfo() {
    // Update the form ID
    const input = document.querySelector(`input[name="id"][value]`);
    if (input) input.value = this.currentVariant.id;
    
    if (this.currentVariant.available) {
      this.toggleAddButton(false, 'Add to Cart');
    } else {
      this.toggleAddButton(true, 'Sold Out');
    }
  }

  toggleAddButton(disable = true, text, modifyClass = true) {
    const productForm = document.getElementById(`product-form-${this.dataset.section}`);
    if (!productForm) return;
    const addButton = productForm.querySelector('[name="add"]');
    if (!addButton) return;

    if (disable) {
      addButton.setAttribute('disabled', 'disabled');
      if (text) addButton.querySelector('span').textContent = text;
    } else {
      addButton.removeAttribute('disabled');
      if (text) addButton.querySelector('span').textContent = text;
    }
  }

  setUnavailable() {
    const productForm = document.getElementById(`product-form-${this.dataset.section}`);
    const addButton = productForm.querySelector('[name="add"]');
    if (!addButton) return;
    addButton.querySelector('span').textContent = 'Unavailable';
    if (document.getElementById(`price-${this.dataset.section}`)) {
      document.getElementById(`price-${this.dataset.section}`).classList.add('visibility-hidden');
    }
  }

  getVariantData() {
    this.variantData = this.variantData || JSON.parse(this.querySelector('[type="application/json"]').textContent);
    return this.variantData;
  }
}

customElements.define('variant-selects', VariantSelects);

/* ── Mobile Gallery Scroll Spy ── */
document.addEventListener('DOMContentLoaded', () => {
  const track = document.querySelector('.product-gallery__track');
  const dots = document.querySelectorAll('.product-gallery__dot');
  
  if (track && dots.length > 0) {
    track.addEventListener('scroll', () => {
      // Calculate which item is most visible
      const scrollPos = track.scrollLeft;
      const itemWidth = track.clientWidth;
      const index = Math.round(scrollPos / itemWidth);
      
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
      });
    });
  }
});
