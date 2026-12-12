---
---
// Jekyll bundles the four components into one module for the publication.
{% include treeflash/chart-data.js %}
{% include treeflash/charts.js %}
{% include treeflash/diagrams.js %}
{% include treeflash/replay-data.js %}
{% include treeflash/replay.js %}

function navigation(article) {
  const abstract = article.querySelector('.abstract');
  abstract.id = 'abstract';
  const sections = [abstract, ...article.querySelectorAll('#demo, .prose h2')];
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'TreeFlash sections');
  nav.className = 'sections';
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Jump to section');
  const links = sections.map(section => {
    const a = document.createElement('a');
    a.href = '#' + section.id;
    a.textContent = section === abstract ? 'Abstract' : section.id === 'demo' ? 'Demo' : section.textContent;
    nav.append(a);
    select.add(new Option(a.textContent, a.hash));
    return a;
  });
  select.onchange = () => { location.hash = select.value; };
  nav.append(select);
  abstract.before(nav);
  function update() {
    if (!article.isConnected) return;
    let i = sections.findLastIndex(s => s.getBoundingClientRect().top < 90);
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) i = links.length - 1;
    i = Math.max(0, i);
    if (links[i].hasAttribute('aria-current')) return;
    links.forEach(a => a.removeAttribute('aria-current'));
    links[i].setAttribute('aria-current', 'location');
    select.selectedIndex = i;
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  article.closest('main').addEventListener('site:enter', update);
  update();
}

export function setup(main) {
  const article = main.querySelector('.treeflash');
  navigation(article);
  replay(article.querySelector('.replay'));
  renderDiagrams();
  renderCharts();

  // Typeset the two inline expressions while retaining their source in the article.
  for (const code of article.querySelectorAll('code')) {
    if (!code.textContent.includes('x_{')) continue;
    const expression = document.createElement('i');
    expression.className = 'expression';
    for (const part of code.textContent.split(/(x_\{[^}]+\})/)) {
      if (part.startsWith('x_{')) {
        const sub = document.createElement('sub');
        sub.textContent = part.slice(3, -1).replace('\\leq ', '≤').replace('-', '−');
        expression.append('x', sub);
      } else {
        expression.append(part.replace("'", "′"));
      }
    }
    code.replaceWith(expression);
  }
}
