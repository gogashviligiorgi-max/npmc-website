/* ============================================================
   NPMC — quiet EEG trace between sections (replaces the moving dots)
   A drawn, brain-wave-like line: decoration, not a patient's recording.
   Moves only while on screen; stands still after "pause" or with "reduce motion".
   ============================================================ */
(function () {
  'use strict';
  const lines = Array.from(document.querySelectorAll('.eeg-line'));
  if (!lines.length) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => calm.matches || document.documentElement.classList.contains('motion-off');

  // Alpha rhythm that swells and fades, on top of slower and faster small waves.
  function wave(x, k) {
    const swell = .25 + .75 * Math.pow(.5 + .5 * Math.sin(x * .0062 + k * 2.1), 2);
    return swell * Math.sin(x * .118 + 1.4 * Math.sin(x * .011 + k)) * .62
      + Math.sin(x * .021 + k * 1.7) * .2 + Math.sin(x * .31 + k * 3 + Math.sin(x * .05)) * .09 + Math.sin(x * .47 + k) * .05;
  }

  lines.forEach((box, n) => {
    const canvas = document.createElement('canvas'); box.appendChild(canvas);
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let visible = false, frame = 0, last = 0, shift = n * 700;
    function paint() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.lineJoin = 'round';
      [[.30, .16, 1], [.72, .16, 2], [.5, .8, 0]].forEach(([y, alpha, k]) => {
        ctx.beginPath(); ctx.strokeStyle = 'rgba(214,184,128,' + alpha + ')'; ctx.lineWidth = k ? 1 : 1.5;
        for (let x = 0; x <= w; x += 2) ctx.lineTo(x, h * y + wave(x + shift * (k ? .8 : 1), k + n) * h * .3);
        ctx.stroke();
      });
    }
    function tick(ms) {
      frame = 0; if (!visible) return;
      if (last && ms - last < 30) { frame = requestAnimationFrame(tick); return; }
      if (!still() && last) shift += Math.min(ms - last, 100) * .045;
      last = ms; paint();
      if (!still()) frame = requestAnimationFrame(tick);
    }
    const wake = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
    new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: '60px' }).observe(box);
    window.addEventListener('resize', wake); document.addEventListener('npmc:motion', wake); calm.addEventListener('change', wake);
  });
})();
