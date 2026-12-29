/* ============================================================
   NPMC — real 3D brain on the home page
   Surface: FreeSurfer "fsaverage" (average of 40 real MRI scans), made light in models/*.bin.
   Two places: [data-brain="hero"] turns slowly; [data-brain="method"] changes with the four steps.
   Plain WebGL, no libraries. Until it is ready (or if the browser cannot show it) the picture under it stays.
   Stops when off screen, when the visitor presses pause, and for "reduce motion" settings.
   ============================================================ */
(function () {
  'use strict';

  const stages = Array.from(document.querySelectorAll('[data-brain]'));
  if (!stages.length) return;

  const phone = window.matchMedia('(max-width: 768px)').matches;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const RAD = Math.PI / 180;

  /* ── Pause switch, shared with js/eeg-line.js ── */
  const motion = {
    get off() { return calm.matches || document.documentElement.classList.contains('motion-off'); },
  };

  /* ── What each state looks like: camera angle and how strong each layer is ── */
  const HERO = { az: -52, el: 14, zoom: 1, map: 0, relief: 0, dots: 0, coil: 0, pulse: 0, wave: 0.55 };
  const STEPS = [
    { az: 28, el: 38, zoom: 0.92, map: 1, relief: 0, dots: 1, coil: 0, pulse: 0, wave: 0 },
    { az: -66, el: 20, zoom: 0.8, map: 0.45, relief: 0.35, dots: 0, coil: 1, pulse: 1, wave: 0 },
    { az: -150, el: 24, zoom: 0.98, map: 0.25, relief: 0.6, dots: 0, coil: 0, pulse: 0, wave: 1 },
    { az: -332, el: 38, zoom: 0.92, map: 1, relief: 0.62, dots: 1, coil: 0, pulse: 0, wave: 0 },
  ];
  const KEYS = Object.keys(HERO);

  /* 19 electrode places of the standard 10–20 cap, in the units of the model */
  const CAP = [[-.345, 1.167, -.259], [.336, 1.178, -.26], [-.814, .691, -.31], [-.584, .813, .305], [-.004, .875, .584], [.588, .827, .289], [.831, .713, -.317], [-.974, .019, -.286], [-.758, .07, .56], [-.003, .098, .972], [.763, .078, .551], [.969, .031, -.288], [-.839, -.64, -.208], [-.616, -.701, .463], [-.004, -.728, .769], [.632, -.699, .47], [.831, -.636, -.208], [-.345, -1.088, -.078], [.335, -1.084, -.078]];
  const TARGET = [-.49, .64, .165]; // left frontal area, a usual place for TMS

  /* ── Shaders ── */
  const CAMERA = `
    uniform mat3 uView; uniform vec4 uCam; // zoom, aspect, distance
    vec4 project(vec3 p) {
      vec3 v = uView * p; float w = uCam.z - v.z;
      return vec4(v.x * uCam.x / uCam.y, v.y * uCam.x, ((w - 1.0) / 7.0 * 2.0 - 1.0) * w, w);
    }`;
  const BRAIN_VS = `
    attribute vec3 aPos; attribute vec3 aNormal; attribute float aSulc;
    varying vec3 vP; varying vec3 vN; varying float vS;
    ${CAMERA}
    void main() { vP = aPos * 1.14309; vN = uView * aNormal; vS = aSulc; gl_Position = project(vP); } // 1.14309 = 32767 / (4095 * 7)`;
  const BRAIN_FS = `
    precision highp float;
    varying vec3 vP; varying vec3 vN; varying float vS;
    uniform float uMap, uRelief, uPulse, uWave, uTime; uniform vec3 uTarget;
    float spot(vec3 c, float s) { vec3 d = vP - c; return exp(-dot(d, d) / (2.0 * s * s)); }
    void main() {
      vec3 n = normalize(vN);
      float fold = smoothstep(0.30, 0.68, vS);                       // 0 ridge … 1 groove
      vec3 base = mix(vec3(0.80, 0.755, 0.72), vec3(0.235, 0.215, 0.27), fold);

      // Activity map: warm = more active, blue = less active (illustration)
      float hot = spot(vec3(.47, .66, .20), .27) + .80 * spot(vec3(-.45, .70, .12), .23) + .75 * spot(vec3(.0, .36, .52), .22);
      float cold = .85 * spot(vec3(.12, -.72, .36), .34) + .5 * spot(vec3(-.72, -.30, -.02), .24);
      float k = 1.0 - uRelief;
      float h = clamp(hot * k, 0.0, 1.0), c = clamp(cold * k, 0.0, 1.0);
      vec3 green = vec3(.20, .60, .47);
      vec3 heat = mix(green, vec3(.95, .76, .26), smoothstep(.10, .42, h));
      heat = mix(heat, vec3(.86, .27, .17), smoothstep(.42, .88, h));
      heat = mix(heat, vec3(.17, .39, .80), smoothstep(.14, .72, c));
      base = mix(base, heat * mix(1.0, .50, fold), uMap * .80);

      // Light: soft key from the upper left, cool fill, gold edge
      float key = max(dot(n, normalize(vec3(-.45, .62, .64))), 0.0);
      float fill = .5 + .5 * n.y;
      vec3 col = base * (key * vec3(.98, .94, .88) + mix(vec3(.10, .10, .16), vec3(.20, .22, .32), fill));
      col *= mix(1.0, .74, fold);
      vec3 halfway = normalize(vec3(-.45, .62, 1.64));
      col += pow(max(dot(n, halfway), 0.0), 38.0) * .16 * (1.0 - fold);
      col += pow(1.0 - max(n.z, 0.0), 2.6) * vec3(.79, .60, .32) * .62;

      // Neurofeedback / resting rhythm: a slow wave that travels from back to front
      float w = pow(.5 + .5 * sin(vP.y * 5.0 + vP.z * 1.6 - uTime * 1.1), 5.0);
      col += w * uWave * vec3(.83, .66, .38) * .40 * (1.0 - .6 * fold);

      // TMS: slow rings that spread from the treated place
      float d = distance(vP, uTarget);
      float ring = pow(.5 + .5 * sin(d * 22.0 - uTime * 2.6), 3.0) * exp(-d * 3.4);
      col += uPulse * (ring * 1.0 + exp(-d * d * 26.0) * .45) * vec3(1.0, .80, .42);
      gl_FragColor = vec4(col, 1.0);
    }`;
  const DOT_VS = `
    attribute vec3 aPos; uniform float uSize; ${CAMERA}
    void main() { gl_Position = project(aPos); gl_PointSize = uSize * uCam.z / gl_Position.w; }`;
  const DOT_FS = `
    precision mediump float; uniform float uAlpha;
    void main() {
      float r = length(gl_PointCoord - .5) * 2.0;
      float core = smoothstep(.46, .38, r), rim = smoothstep(.66, .58, r), halo = pow(max(1.0 - r, 0.0), 2.0) * .55;
      vec3 col = mix(vec3(.79, .62, .34), vec3(1.0, .95, .84), core);
      float a = max(rim, halo) * uAlpha;
      gl_FragColor = vec4(col * a, a);
    }`;
  const COIL_VS = `
    attribute vec3 aPos; attribute vec3 aNormal; uniform vec3 uShift; varying vec3 vN; ${CAMERA}
    void main() { vN = uView * aNormal; gl_Position = project(aPos + uShift); }`;
  const COIL_FS = `
    precision mediump float; varying vec3 vN; uniform float uAlpha;
    void main() {
      vec3 n = normalize(vN);
      float key = max(dot(n, normalize(vec3(-.45, .62, .64))), 0.0);
      vec3 col = vec3(.86, .66, .36) * (.34 + .85 * key) + pow(max(dot(n, normalize(vec3(-.3, .5, 1.5))), 0.0), 24.0) * .5;
      gl_FragColor = vec4(col * uAlpha, uAlpha);
    }`;

  /* ── Mesh file: gzip; every number stored as a small step from the one before ── */
  let meshPromise = null;
  function loadMesh() {
    if (!meshPromise) {
      meshPromise = fetch(phone ? '/models/brain-s.bin?v=1' : '/models/brain.bin?v=1')
        .then((r) => { if (!r.ok) throw new Error('mesh ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); })
        .then(unpack);
    }
    return meshPromise;
  }

  function unpack(buf) {
    const b = new Uint8Array(buf); const head = new DataView(buf);
    const nv = head.getUint32(0, true), ni = head.getUint32(4, true);
    let o = 8;
    const unzig = (v) => (v >>> 1) ^ -(v & 1);
    const wide = (n, put) => { for (let i = 0; i < n; i++) put(i, unzig(b[o + i] | (b[o + n + i] << 8))); o += 2 * n; };
    const slim = (n, put) => { for (let i = 0; i < n; i++) put(i, unzig(b[o + i])); o += n; };
    // 12 bytes per point: 3 × int16 place, 1 pad, 3 × int8 normal, 1 × uint8 fold depth
    const out = new ArrayBuffer(nv * 12);
    const s16 = new Int16Array(out), s8 = new Int8Array(out), u8 = new Uint8Array(out);
    for (let k = 0; k < 3; k++) { let a = 0; wide(nv, (i, d) => { a += d; s16[i * 6 + k] = a * 7; }); }
    for (let k = 0; k < 3; k++) { let a = 0; slim(nv, (i, d) => { a += d; s8[i * 12 + 8 + k] = a * 2; }); }
    { let a = 0; slim(nv, (i, d) => { a += d; u8[i * 12 + 11] = a * 4; }); }
    const index = new Uint16Array(ni); let top = 0;
    wide(ni, (i, d) => { const v = top - d; index[i] = v; if (v >= top) top = v + 1; });
    return { vertices: out, index };
  }

  /* ── Figure-of-eight coil: real windings side by side ── */
  function buildCoil() {
    const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return v.map((x) => x / l); };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const out = norm([-.60, .66, .45]); const side = norm(cross(out, [0, 0, 1])); const up = cross(side, out);
    const pos = [], idx = []; const A = 56, B = 8, tube = .021;
    [-1, 1].forEach((wing) => [.17, .235, .30, .365].forEach((R) => {
      const start = pos.length / 6;
      for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) {
        const u = i / A * 2 * Math.PI, v = j / B * 2 * Math.PI;
        const x = Math.cos(u), y = Math.sin(u), rr = R + tube * Math.cos(v);
        for (let k = 0; k < 3; k++) pos.push(TARGET[k] + out[k] * (.23 + tube * Math.sin(v)) + side[k] * (wing * .385 + rr * x) + up[k] * rr * y);
        for (let k = 0; k < 3; k++) pos.push((side[k] * x + up[k] * y) * Math.cos(v) + out[k] * Math.sin(v));
        if (i < A && j < B) { const p = start + i * (B + 1) + j; idx.push(p, p + 1, p + B + 1, p + 1, p + B + 2, p + B + 1); }
      }
    }));
    return { vertices: new Float32Array(pos), index: new Uint16Array(idx), out };
  }

  function program(gl, vs, fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('program: ' + gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    return { p, u, a: (name) => gl.getAttribLocation(p, name) };
  }

  function buffer(gl, kind, data) { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, gl.STATIC_DRAW); return b; }

  function createScene(canvas, mesh) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('no webgl');
    const brain = program(gl, BRAIN_VS, BRAIN_FS), dot = program(gl, DOT_VS, DOT_FS), wire = program(gl, COIL_VS, COIL_FS);
    const coil = buildCoil();
    const vb = buffer(gl, gl.ARRAY_BUFFER, mesh.vertices), ib = buffer(gl, gl.ELEMENT_ARRAY_BUFFER, mesh.index);
    const cb = buffer(gl, gl.ARRAY_BUFFER, coil.vertices), ci = buffer(gl, gl.ELEMENT_ARRAY_BUFFER, coil.index);
    const db = buffer(gl, gl.ARRAY_BUFFER, new Float32Array(CAP.flat().map((v) => v * .97)));
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    function attr(prog, list, stride) {
      for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
      list.forEach(([name, size, type, normalised, offset]) => {
        const loc = prog.a(name); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, normalised, stride, offset);
      });
    }

    return function draw(s, time) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const ca = Math.cos(s.az * RAD), sa = Math.sin(s.az * RAD), ce = Math.cos(s.el * RAD), se = Math.sin(s.el * RAD);
      const d = [sa * ce, ca * ce, se], r = [-ca, sa, 0], u = [-sa * se, -ca * se, ce];
      const view = new Float32Array([r[0], u[0], d[0], r[1], u[1], d[1], r[2], u[2], d[2]]);
      const dist = 4.6; const zoom = 3.95 * s.zoom * Math.min(1, w / h);
      const cam = (prog) => { gl.useProgram(prog.p); gl.uniformMatrix3fv(prog.u.uView, false, view); gl.uniform4f(prog.u.uCam, zoom, w / h, dist, 0); };

      cam(brain);
      gl.uniform1f(brain.u.uMap, s.map); gl.uniform1f(brain.u.uRelief, s.relief); gl.uniform1f(brain.u.uPulse, s.pulse);
      gl.uniform1f(brain.u.uWave, s.wave); gl.uniform1f(brain.u.uTime, time); gl.uniform3fv(brain.u.uTarget, TARGET);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      attr(brain, [['aPos', 3, gl.SHORT, true, 0], ['aNormal', 3, gl.BYTE, true, 8], ['aSulc', 1, gl.UNSIGNED_BYTE, true, 11]], 12);
      gl.drawElements(gl.TRIANGLES, mesh.index.length, gl.UNSIGNED_SHORT, 0);

      gl.enable(gl.BLEND);
      if (s.coil > .01) {
        cam(wire); const away = (1 - s.coil) * .9;
        gl.uniform3f(wire.u.uShift, coil.out[0] * away, coil.out[1] * away, coil.out[2] * away);
        gl.uniform1f(wire.u.uAlpha, Math.min(1, s.coil * 1.2));
        gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ci);
        attr(wire, [['aPos', 3, gl.FLOAT, false, 0], ['aNormal', 3, gl.FLOAT, false, 12]], 24);
        gl.drawElements(gl.TRIANGLES, coil.index.length, gl.UNSIGNED_SHORT, 0);
      }
      if (s.dots > .01) {
        cam(dot); gl.uniform1f(dot.u.uAlpha, s.dots); gl.uniform1f(dot.u.uSize, Math.min(w, h) * .052);
        gl.depthMask(false);
        gl.bindBuffer(gl.ARRAY_BUFFER, db); attr(dot, [['aPos', 3, gl.FLOAT, false, 0]], 12);
        gl.drawArrays(gl.POINTS, 0, CAP.length); gl.depthMask(true);
      }
      gl.disable(gl.BLEND);
    };
  }

  /* ── One stage on the page ── */
  async function start(stage) {
    const canvas = stage.querySelector('canvas'); const isHero = stage.dataset.brain === 'hero';
    const draw = createScene(canvas, await loadMesh());
    const goal = () => (isHero ? HERO : STEPS[Number(stage.dataset.step) || 0]);
    const now = Object.assign({}, goal());
    let visible = false, frame = 0, last = 0, clock = 0, turn = 0, lost = false;

    function settle(dt) {
      const g = goal(); let moving = false; const f = motion.off ? 1 : 1 - Math.exp(-dt * 3.2);
      KEYS.forEach((k) => { const diff = g[k] - now[k]; if (Math.abs(diff) > .002) { now[k] += diff * f; moving = true; } else now[k] = g[k]; });
      return moving;
    }
    function paint() {
      const sway = isHero ? turn : Math.sin(clock * .35) * 7;
      draw(Object.assign({}, now, { az: now.az + sway }), clock);
    }
    function tick(ms) {
      frame = 0; if (!visible || lost) return;
      const gap = ms - last;
      if (last && gap < (phone ? 30 : 14)) { frame = requestAnimationFrame(tick); return; }
      const dt = last ? Math.min(gap / 1000, .1) : 0; last = ms;
      if (!motion.off) { clock += dt; turn += dt * 6; }
      const moving = settle(dt); paint();
      if (!motion.off || moving) frame = requestAnimationFrame(tick); else last = 0;
    }
    const wake = () => { if (!frame && visible && !lost) { last = 0; frame = requestAnimationFrame(tick); } };

    new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: '80px' }).observe(stage);
    new ResizeObserver(wake).observe(canvas);
    document.addEventListener('npmc:motion', wake);
    calm.addEventListener('change', wake);
    new MutationObserver(wake).observe(stage, { attributes: true, attributeFilter: ['data-step'] });
    canvas.addEventListener('webglcontextlost', () => { lost = true; stage.classList.remove('is-live'); });
    paint(); stage.classList.add('is-live');
  }

  /* ── Four steps: the one nearest the reading line is the current one ── */
  function followSteps() {
    const stage = document.querySelector('[data-brain="method"]'); const list = document.querySelector('.method__steps');
    if (!stage || !list) return;
    let queued = false;
    function update() {
      queued = false;
      if (!list.children.length) return; // js/home.js has not filled the cards yet
      const line = window.innerHeight * (window.innerWidth <= 900 ? .72 : .5); let best = 0, near = Infinity;
      Array.from(list.children).forEach((el, i) => {
        const b = el.getBoundingClientRect(); const gap = Math.abs(b.top + b.height / 2 - line);
        if (gap < near) { near = gap; best = i; }
      });
      if (stage.dataset.step === String(best) && list.children[best].classList.contains('is-on')) return;
      stage.dataset.step = best;
      Array.from(list.children).forEach((el, i) => el.classList.toggle('is-on', i === best));
    }
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask);
    document.addEventListener('npmc:steps', update); // the language changed, the cards are new
    update();
  }

  /* ── Pause button ── */
  function pauseButton() {
    const btn = document.querySelector('.motion-btn'); if (!btn) return;
    const root = document.documentElement;
    try { if (localStorage.getItem('npmc-motion') === 'off') root.classList.add('motion-off'); } catch (e) { /* private mode: not remembered */ }
    const sync = () => { document.dispatchEvent(new CustomEvent('npmc:motion')); };
    btn.addEventListener('click', () => {
      const off = root.classList.toggle('motion-off');
      try { localStorage.setItem('npmc-motion', off ? 'off' : 'on'); } catch (e) { /* private mode: not remembered */ }
      sync();
    });
    sync();
  }

  pauseButton();
  followSteps();

  const canRun = 'DecompressionStream' in window && 'ResizeObserver' in window && !saveData;
  if (!canRun) return; // the picture stays
  const begin = () => stages.forEach((stage) => {
    // The second brain is built only when the visitor gets near it.
    const io = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      io.disconnect();
      start(stage).catch((err) => { stage.classList.add('is-still'); console.warn('NPMC brain: picture shown instead —', err.message); });
    }, { rootMargin: '600px' });
    io.observe(stage);
  });
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(begin, { timeout: 1200 }) : setTimeout(begin, 200));
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
})();
