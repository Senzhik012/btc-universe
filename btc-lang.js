const BTC_HeaderClean = {
  init() {
    localStorage.setItem('btc_lang', 'ru');
    this.mountControls();

    const actBtn = document.getElementById('activateLicenseBtn');
    if (actBtn) {
      actBtn.addEventListener('click', () => {
        setTimeout(() => this.mountControls(), 50);
        setTimeout(() => this.mountControls(), 250);
      });
    }
  },

  mountControls() {
    const priceBox = document.querySelector('.price-display') || document.querySelector('.header-right');
    if (!priceBox) return;

    let toolbar = document.getElementById('top-controls-row');
    if (!toolbar) {
      toolbar = document.createElement('div');
      toolbar.id = 'top-controls-row';
      toolbar.style.cssText = 'display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-bottom: 8px; flex-wrap: wrap;';
      priceBox.insertBefore(toolbar, priceBox.firstChild);
    }

    const proBadge = document.getElementById('proBadgeBox');
    if (proBadge) {
      proBadge.style.margin = '0';
      proBadge.style.height = '30px';
      toolbar.prepend(proBadge);
    }

    const helpBtn = document.getElementById('openManualBtn');
    if (helpBtn) {
      helpBtn.textContent = '? Справка';
      helpBtn.style.cssText = 'background: #1b2436; color: #38bdf8; border: 1px solid #2d3a52; border-radius: 8px; padding: 0 12px; height: 30px; font-size: 12.5px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; margin: 0; width: auto;';
      toolbar.appendChild(helpBtn);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => BTC_HeaderClean.init());
