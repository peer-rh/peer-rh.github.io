(() => {
  const cities = ['berlin', 'zurich'];
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=52.52,47.3769&longitude=13.405,8.5417&current=weather_code,snow_depth';
  const refreshPeriod = 15 * 60 * 1000;
  const cacheKey = 'cityWeather-v2';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lastCheck = 0;
  let initial = true;

  // WMO weather codes. Mist and fog share the cloud treatment.
  function condition(code) {
    if ([0, 1].includes(code)) return 'clear';
    if ([2, 3, 45, 48].includes(code)) return 'cloudy';
    if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code)) return 'rain';
  }

  function precipitation(canvas) {
    const ctx = canvas.getContext('2d');
    let frame, width, height, drops, color, snow;

    function reset() {
      cancelAnimationFrame(frame);
      const type = canvas.parentElement.dataset.weather;
      if (type !== 'rain' && type !== 'snow') return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(2, devicePixelRatio);
      canvas.width = width * scale;
      canvas.height = height * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      color = getComputedStyle(canvas).getPropertyValue('--drop').trim();
      snow = type === 'snow';
      const river = canvas.parentElement.querySelector('.ripples').getBoundingClientRect();
      const count = Math.min(280, Math.ceil(width * height / (snow ? 2150 : 1300)));
      drops = Array.from({length: count}, () => ({
        x: Math.random() * width,
        y: height - river.height * (.08 + .6 * Math.random()),
        phase: Math.random(),
        size: .5 + Math.random() * .7,
        duration: (snow ? 8500 : 1250) * (.8 + .6 * Math.random())
      }));
      draw(performance.now());
    }

    // Fade an expanding ring and two short arcs of spray at each impact.
    function splash(x, y, t, size) {
      ctx.globalAlpha = .75 * (1 - t);
      ctx.beginPath();
      ctx.ellipse(x, y, (1 + t * 11) * size, (1 + t * 2) * size, 0, 0, 2 * Math.PI);
      ctx.stroke();
      if (t > .55) return;
      const u = t / .55;
      for (const sign of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(x + sign * u * 7 * size, y - 20 * u * (1 - u) * size, size, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    function draw(now) {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = .9;
      ctx.fillStyle = snow ? '#fff' : color;
      ctx.strokeStyle = color;
      const unit = Math.min(1, Math.max(.48, width / 150));
      for (const drop of drops) {
        const age = (now / drop.duration + drop.phase) % 1;
        const t = snow ? age : age / .7;
        const size = drop.size * unit;
        if (t >= 1) {
          splash(drop.x, drop.y, (age - .7) / .3, size);
          continue;
        }
        const y = .14 * height + (drop.y - .14 * height) * t;
        ctx.globalAlpha = Math.min(1, t * 12) * drop.size * .74;
        ctx.beginPath();
        if (snow) {
          const x = drop.x + Math.sin(t * 8 + drop.x) * 13 * unit;
          ctx.arc(x, y, Math.max(.65, 2.3 * size), 0, Math.PI * 2);
          ctx.fill();
        } else {
          const x = drop.x + (drop.y - y) * Math.min(.08, width / height * .25);
          ctx.moveTo(x, y);
          ctx.lineTo(x + size, y - 12 * size);
        }
        ctx.stroke();
      }
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    }

    new ResizeObserver(reset).observe(canvas);
    new MutationObserver(reset).observe(document.documentElement, {attributeFilter: ['data-theme']});
    reduced.addEventListener('change', reset);
    return reset;
  }

  const scenes = cities.map(city => {
    const shore = document.querySelector('.shore.' + city);
    const update = precipitation(shore.querySelector('canvas'));
    return current => {
      const type = condition(current?.weather_code) || 'clear';
      shore.classList.toggle('snowpack', current?.snow_depth > 0);
      if (shore.dataset.weather === type) return;
      shore.dataset.weather = type;
      update();
    };
  });

  function render(data) {
    scenes.forEach((show, i) => show(data?.[i]?.current));
  }

  async function refresh() {
    if (document.hidden || Date.now() - lastCheck < refreshPeriod) return;
    lastCheck = Date.now();
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey));
      if (cached && lastCheck - cached.time < refreshPeriod) {
        lastCheck = cached.time;
        // Let the default clear sky paint first, then crossfade into the cached weather.
        if (initial && !reduced.matches) {
          initial = false;
          requestAnimationFrame(() => setTimeout(() => render(cached.data), 250));
        } else {
          initial = false;
          render(cached.data);
        }
        return;
      }
    } catch { /* Storage can be disabled. */ }
    initial = false;

    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(10000), referrerPolicy: 'no-referrer' });
      if (!response.ok) throw new Error('Weather unavailable');
      const data = await response.json();
      render(data);
      try { localStorage.setItem(cacheKey, JSON.stringify({time: lastCheck, data})); } catch {}
    } catch {
      render(null);
      lastCheck = 0;
    }
  }
  refresh();
  setInterval(refresh, 60000);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('online', refresh);
})();
