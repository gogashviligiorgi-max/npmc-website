/* ============================================================
   NPMC — 3D scenes on the home page
   Brain: FreeSurfer "fsaverage" (average of 40 real MRI scans), gently smoothed.
   People: MakeHuman base shape (CC0). Both made light in models/*.bin.
   [data-brain="hero"] sways slowly; [data-brain="method"] shows the four steps while you scroll:
   brain map · patient in an armchair with the coil on, therapist in another one opposite · training with a screen · map again.
   Plain WebGL, no libraries; the painting is in js/brain3d-shaders.js. Until it is ready
   (or if the browser cannot show it) the picture under it stays.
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
  const PAINT = window.NPMC_SHADERS;
  if (!PAINT) return;

  /* ── Pause switch, shared with js/eeg-line.js ── */
  const motion = {
    get off() { return calm.matches || document.documentElement.classList.contains('motion-off'); },
  };

  /* ── What each scene looks like: camera (angle, half of the visible width, point looked at) and how strong each part is ── */
  const HERO = { az: 42, el: 7, size: 1.62, x: 0, y: .08, z: -.34, map: 0, relief: 0, dots: 0, coil: 0, talk: 0, train: 0, wave: .35, dist: 9 };
  const MAP = { az: 38, el: 20, size: 1.58, x: 0, y: .05, z: -.12, map: 1, relief: 0, dots: 1, coil: 0, talk: 0, train: 0, wave: 0, dist: 9 };
  const STEPS = [
    MAP,
    { az: 124, el: 13, size: 7.7, x: 1.4, y: 5.15, z: -4.5, map: .30, relief: .4, dots: 0, coil: 1, talk: 1, train: 0, wave: 0, dist: 15 },
    { az: 126, el: 10, size: 2.42, x: .3, y: 1.12, z: -.40, map: 0, relief: .6, dots: 1, coil: 0, talk: 0, train: 1, wave: 1, dist: 9 },
    Object.assign({}, MAP, { relief: .68 }),
  ];
  const KEYS = Object.keys(HERO);
  const PATIENT = { milk: .12, solid: 0, skin: [.84, .80, .98], top: [.76, .73, .95], legs: [.47, .47, .70] };
  const GUIDE = { milk: .60, solid: 1, skin: [.98, .82, .72], top: [.55, .80, .78], legs: [.36, .40, .56] };

  /* 19 electrode places of the standard 10–20 cap, laid on the head shape */
  const CAP = [[-.343,1.195,-.27], [0.328,1.195,-.27], [-.824,.682,-.302], [-.674,.877,.318], [-.007,1.005,.697], [0.659,.877,.318], [0.8,.711,-.31], [-.924,.029,-.284], [-.798,.043,.625], [0.098,.039,1.068], [0.832,.045,.529], [0.976,.058,-.327], [-.792,-.564,-.187], [-.647,-.731,.4], [0.089,-.774,.716], [0.632,-.731,.4], [0.777,-.564,-.187], [-.3,-1.046,-.12], [0.285,-1.046,-.12]];
  const TARGET = [.486, .447, .365]; // right frontal area, on the surface of the brain
  const HERE = [0, 0, 0, 1];
  const THERAPIST = [0, 19, .282, -1]; // sits opposite at some distance, turned to the patient
  const FLOOR = -14.067;
  const VOICE = { mid: [0, 9.5, -.98], reach: 8.1 }; // from mouth to mouth

  /* ── Mesh files: gzip; every number stored as a small step from the one before ── */
  let meshPromise = null;
  function load(name) {
    return fetch('/models/' + name + '?v=3')
      .then((r) => { if (!r.ok) throw new Error(name + ' ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); })
      .then(unpack);
  }
  function loadMesh() {
    if (!meshPromise) meshPromise = Promise.all([load(phone ? 'brain-s.bin' : 'brain.bin'), load('human.bin')]);
    return meshPromise;
  }
  // The room is needed only for the four steps, not for the first screen.
  const loadRoom = () => Promise.all(['patient.bin', 'therapist.bin', 'room.bin'].map(load));

  function unpack(buf) {
    const b = new Uint8Array(buf); const head = new DataView(buf);
    const nv = head.getUint32(0, true), ni = head.getUint32(4, true);
    const box = [8, 12, 16, 20].map((at) => head.getFloat32(at, true)); // middle x, y, z and half size
    box[3] *= 32767 / (4095 * 7);
    let o = 24;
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
    return { vertices: out, index, box };
  }

  /* ── Shapes made in code ── */
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return v.map((x) => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const blend = (...parts) => [0, 1, 2].map((k) => parts.reduce((sum, [v, n]) => sum + v[k] * n, 0));
  const OUT = norm([.629, .46, .626]); // straight out of the head at the treated place
  const HANDLE = norm(cross(OUT, norm(cross([-.10, -.86, .50], OUT)))); // up and back
  const SIDE = cross(HANDLE, OUT);

  function sheet(mesh, rows, cols, at) { // at(i, j) → [place, normal, gold]
    const start = mesh.pos.length / 7;
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      const [p, n, g] = at(i / rows, j / cols); mesh.pos.push(...p, ...n, g);
      if (i < rows && j < cols) { const q = start + i * (cols + 1) + j; mesh.idx.push(q, q + 1, q + cols + 1, q + 1, q + cols + 2, q + cols + 1); }
    }
  }

  /* Figure-of-eight coil: two padded wings bent a little around the head, and a handle */
  function buildCoil() {
    const mesh = { pos: [], idx: [] }; const soft = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
    const lift = .075, bend = .26;
    [-1, 1].forEach((wing) => {
      const flat = blend([SIDE, Math.cos(bend)], [OUT, -wing * Math.sin(bend)]); const face = blend([OUT, Math.cos(bend)], [SIDE, wing * Math.sin(bend)]);
      const mid = blend([TARGET, 1], [OUT, lift], [flat, wing * .365]);
      const ring = (R, wide, thick, gold, raise) => sheet(mesh, 64, 20, (a, b) => {
        const u = a * 2 * Math.PI, v = -b * 2 * Math.PI, c = Math.cos(v), s = Math.sin(v);
        const away = blend([flat, Math.cos(u)], [HANDLE, Math.sin(u)]); const e = gold ? 1 : .62;
        return [blend([mid, 1], [away, R + wide * soft(c, e)], [face, raise + thick * soft(s, e)]), norm(blend([away, c / wide], [face, s / thick])), gold];
      });
      ring(.285, .125, .052, 0, 0); ring(.285, .012, .012, 1, .050);
    });
    const root = blend([TARGET, 1], [OUT, lift + .03]); const way = norm(blend([HANDLE, 1], [OUT, .30])); const top = norm(cross(SIDE, way));
    sheet(mesh, 40, 20, (step, b) => { // handle: a soft capsule
      const a = .5 - .5 * Math.cos(step * Math.PI), t = a * 2 - 1, v = -b * 2 * Math.PI, thin = Math.pow(Math.max(1 - Math.pow(Math.abs(t), 8), 0), .5);
      const w = (.115 - .012 * a) * thin, h = (.070 - .006 * a) * thin;
      return [blend([root, 1], [way, -.15 + a * .86], [SIDE, w * Math.cos(v)], [top, h * Math.sin(v)]), norm(blend([SIDE, Math.cos(v)], [top, Math.sin(v) * 1.5], [way, Math.pow(t, 9) * 4])), 0];
    });
    return { vertices: new Float32Array(mesh.pos), index: new Uint16Array(mesh.idx) };
  }

  function buildRing() {
    const mesh = { pos: [], idx: [] };
    sheet(mesh, 72, 8, (a, b) => {
      const u = a * 2 * Math.PI, v = -b * 2 * Math.PI, c = Math.cos(v), n = [Math.cos(u) * c, Math.sin(u) * c, Math.sin(v)];
      return [[Math.cos(u) * (1 + .018 * c), Math.sin(u) * (1 + .018 * c), .018 * Math.sin(v)], n, 0];
    });
    return { vertices: new Float32Array(mesh.pos), index: new Uint16Array(mesh.idx) };
  }

  /* The signal: a curve of small lights from the cap to the screen */
  const SCREEN = { mid: [.62, 2.42, -.42], side: norm([.86, .5, 0]).map((x) => x * 1.02), up: [0, 0, .68] };
  function buildSignal() {
    const a = [.832, .045, .529], b = [1.0, .95, 1.0], c = [.42, 1.62, .10]; const pts = [];
    for (let i = 0; i <= 34; i++) { const t = i / 34; pts.push(...blend([a, (1 - t) * (1 - t)], [b, 2 * t * (1 - t)], [c, t * t]), i); }
    return new Float32Array(pts);
  }

  function program(gl, { vs, fs }) {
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

  function createScene(canvas, [brainMesh, humanMesh], room) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('no webgl');
    const P = {}; Object.keys(PAINT).forEach((name) => { P[name] = program(gl, PAINT[name]); });
    const model = (m) => ({ v: buffer(gl, gl.ARRAY_BUFFER, m.vertices), i: buffer(gl, gl.ELEMENT_ARRAY_BUFFER, m.index), n: m.index.length, box: m.box });
    const M = { brain: model(brainMesh), human: model(humanMesh), coil: model(buildCoil()), ring: model(buildRing()) };
    if (room) ['patient', 'therapist', 'room'].forEach((name, i) => { M[name] = model(room[i]); });
    const cap = buffer(gl, gl.ARRAY_BUFFER, new Float32Array(CAP.flatMap((p, i) => [...p, i])));
    const signalData = buildSignal(); const signal = buffer(gl, gl.ARRAY_BUFFER, signalData);
    const quad = buffer(gl, gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    const PACKED = [['aPos', 3, gl.SHORT, true, 0], ['aNormal', 3, gl.BYTE, true, 8], ['aSulc', 1, gl.UNSIGNED_BYTE, true, 11]];
    const FLOATS = [['aPos', 3, gl.FLOAT, false, 0], ['aNormal', 3, gl.FLOAT, false, 12], ['aGold', 1, gl.FLOAT, false, 24]];
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    let shot = null; // camera of the current frame

    function use(prog, values) {
      gl.useProgram(prog.p); gl.uniformMatrix3fv(prog.u.uView, false, shot.view); gl.uniform4fv(prog.u.uCam, shot.cam); gl.uniform3fv(prog.u.uAt, shot.at);
      Object.keys(values).forEach((name) => {
        const v = values[name], at = prog.u[name];
        if (v.length === 9) gl.uniformMatrix3fv(at, false, v); else if (v.length === 4) gl.uniform4fv(at, v); else if (v.length === 3) gl.uniform3fv(at, v); else gl.uniform1f(at, v);
      });
    }
    function attr(prog, list, stride) {
      for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
      list.forEach(([name, size, type, normalised, offset]) => {
        const loc = prog.a(name); if (loc < 0) return;
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, normalised, stride, offset);
      });
    }
    function mesh(prog, m, values, list, stride) {
      use(prog, values); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); attr(prog, list, stride);
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    }
    function dots(buf, count, values) {
      use(P.dot, values); gl.bindBuffer(gl.ARRAY_BUFFER, buf); attr(P.dot, [['aPos', 3, gl.FLOAT, false, 0], ['aIndex', 1, gl.FLOAT, false, 12]], 16);
      gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, count); gl.depthMask(true);
    }
    function panel(prog, values) {
      use(prog, values); gl.bindBuffer(gl.ARRAY_BUFFER, quad); attr(prog, [['aCorner', 2, gl.FLOAT, false, 0]], 8);
      gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.enable(gl.CULL_FACE);
    }
    // First its depth alone, then its colour, so only the nearest surface shows.
    function layered(prog, m, values) {
      gl.colorMask(false, false, false, false); mesh(prog, m, values, PACKED, 12);
      gl.colorMask(true, true, true, true); mesh(prog, m, values, PACKED, 12);
    }
    // look: how milky or solid the head is, its colour, colours of the clothes. seated: how much of the body below the neck is shown
    function person(m, look, place, seated, open) {
      layered(P.human, m, { uBox: m.box, uPlace: place, uMilk: look.milk, uSolid: look.solid, uTint: look.skin, uTop: look.top, uLegs: look.legs, uBody: seated, uOpen: open, uTarget: TARGET });
    }
    // Field rings go through the brain, so they are drawn over it.
    function magneticField(strength, time) {
      const plane = new Float32Array([...SIDE, ...HANDLE, ...OUT]);
      gl.disable(gl.DEPTH_TEST);
      for (let i = 0; i < 4; i++) {
        const t = (time * .22 + i / 4) % 1; const fade = Math.sin(Math.PI * Math.min(t * 1.15, 1));
        mesh(P.field, M.ring, { uMid: blend([TARGET, 1], [OUT, .02 - t * 1.05]), uSize: .30 + t * .80, uPlane: plane, uAlpha: fade * .62 * strength }, FLOATS, 28);
      }
      gl.enable(gl.DEPTH_TEST);
    }

    function aim(s, w, h) {
      const ca = Math.cos(s.az * RAD), sa = Math.sin(s.az * RAD), ce = Math.cos(s.el * RAD), se = Math.sin(s.el * RAD);
      const d = [sa * ce, ca * ce, se], r = [-ca, sa, 0], u = [-sa * se, -ca * se, ce];
      shot = { r, u, at: [s.x, s.y, s.z], cam: [s.dist / s.size * Math.min(1, w / h), w / h, s.dist, 13 + (s.dist - 9) * 6], view: new Float32Array([r[0], u[0], d[0], r[1], u[1], d[1], r[2], u[2], d[2]]) };
    }

    return function draw(s, time) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); aim(s, w, h);
      const calmness = .5 - .5 * Math.cos(time * .5); const unit = Math.min(w, h) / s.size;

      const seated = M.patient && s.talk > .01 ? s.talk : 0;
      if (seated) {
        gl.enable(gl.BLEND);
        panel(P.floor, { uMid: [0, 9.5, FLOOR], uSide: [15, 0, 0], uUp: [0, 23, 0], uAlpha: seated });
        layered(P.room, M.room, { uBox: M.room.box, uAlpha: seated });
        gl.disable(gl.BLEND);
      }
      mesh(P.brain, M.brain, { uBox: M.brain.box, uMap: s.map, uRelief: s.relief, uPulse: s.coil, uWave: s.wave, uCalm: s.train > .02 ? calmness : .4, uTalk: s.talk, uTime: time, uTarget: TARGET }, PACKED, 12);
      gl.enable(gl.BLEND);
      if (s.coil > .01) {
        magneticField(s.coil, time);
        const away = (1 - s.coil) * 1.1;
        mesh(P.solid, M.coil, { uShift: OUT.map((x) => x * away), uAlpha: Math.min(1, s.coil * 1.3) }, FLOATS, 28);
      }
      person(seated ? M.patient : M.human, PATIENT, HERE, seated, s.coil);
      if (seated) person(M.therapist, GUIDE, THERAPIST, seated, 0);
      if (s.dots > .01) dots(cap, CAP.length, { uAlpha: s.dots, uSize: unit * .082, uFlow: 0, uTime: time });
      if (s.talk > .01) {
        panel(P.voice, { uMid: VOICE.mid, uSide: [0, VOICE.reach, 0], uUp: shot.u.map((x) => x * 1.5), uAlpha: s.talk, uTime: time });
      }
      if (s.train > .01) {
        panel(P.screen, { uMid: SCREEN.mid, uSide: SCREEN.side, uUp: SCREEN.up, uAlpha: s.train, uTime: time, uCalm: calmness });
        dots(signal, signalData.length / 4, { uAlpha: s.train, uSize: unit * .042, uFlow: 1, uTime: time });
      }
      gl.disable(gl.BLEND);
    };
  }

  /* ── One stage on the page ── */
  async function start(stage) {
    const canvas = stage.querySelector('canvas'); const isHero = stage.dataset.brain === 'hero';
    const [body, room] = await Promise.all([loadMesh(), isHero ? null : loadRoom()]);
    const draw = createScene(canvas, body, room);
    const goal = () => (isHero ? HERO : STEPS[Number(stage.dataset.step) || 0]);
    const now = Object.assign({}, goal());
    let visible = false, frame = 0, last = 0, clock = 4.4, lost = false;

    function settle(dt) {
      const g = goal(); let moving = false; const f = motion.off ? 1 : 1 - Math.exp(-dt * 3.2);
      KEYS.forEach((k) => { const diff = g[k] - now[k]; if (Math.abs(diff) > .002) { now[k] += diff * f; moving = true; } else now[k] = g[k]; });
      return moving;
    }
    function paint() {
      const sway = Math.sin((clock - 4.4) * (isHero ? .22 : .35)) * (isHero ? 34 : 4 - 2 * now.talk);
      draw(Object.assign({}, now, { az: now.az + sway }), clock);
    }
    function tick(ms) {
      frame = 0; if (!visible || lost) return;
      const gap = ms - last;
      if (last && gap < (phone ? 30 : 14)) { frame = requestAnimationFrame(tick); return; }
      const dt = last ? Math.min(gap / 1000, .1) : 0; last = ms;
      if (!motion.off) clock += dt;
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
