const positions = Array.from({ length: 15 }, (_, i) => i + 1);
const methodLabels = ['EAGLE-3 (16)', 'DFlash (16)', 'DDTree (16)', 'TreeFlash (16)', 'EAGLE-3 (64)', 'DDTree (64)', 'TreeFlash (64)'];
const datasets = ['HumanEval', 'MATH-500', 'MT-Bench'];
const colors = ['orange', 'teal', 'violet'];
const charts = {
  q3_speedup_graph: {
    x: 'Target model', labels: ['Qwen3 4B', 'Qwen3 8B', 'Qwen3 30B A3B Coder'],
    y: 'Speedup', ticks: [0, 2, 4, 6, 8], compare: true,
    series: [0, 4, 1, 2, 3, 5, 6].map(i => ({
      name: methodLabels[i], color: ['rose', 'orange', 'sky', 'mint', 'violet', 'blue', 'teal'][i],
      bars: true, values: speedup[i].map(r => r[0]), greedy: speedup[i].map(r => r[1]), error: speedup[i].map(r => r[2])
    }))
  },
  tvd_position_graph: {
    x: 'Position', labels: positions, y: 'TVD', ticks: [0, .2, .4, .6, .8], band: true,
    series: [
      { ...distance[0], name: 'TreeFlash', color: 'teal' },
      { ...distance[2], name: 'DFlash', color: 'orange', shape: 2 },
      { ...distance[1], name: 'True Marginal', color: 'blue', dash: '7 4', shape: 1 }
    ]
  },
  coverage_position_graph: {
    x: 'Position', labels: positions, y: 'Top-k coverage', ticks: [.2, .4, .6, .8, 1],
    series: coverage.map((d, i) => ({
      ...d, name: (i < 3 ? 'TreeFlash' : 'DFlash') + ' k=' + [1, 2, 5][i % 3],
      color: i < 3 ? 'teal' : 'orange', dash: ['', '8 4', '2 4'][i % 3], shape: i < 3 ? 0 : 1
    }))
  },
  abl_treesize_graph: {
    x: 'Tree size', labels: [16, 32, 64, 128, 256, 512],
    y: 'Block efficiency', ticks: [4, 6, 8, 10, 12], right: [75, 100, 125, 150, 175, 200, 225],
    series: treeSize.map((values, i) => ({
      name: datasets[i % 3], values, color: colors[i % 3], shape: i % 3,
      right: i >= 3, dash: i >= 3 ? '8 5' : ''
    }))
  },
  top_m_latency_acceptance_graph: {
    x: 'Top-m', labels: [16, 32, 64], y: 'Block efficiency', ticks: [4, 5, 6, 7, 8, 9, 10],
    right: [125, 130, 135, 140],
    series: topM.map((d, i) => ({
      ...d, name: datasets[i] || 'Throughput', color: colors[i] || 'text', bars: i < 3, right: i === 3
    }))
  }
};

const color = s => 'var(--' + s.color + ')';
const dash = s => s.dash ? 'stroke-dasharray="' + s.dash + '"' : '';
const marker = (s, x, y) => {
  const shape = ['<circle r="3.6"/>', '<rect x="-3.5" y="-3.5" width="7" height="7" rx="1"/>', '<path d="M0 -4.5L4 3.5H-4Z"/>'];
  return `<g transform="translate(${x} ${y})" fill="${color(s)}">${shape[s.shape || 0]}</g>`;
};
function key(s) {
  const icon = s.bars
    ? `<rect width="12" height="12" rx="2" x="6" y="2" fill="${color(s)}"/>`
    : `<path d="M0 8H24" stroke="${color(s)}" stroke-width="2" ${dash(s)}/>${marker(s, 12, 8)}`;
  return `<svg aria-hidden="true" width="24" height="16">${icon}</svg>`;
}

function plot(svg, chart, series) {
  const { labels, ticks, right, compare } = chart;
  const w = svg.clientWidth, bottom = svg.clientHeight - (compare ? 60 : 42);
  const left = 29, end = w - (right ? 31 : 14);
  const groups = series.filter(s => s.bars);
  const step = (end - left) / (labels.length - (groups.length ? 0 : 1));
  const x = i => left + step * (i + (groups.length ? .5 : 0));
  const scale = axis => v => bottom - (v - axis[0]) * (bottom - 42) / (axis.at(-1) - axis[0]);
  const y = scale(ticks);
  const y2 = right && scale(right);
  const label = (x, y, text, anchor = 'middle') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
  let html = label(0, 15, chart.y, 'start') + label(w / 2, svg.clientHeight - 3, chart.x);
  if (right) {
    html += label(w, 15, 'Throughput', 'end');
    for (const v of right) html += label(end + 7, y2(v) + 4, v, 'start');
  }
  for (const v of ticks) {
    html += `<path d="M${left} ${y(v)}H${end}" stroke="var(--line)" stroke-dasharray="3 4"/>`;
    html += label(left - 7, y(v) + 4, v, 'end');
  }
  labels.forEach((name, i) => {
    if (step < 24 && i % 2) return;
    if (compare) {
      const [model, size, ...rest] = name.split(' ');
      html += label(x(i), bottom + 19, w < 345 ? model : model + ' ' + size);
      html += label(x(i), bottom + 34, (w < 345 ? size + ' ' : '') + rest.join(' '));
    } else html += label(x(i), bottom + 20, name);
  });

  if (compare) html += '<defs><pattern id="greedy" patternUnits="userSpaceOnUse" width="6" height="6"><path d="M0 6L6 0" stroke="var(--text)" stroke-opacity=".45" stroke-width="1.5"/></pattern></defs>';
  labels.forEach((_, i) => {
    const bars = groups.filter(s => i < s.values.length);
    if (!bars.length) return;
    const width = Math.min(44, step * .84 / bars.length);
    bars.forEach((s, j) => {
      const value = s.values[i], error = s.error[i];
      const center = x(i) + (j - (bars.length - 1) / 2) * width;
      const rect = (v, fill, opacity) => `<rect x="${center - width * .45}" y="${y(v)}" width="${width * .9}" height="${bottom - y(v)}" rx="1.6" fill="${fill}" opacity="${opacity}"/>`;
      if (compare) html += rect(s.greedy[i], color(s), .3) + rect(s.greedy[i], 'url(#greedy)', 1);
      html += rect(value, color(s), compare ? 1 : .78);
      const cap = Math.min(5, width * .34);
      const a = y(value - error), b = y(value + error);
      html += `<path stroke="var(--text)" stroke-width="1.5" d="M${center} ${a}V${b}M${center-cap} ${a}h${cap*2}M${center-cap} ${b}h${cap*2}"/>`;
    });
  });
  for (const s of series.filter(s => !s.bars)) {
    const project = s.right ? y2 : y;
    const points = (sign = 0) => s.values.map((v, i) =>
      x(i) + ',' + project(v + (s.error ? s.error[i] * sign : 0)));
    if (s.error) html += `<polygon points="${points(1).concat(points(-1).reverse()).join(' ')}" fill="${color(s)}" opacity=".14"/>`;
    html += `<polyline points="${points().join(' ')}" stroke="${color(s)}" stroke-width="2.5" fill="none" ${dash(s)}/>`;
    s.values.forEach((v, i) => { html += marker(s, x(i), project(v)); });
  }
  svg.innerHTML = html;
  return x;
}

function chartView(img, chart) {
  const root = document.createElement('div');
  root.className = 'chart';
  const { series, labels, compare } = chart;
  const legend = series.filter((s, i) => series.findIndex(t => t.name === s.name) === i);
  root.innerHTML = `<div class="legend">${legend.map(s =>
    `<button type="button" aria-pressed="true">${key(s)}${s.name}</button>`).join('')}</div>
    <div class="plot" tabindex="0" role="slider" aria-valuemin="1" aria-valuemax="${labels.length}">
      <svg aria-hidden="true"></svg><div class="guide" hidden></div><div class="readout" hidden></div>
    </div>`;
  const hint = compare ? '<span class="solid">Standard</span><span class="stripe">Greedy</span>'
    : chart.band ? '<span class="shade">± 1 std</span>'
    : chart.right && !series[0].bars ? '<span class="line">Block efficiency</span><span class="dashed">Throughput</span>' : '';
  if (hint) root.insertAdjacentHTML('beforeend', '<div class="legend hint">' + hint + '</div>');
  const area = root.querySelector('.plot'), svg = area.querySelector('svg');
  const guide = area.querySelector('.guide'), tip = area.querySelector('.readout');
  const buttons = [...root.querySelectorAll('button')];
  area.setAttribute('aria-label', img.alt);
  let active = series, index = 0, x;
  function inspect(i, visible = true) {
    index = Math.max(0, Math.min(labels.length - 1, i));
    const format = v => v.toFixed(chart.x === 'Position' ? 3 : 2);
    const rows = active.filter(s => index < s.values.length).map(s => {
      let value = format(s.values[index]);
      if (compare) value += '× / ' + format(s.greedy[index]) + '×';
      if (s.right) value += ' Tok/s';
      return `<div>${key(s)}${s.name} <b>${value}</b></div>`;
    });
    tip.innerHTML = `<b>${chart.x === 'Target model' ? '' : chart.x + ' '}${labels[index]}</b>` +
      (compare ? '<div>Standard / Greedy</div>' : '') + rows.join('');
    if (!rows.length) tip.insertAdjacentHTML('beforeend', '<div>—</div>');
    area.setAttribute('aria-valuenow', index + 1);
    area.setAttribute('aria-valuetext', Array.from(tip.children, e => e.textContent).join(', '));
    guide.hidden = tip.hidden = !visible;
    guide.style.left = x(index) + 'px';
    tip.style[index < labels.length / 2 ? 'right' : 'left'] = '3px';
    tip.style[index < labels.length / 2 ? 'left' : 'right'] = 'auto';
  }
  function draw() {
    if (!svg.isConnected) return;
    x = plot(svg, chart, active);
    inspect(index, false);
  }
  buttons.forEach(button => {
    button.onclick = () => {
      const visible = button.getAttribute('aria-pressed') === 'true';
      button.setAttribute('aria-pressed', !visible);
      let enabled = buttons.filter(b => b.getAttribute('aria-pressed') === 'true');
      if (!enabled.length) {
        buttons.forEach(b => b.setAttribute('aria-pressed', 'true'));
        enabled = buttons;
      }
      const names = enabled.map(b => b.textContent);
      active = series.filter(s => names.includes(s.name));
      draw();
    };
  });
  const point = e => inspect(Math.round((e.clientX - area.getBoundingClientRect().left - x(0)) / (x(1) - x(0))));
  area.onpointermove = e => { if (e.pointerType === 'mouse') point(e); };
  area.onclick = e => {
    area.focus({preventScroll: true});
    point(e);
  };
  area.onpointerleave = e => { if (e.pointerType === 'mouse') inspect(index, false); };
  area.onfocus = () => inspect(index);
  area.onblur = () => inspect(index, false);
  area.onkeydown = e => {
    const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, ArrowDown: index - 1, ArrowUp: index + 1, Home: 0, End: labels.length - 1, Escape: index };
    if (!(e.key in keys)) return;
    e.preventDefault();
    inspect(keys[e.key], e.key !== 'Escape');
  };
  img.replaceWith(root);
  draw();
  new ResizeObserver(draw).observe(svg);
}

function renderCharts() {
  for (const [name, chart] of Object.entries(charts)) {
    const img = document.querySelector(`.treeflash img[src$="/${name}.png"]`);
    if (img) chartView(img, chart);
  }
}
