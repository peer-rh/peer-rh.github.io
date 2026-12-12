// Geometry follows Figures 1 and 2 and the two partial draft trees.
function svg(id, width, height, body) {
  return `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
    <defs><marker id="${id}" markerWidth="7" markerHeight="7" refX="7" refY="3.5" orient="auto"><path d="M0 0L7 3.5 0 7 2 3.5Z" fill="var(--text)"/></marker></defs>
    ${body}</svg>`;
}
function line(d, arrow = '', cls = '') {
  return `<path d="${d}" class="wire ${cls}" ${arrow ? 'marker-end="url(#' + arrow + ')"' : ''}/>`;
}
function text(x, y, value, cls = '') {
  return `<text x="${x}" y="${y}" class="${cls}">${value}</text>`;
}
function box(x, y, w, h, label = '', cls = '') {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(14, h / 6)}" class="${cls}"/>` +
    (label ? text(x + w / 2, y + h / 2, label) : '');
}
function step(n, content) {
  return `<g class="stage" style="--delay:${n * 140}ms">${content}</g>`;
}

function methods() {
  return ['EAGLE', 'TreeFlash', 'DFlash'].map((name, j) => {
    const id = 'arrow-' + j;
    let body = text(150, 20, name, 'method-name') +
      text(150, 46, ['Fully Sequential', 'Parallel with AR-Approximation', 'Fully Parallel'][j], 'method-subtitle');
    if (j) body += box(74, 73, j === 1 ? 85 : 152, 168, 'DFlash', j === 1 ? 'blue' : '');
    [95, 157, 219].forEach((y, i) => {
      let row = '';
      if (!i || j) row += box(6, y - 20, 40, 40, '', i ? 'empty' : 'input') + line(`M46 ${y}H74`, id);
      if (!j) {
        if (i) row += line(`M274 ${y-42}v11H26v31H74`, id);
        row += box(74, y - 20, 152, 40, 'EAGLE-3');
      }
      if (j === 1) {
        row += line(`M159 ${y}H184`, id) + box(184, y - 20, 42, 40, 'Δ', 'input');
        if (i) row += line(`M274 ${y-42}v11H165v31H184`, id);
      }
      row += line(`M226 ${y}H254`, id) + box(254, y - 20, 40, 40, '', 'output');
      body += step(!j ? i * 2 : 1, row);
    });
    return svg(id, 300, 255, body);
  }).join('');
}

// Keep the index on one baseline. Unicode subscripts can mix several fallback
// fonts, and the combining hat can end up over the index instead of the x.
function token(cx, top, position, cls, predicted = false) {
  const index = position ? `t<tspan font-style="normal">+${position}</tspan>` : 't';
  const hat = predicted ? line(`M${cx-16} ${top+15}l4 -3.5 4 3.5`, '', 'hat') : '';
  return box(cx - 28, top, 56, 48, '', cls) +
    `<text class="variable" x="${cx}" y="${top+30}">x<tspan dy="4.5" font-size="15">${index}</tspan></text>` + hat;
}

const calloutLines = 'M553 156L636 28M553 200L636 468';

function mechanism() {
  let main = box(16, 154, 208, 258, 'Verifier') + box(276, 286, 284, 126, 'DFlash', 'blue') +
    line('M224 349H276', 'flow') +
    box(16, 94, 208, 36, 'LM-Head', 'empty') + box(276, 94, 284, 36, 'LM-Head', 'empty') +
    line('M44 94V66H418V52M120 94V66M216 66V52', '', 'dotted') +
    line('M294 52V80H380V94M496 52V80H456V94') +
    line('M304 412V440') + token(304, 440, 0, 'input');

  for (let i = 0; i < 3; i++) {
    const a = 44 + 76 * i, b = 380 + 76 * i;
    main += line(`M${a} 130V154M${a} 412V440M${b} 412V440M${b} 286V130M${b-38} 222V178H${b-24}`);
    main += token(a, 440, i, 'input') + box(b-28, 440, 56, 48, '', 'empty');
    main += step(1, token(b-38, 222, i, 'input') + box(b-24, 154, 48, 48, 'Δ', 'blue'));
  }
  [216, 418].forEach((x, i) => {
    // Draw the paired delimiters at the full height of the output tokens.
    const delimiters = line(`M${x-35} 5q-11 23 0 46M${x+113} 5q11 23 0 46M${x+36} 6V50M${x+42} 6V50`);
    main += step(2, delimiters + token(x, 4, i+1, 'gold') + token(x+78, 4, i+1, 'output', true));
  });

  // Center each operator on the junction, independently of glyph metrics.
  function operator(x, y, path) {
    return `<g transform="translate(${x} ${y})"><circle r="12" class="join"/>${line(path)}</g>`;
  }
  const detail = box(0, 0, 312, 480) +
    line('M254 0V480M254 38H122V64M122 104V130H73V154M122 130H171V208M73 192V208M73 248V264H171V248M122 264V314H73V328M122 314H171V328M73 366V381M73 419V425M171 366V449H254') +
    operator(254, 38, 'M-12 0H12M0 -12V12') +
    operator(122, 130, 'M-8 -8L8 8M-8 8L8 -8') +
    '<g transform="translate(122 289)"><circle r="12" class="join"/>' +
    '<circle cx="-4" cy="-4" r="2"/><circle cx="4" cy="-4" r="2"/>' +
    '<circle cx="-4" cy="4" r="2"/><circle cx="4" cy="4" r="2"/></g>' +
    box(29, 154, 88, 38, 'SWISH', 'gold') +
    box(29, 328, 88, 38, 'NORM', 'empty') + box(127, 328, 88, 38, 'NORM', 'empty') +
    box(29, 381, 88, 38, 'EMBD', 'empty') + token(73, 425, 1, 'input') +
    line('M96 64H148L160 104H84ZM35 208H111L99 248H47ZM133 208H209L197 248H145Z') +
    text(122,84,'D','gate') + text(73,228,'G','gate') + text(171,228,'U','gate');

  return svg('flow', 956, 496, main +
    line(calloutLines, '', 'zoom') +
    `<g class="detail" transform="translate(636 8)">${step(1, detail)}</g>`);
}

// Use one coordinate system for the overview, callout and connecting lines.
function fitMechanism(panel) {
  const drawing = panel.querySelector('svg');
  let stacked;
  function layout() {
    if (!panel.isConnected) return;
    const narrow = drawing.clientWidth < 660;
    if (stacked === narrow) return;
    stacked = narrow;
    drawing.classList.toggle('stacked', narrow);
    drawing.setAttribute('viewBox', narrow ? '0 0 586 1090' : '0 0 956 496');
    drawing.querySelector('.detail').setAttribute('transform', narrow ?
      'translate(108 518) scale(1.18)' : 'translate(636 8)');
    drawing.querySelector('.zoom').setAttribute('d', narrow ?
      'M556 178H567Q578 178 578 189V535Q578 546 567 546H476' :
      calloutLines);
  }
  // Apply the initial layout before fragment navigation. Later viewBox changes
  // affect the observed height, so defer them until after resize delivery.
  layout();
  new ResizeObserver(() => requestAnimationFrame(layout)).observe(panel);
}

// [label, column, parent index]; bold nodes follow the highlighted path.
function tree(isTreeFlash) {
  const rows = isTreeFlash ? [
    [['We', 2.6]],
    [['want', 1, 0], ['are', 3, 0], ['0/5', 4, 0]],
    [['the', 0, 0], ['this', 1, 0], ['0/19', 2, 0], ['looking', 3, 1]],
    [['0/11', 0, 0], ['0/7', 1, 1], ['6/16', 3, 3]]
  ] : [
    [['We', 4]],
    [['want', 1, 0], ['are', 4, 0], ['0/6', 6, 0]],
    [['looking', 0, 0], ['the', 1, 0], ['0/10', 2, 0], ['looking', 3, 1], ['the', 4, 1], ['0/9', 5, 1]],
    [['0/16', 0, 0], ['0/4', 1, 1], ['2/9', 3, 3], ['0/3', 4, 4]]
  ];
  const x = col => 40 + col * (isTreeFlash ? 117 : 78);
  const body = rows.map((row, i) => step(i, row.map(([name, col, parent], j) => {
    const y = 10 + i * 62;
    const wire = i ? line(`M${x(rows[i-1][parent][1])} ${y-26}L${x(col)} ${y}`, '', 'branch') : '';
    const cls = name.includes('/') ? 'ratio' : j === [0,1,3][i] ? 'chosen' : 'output';
    return wire + box(x(col)-35, y, 70, 36, name, cls);
  }).join(''))).join('');
  return svg(isTreeFlash ? 'tf' : 'dd', 548, 242, body);
}

function renderDiagrams() {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  }, { threshold: .2 });
  const figures = {
    method: methods, presentation_ar_approx: mechanism,
    qual_ddtree_partial: () => tree(false), qual_treeflash_partial: () => tree(true)
  };
  for (const [id, draw] of Object.entries(figures)) {
    const img = document.querySelector(`.treeflash img[src$="/${id}.png"]`);
    const panel = document.createElement('div');
    panel.className = 'diagram ' + id;
    panel.setAttribute('role', 'img');
    panel.setAttribute('aria-label', img.alt);
    panel.innerHTML = draw();
    img.replaceWith(panel);
    if (draw === mechanism) fitMechanism(panel);
    observer.observe(panel);
  }
}
