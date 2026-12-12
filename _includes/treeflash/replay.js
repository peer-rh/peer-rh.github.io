function stream(section, index) {
  const { text, updates, metrics } = replayTraces[index];
  const output = section.querySelector('pre');
  const status = section.querySelector('.status');
  const finalOffset = text.indexOf('### ✅ Final Answer:');
  const [lastFrame] = updates.at(-1);
  const final = document.createElement('strong');
  const stats = document.createElement('small');
  final.textContent = text.slice(finalOffset);
  stats.textContent = '\n\n' + metrics;

  output.hidden = false;
  let previousOffset;
  return frame => {
    const update = updates.findLast(([at]) => at <= frame);
    const offset = update?.[1] ?? 0;
    const done = frame >= lastFrame;
    const label = done ? 'done' : offset ? 'generating' : 'queued';
    if (status.textContent !== label) {
      status.textContent = label;
      section.dataset.state = label;
    }

    if (offset !== previousOffset) {
      previousOffset = offset;
      if (done) {
        output.replaceChildren(text.slice(0, finalOffset), final, stats);
      } else {
        output.textContent = text.slice(0, offset);
      }
      output.scrollTop = output.scrollHeight;
    }
  };
}

function replay(root) {
  const play = root.querySelector('.play');
  const range = root.querySelector('input');
  const clock = root.querySelector('.time');
  const streams = Array.from(root.querySelectorAll('section'), stream);
  const lastFrame = Math.max(...replayTraces.map(({ updates }) => updates.at(-1)[0]));
  const duration = Math.ceil((lastFrame - 1) * 100 / replayFramesPerSecond) / 100;
  range.max = duration;
  let time = 0, previous, frame;
  function render(seconds) {
    time = Math.min(duration, seconds);
    range.value = time;
    clock.textContent = time.toFixed(1) + 's';
    const playbackFrame = time * replayFramesPerSecond + 1 + 1e-9;
    streams.forEach(update => update(playbackFrame));
  }
  function tick(now) {
    if (now > previous) {
      render(time + (now - previous) / 1000);
      previous = now;
    }
    if (time < duration) frame = requestAnimationFrame(tick);
    else toggle(false);
  }
  function toggle(playing) {
    cancelAnimationFrame(frame);
    frame = null;
    if (playing) {
      if (time >= duration) render(0);
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
    play.classList.toggle('playing', playing);
    play.title = playing ? 'Pause' : time === duration ? 'Replay' : 'Play';
    play.setAttribute('aria-label', play.title);
  }
  play.onclick = () => toggle(!frame);
  root.querySelector('.restart').onclick = () => { render(0); toggle(true); };
  range.oninput = () => { render(Number(range.value)); toggle(false); };
  root.querySelector('.transport').hidden = false;
  render(0);
  toggle(false);
  const observer = new IntersectionObserver(([entry]) => {
    if (!root.isConnected || entry.intersectionRatio < .45) return;
    observer.disconnect();
    if (!time && !frame && !matchMedia('(prefers-reduced-motion: reduce)').matches) toggle(true);
  }, { threshold: .45 });
  observer.observe(root);
  root.closest('main').addEventListener('site:leave', () => toggle(false));
  document.addEventListener('visibilitychange', () => { if (document.hidden) toggle(false); });
}
