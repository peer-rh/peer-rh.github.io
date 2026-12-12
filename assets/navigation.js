---
---
// Only intercept published pages from this site. Downloads, other projects
// on the same domain, and native fragment navigation stay in the browser.
const routes = new Set([
  {%- assign pages = site.html_pages | concat: site.publications -%}
  {% for entry in pages %}
  {{ entry.url | relative_url | jsonify }},
  {%- endfor %}
]);

function readPage(doc) {
  return {
    main: doc.querySelector('main.site-main'),
    title: doc.title,
    description: doc.querySelector('meta[name="description"]').content,
    bodyClass: doc.body.className,
    section: doc.querySelector('.site-nav [aria-current]')?.getAttribute('href'),
    style: doc.querySelector('link[data-page-style]')
  };
}

// Each of the site's pages has one main element per tab. Restoring this
// element synchronously on popstate lets the browser restore scroll position.
let current = readPage(document);
const pages = new Map([[location.pathname, current]]);
let pending;

async function prepare(page) {
  if (page.main.dataset.module) {
    const module = await import(page.main.dataset.module);
    page.setup = module.setup;
  }
  if (page.style && page.style.ownerDocument !== document) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = page.style.getAttribute('href');
    link.media = 'not all';
    await new Promise((resolve, reject) => {
      link.onload = resolve;
      link.onerror = reject;
      document.head.append(link);
    });
    page.style = link;
  }
}

async function fetchPage(url, signal) {
  const response = await fetch(url, { signal, mode: 'same-origin' });
  if (!response.ok || response.redirected) throw new Error('Page unavailable');
  const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
  const page = readPage(doc);
  if (!page.main) throw new Error('Unknown layout');
  await prepare(page);
  if (!signal.aborted) pages.set(url.pathname, page);
  return page;
}

function display(page) {
  if (current === page) return;
  current.main.dispatchEvent(new Event('site:leave'));
  if (current.style) current.style.media = 'not all';
  if (page.style) page.style.media = 'all';
  document.title = page.title;
  document.querySelector('meta[name="description"]').content = page.description;
  document.body.className = page.bodyClass;
  for (const link of document.querySelectorAll('.site-nav a')) {
    if (link.getAttribute('href') === page.section) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  current.main.replaceWith(page.main);
  current = page;
  page.setup?.(page.main);
  page.setup = null;
  page.main.dispatchEvent(new Event('site:enter'));
  page.main.focus({ preventScroll: true });
}

function scrollToTarget(hash) {
  const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
  if (target) target.scrollIntoView();
  else window.scrollTo(0, 0);
}

async function visit(url) {
  const controller = new AbortController();
  pending = controller;
  try {
    const page = pages.get(url.pathname) || await fetchPage(url, controller.signal);
    if (controller.signal.aborted) return;
    if (url.href !== location.href) history.pushState(null, '', url);
    display(page);
    scrollToTarget(url.hash);
  } catch {
    // Keep the original server-rendered links usable if enhancement fails.
    if (!controller.signal.aborted) location.assign(url);
  } finally {
    if (pending === controller) pending = null;
  }
}

await prepare(current);
if (current.setup) {
  current.setup(current.main);
  current.setup = null;
  if (location.hash) scrollToTarget(location.hash);
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.target || link.hasAttribute('download')) return;
  pending?.abort();
  const url = new URL(link.getAttribute('href'), document.baseURI);
  if (url.origin !== location.origin || !routes.has(url.pathname) || url.search ||
      (url.pathname === location.pathname && url.hash)) return;
  event.preventDefault();
  visit(url);
});

window.addEventListener('popstate', () => {
  pending?.abort();
  const page = pages.get(location.pathname);
  if (page) display(page);
  else location.reload();
});
