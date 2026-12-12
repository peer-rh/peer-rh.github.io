// Follow the system until the visitor overrides it in this tab.
(() => {
  const system = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let override;
  try { override = sessionStorage.getItem('appearance'); } catch {}

  function apply() {
    const theme = override || (system.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    const button = document.querySelector('.appearance');
    if (!button) return;
    const next = theme === 'dark' ? 'light' : 'dark';
    button.title = 'Switch to ' + next + ' mode';
    button.setAttribute('aria-label', button.title);
  }

  apply();
  system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.appearance');
    button.hidden = false;
    button.addEventListener('click', () => {
      override = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { sessionStorage.setItem('appearance', override); } catch {}
      apply();
    });
    apply();
  });
  // The back-forward cache can restore a page from before a theme change.
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      try { override = sessionStorage.getItem('appearance'); } catch {}
      apply();
    }
  });
})();
