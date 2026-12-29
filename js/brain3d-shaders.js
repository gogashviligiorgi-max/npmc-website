/* ============================================================
   NPMC — how the 3D scenes on the home page are painted (used by js/brain3d.js)
   Soft, pearly look: wide light, pale rose folds, pastel maps. Nothing flashes.
   ============================================================ */
window.NPMC_SHADERS = (function () {
  'use strict';

  const CAMERA = `
    uniform mat3 uView; uniform vec4 uCam; uniform vec3 uAt; // zoom, aspect, distance, depth range · point looked at
    vec4 project(vec3 p) {
      vec3 v = uView * (p - uAt); float w = uCam.z - v.z;
      return vec4(v.x * uCam.x / uCam.y, v.y * uCam.x, ((w - uCam.z * .3333) / uCam.w * 2.0 - 1.0) * w, w);
    }`;
  const LIGHT = 'const vec3 KEY = vec3(-.42, .66, .62);';

  const brain = {
    vs: `attribute vec3 aPos; attribute vec3 aNormal; attribute float aSulc; uniform vec4 uBox;
      varying vec3 vP; varying vec3 vN; varying float vS; ${CAMERA}
      void main() { vP = aPos * uBox.w + uBox.xyz; vN = uView * aNormal; vS = aSulc; gl_Position = project(vP); }`,
    fs: `precision highp float; ${LIGHT}
      varying vec3 vP; varying vec3 vN; varying float vS;
      uniform float uMap, uRelief, uPulse, uWave, uCalm, uTalk, uTime; uniform vec3 uTarget;
      float spot(vec3 c, float s) { vec3 d = vP - c; return exp(-dot(d, d) / (2.0 * s * s)); }
      void main() {
        vec3 n = normalize(vN);
        float fold = smoothstep(.32, .74, vS);
        vec3 base = mix(vec3(1.0, .905, .875), vec3(.86, .635, .67), fold * .85);

        // Activity map in pastel colours: warm = more active, blue = less active (illustration)
        float k = 1.0 - uRelief;
        float hot = (spot(vec3(.47, .66, .20), .30) + .75 * spot(vec3(-.45, .70, .12), .25) + .70 * spot(vec3(.0, .36, .52), .24)) * k;
        float cold = (.85 * spot(vec3(.12, -.72, .36), .36) + .5 * spot(vec3(.72, -.30, -.02), .26)) * k;
        vec3 heat = mix(vec3(.60, .87, .79), vec3(1.0, .87, .55), smoothstep(.08, .42, hot));
        heat = mix(heat, vec3(.98, .56, .47), smoothstep(.42, .95, hot));
        heat = mix(heat, vec3(.52, .70, .97), smoothstep(.12, .70, cold));
        base = mix(base, heat * mix(1.0, .80, fold), uMap * .88);

        // Training: from a restless lilac to a calm mint
        vec3 mood = mix(vec3(.80, .72, .98), vec3(.62, .92, .82), uCalm);
        base = mix(base, mood * mix(1.0, .82, fold), uWave * .55);

        float wrap = clamp((dot(n, normalize(KEY)) + .55) / 1.55, 0.0, 1.0);
        vec3 col = base * (wrap * wrap * vec3(.72, .69, .66) + mix(vec3(.28, .22, .30), vec3(.40, .38, .44), .5 + .5 * n.y));
        col += base * vec3(.16, .06, .05) * (1.0 - wrap);                       // light that passes through soft tissue
        col += pow(max(dot(n, normalize(KEY + vec3(0, 0, 1))), 0.0), 14.0) * .10;
        col += pow(1.0 - max(n.z, 0.0), 2.4) * vec3(.62, .48, .56) * .45;       // rosy edge

        // Calm wave from back to front
        float w = pow(.5 + .5 * sin(vP.y * 4.2 + vP.z * 1.4 - uTime * 1.0), 4.0);
        col += w * uWave * mix(vec3(.55, .45, .85), vec3(.45, .85, .68), uCalm) * .26;

        // TMS: a soft shadow under the coil and wide waves that run over the brain from it
        float d = distance(vP, uTarget);
        col *= 1.0 - uPulse * .22 * exp(-d * d * 5.0);
        float ring = pow(.5 + .5 * sin(d * 11.0 - uTime * 2.1), 3.0) * exp(-d * .62) * smoothstep(.15, .45, d);
        col = mix(col, vec3(1.0, .86, .52), uPulse * clamp(ring * 1.15, 0.0, .92));
        col += uPulse * exp(-d * d * 3.2) * vec3(.36, .24, .08);

        // Talk: the side of the brain that hears and understands speech warms up gently
        float speech = spot(vec3(.70, -.12, -.12), .24) * (.6 + .4 * sin(uTime * 1.3));
        col += uTalk * speech * vec3(.30, .20, .46);
        gl_FragColor = vec4(col, 1.0);
      }`,
  };

  /* People: clear like glass, brightest at the edge. The bust melts away at the shoulders;
     the seated body has soft clothes (aSulc: 0 head, .06 hair, .2 hands, .4 shoes, .7 trousers, 1 top). */
  const human = {
    vs: `attribute vec3 aPos; attribute vec3 aNormal; attribute float aSulc; uniform vec4 uBox; uniform vec4 uPlace; // moved by xyz, w = -1 turns around
      varying vec3 vP; varying vec3 vN; varying float vS; ${CAMERA}
      void main() {
        vec3 p = aPos * uBox.w + uBox.xyz; vP = p; vS = aSulc; vec3 turn = vec3(uPlace.w, uPlace.w, 1.0);
        vN = uView * (aNormal * turn); gl_Position = project(p * turn + uPlace.xyz);
      }`,
    fs: `precision highp float; ${LIGHT}
      varying vec3 vP; varying vec3 vN; varying float vS; uniform float uBody, uMilk, uSolid, uOpen; uniform vec3 uTarget, uTint, uTop, uLegs;
      void main() {
        float dressed = smoothstep(.27, .32, vS), body = smoothstep(.10, .15, vS), hair = step(.03, vS) * step(vS, .10);
        vec3 cloth = mix(mix(vec3(.93, .91, .95), uLegs, smoothstep(.53, .57, vS)), uTop, smoothstep(.83, .87, vS));
        float melt = smoothstep(-2.75, -1.55, vP.z) * smoothstep(1.75, 1.05, abs(vP.x));
        float fade = mix(mix(melt, 1.0, uBody), uBody, body);
        float open = 1.0 - uOpen * (1.0 - smoothstep(.62, 1.05, distance(vP, uTarget)));
        if (fade * open < .02) discard;
        vec3 n = normalize(vN);
        float edge = pow(1.0 - abs(n.z), 2.2);
        float lit = clamp((dot(n, normalize(KEY)) + .4) / 1.4, 0.0, 1.0);
        float a = clamp(edge * .92 + mix(.045, .34, uMilk) * (.35 + .9 * lit), 0.0, 1.0);
        vec3 tint = mix(uTint, vec3(.46, .34, .30), hair);
        vec3 col = mix(tint * .82, vec3(1.0, .95, .92), edge * .55 + lit * .25);
        float real = max(body, uSolid);
        a = mix(a, 1.0, real);
        col = mix(col, tint * (.50 + .52 * lit) + edge * .12, real * (1.0 - dressed));
        col = mix(col, cloth * (.42 + .62 * lit) + edge * vec3(.16, .14, .20), dressed);
        a *= fade * open;
        gl_FragColor = vec4(col * a, a);
      }`,
  };

  /* Two armchairs, the stand that holds the coil, the notebook */
  const room = {
    vs: `attribute vec3 aPos; attribute vec3 aNormal; attribute float aSulc; uniform vec4 uBox;
      varying vec3 vN; varying float vS, vZ; ${CAMERA}
      void main() { vec3 p = aPos * uBox.w + uBox.xyz; vZ = p.z; vS = aSulc; vN = uView * aNormal; gl_Position = project(p); }`,
    fs: `precision highp float; ${LIGHT}
      varying vec3 vN; varying float vS, vZ; uniform float uAlpha;
      void main() {
        float kind = floor(vS * 255.0 / 32.0 + .5); vec3 n = normalize(vN);
        vec3 base = kind < .5 ? vec3(.47, .41, .60) : kind < 1.5 ? vec3(.40, .54, .62) : kind < 2.5 ? vec3(.93, .92, .96) : kind < 3.5 ? vec3(.90, .70, .42) : vec3(1.0, .97, .90);
        float lit = clamp((dot(n, normalize(KEY)) + .5) / 1.5, 0.0, 1.0);
        vec3 col = base * (vec3(.36, .34, .42) + .74 * lit * lit);
        col += pow(1.0 - max(n.z, 0.0), 3.0) * vec3(.30, .26, .38) * .45;
        col *= mix(.62, 1.0, smoothstep(-14.0, -8.5, vZ));
        gl_FragColor = vec4(col * uAlpha, uAlpha);
      }`,
  };

  /* The coil: smooth white shell with a thin gold line */
  const solid = {
    vs: `attribute vec3 aPos; attribute vec3 aNormal; attribute float aGold; uniform vec3 uShift;
      varying vec3 vN; varying float vG; ${CAMERA}
      void main() { vN = uView * aNormal; vG = aGold; gl_Position = project(aPos + uShift); }`,
    fs: `precision highp float; ${LIGHT}
      varying vec3 vN; varying float vG; uniform float uAlpha;
      void main() {
        vec3 n = normalize(vN);
        float wrap = clamp((dot(n, normalize(KEY)) + .5) / 1.5, 0.0, 1.0);
        vec3 col = mix(vec3(.97, .95, .955), vec3(.93, .72, .40), vG) * (vec3(.54, .52, .57) + .52 * wrap * wrap);
        col += pow(max(dot(n, normalize(KEY + vec3(0, 0, 1))), 0.0), 30.0) * .28;
        col += pow(1.0 - max(n.z, 0.0), 3.0) * vec3(.30, .26, .34) * .5;
        gl_FragColor = vec4(col * uAlpha, uAlpha);
      }`,
  };

  /* Thin rings of the magnetic field that travel from the coil into the brain */
  const field = {
    vs: `attribute vec3 aPos; attribute vec3 aNormal; uniform vec3 uMid; uniform float uSize; uniform mat3 uPlane;
      varying vec3 vN; ${CAMERA}
      void main() { vN = uView * (uPlane * aNormal); gl_Position = project(uPlane * (aPos * uSize) + uMid); }`,
    fs: `precision mediump float; varying vec3 vN; uniform float uAlpha;
      void main() { float a = uAlpha * (.35 + .65 * abs(normalize(vN).z)); gl_FragColor = vec4(vec3(1.0, .90, .66) * a, a * .35); }`,
  };

  const dot = {
    vs: `attribute vec3 aPos; attribute float aIndex; uniform float uSize, uFlow, uTime; varying float vA; ${CAMERA}
      void main() {
        gl_Position = project(aPos); gl_Position.z -= .02 * gl_Position.w; // whole dots, not cut by the skin
        gl_PointSize = uSize * uCam.z / gl_Position.w;
        vA = mix(1.0, .10 + .90 * pow(.5 + .5 * sin(aIndex * .42 - uTime * 2.2), 5.0), uFlow);
      }`,
    fs: `precision mediump float; varying float vA; uniform float uAlpha;
      void main() {
        float r = length(gl_PointCoord - .5) * 2.0;
        float core = smoothstep(.44, .34, r), rim = smoothstep(.62, .52, r), halo = pow(max(1.0 - r, 0.0), 2.0) * .5;
        vec3 col = mix(vec3(.90, .72, .46), vec3(1.0, .97, .93), core);
        float a = max(rim, halo) * uAlpha * vA;
        gl_FragColor = vec4(col * a, a);
      }`,
  };

  const PANEL_VS = `attribute vec2 aCorner; uniform vec3 uMid, uSide, uUp; varying vec2 vUv; ${CAMERA}
      void main() { vUv = aCorner; gl_Position = project(uMid + uSide * aCorner.x + uUp * aCorner.y); }`;

  /* Voices: soft arcs that go from the one who speaks to the one who listens, in turns */
  const voice = {
    vs: PANEL_VS,
    fs: `precision highp float; varying vec2 vUv; uniform float uAlpha, uTime;
      float say(float way, float y) { // way: 0 at the speaker, 1 at the listener
        float wide = mix(.20, .85, smoothstep(0.0, .7, way));
        float arc = pow(.5 + .5 * sin((way * 9.0 + y * y * 1.1) * 6.4 - uTime * 2.6), 7.0);
        return arc * smoothstep(wide, wide * .45, abs(y)) * smoothstep(.05, .22, way) * smoothstep(.90, .45, way);
      }
      void main() {
        float turn = sin(uTime * .8), way = vUv.x * .5 + .5;
        float a = say(way, vUv.y) * smoothstep(.0, .4, turn), b = say(1.0 - way, vUv.y) * smoothstep(.0, .4, -turn);
        vec3 col = (vec3(.80, .74, 1.0) * a + vec3(1.0, .85, .62) * b) * uAlpha;
        gl_FragColor = vec4(col, (a + b) * uAlpha * .5);
      }`,
  };

  /* Floor: a pool of soft light with a shadow under each armchair */
  const floor = {
    vs: PANEL_VS,
    fs: `precision highp float; varying vec2 vUv; uniform float uAlpha;
      float under(vec2 p, vec2 c, vec2 s) { vec2 d = (p - c) / s; return exp(-dot(d, d)); }
      void main() {
        vec2 p = vUv * vec2(15.0, 23.0) + vec2(0.0, 9.5);
        float pool = smoothstep(1.0, .15, length(vUv));
        float shade = max(under(p, vec2(0.0, 2.0), vec2(4.6, 5.2)), under(p, vec2(0.0, 18.5), vec2(4.6, 5.2)));
        vec3 col = mix(vec3(.40, .36, .60), vec3(.05, .05, .12), shade * .85);
        float a = pool * mix(.34, .60, shade) * uAlpha;
        gl_FragColor = vec4(col * a, a);
      }`,
  };

  /* The training screen: the wave settles, and the morning over the hills gets brighter with it */
  const screen = {
    vs: PANEL_VS,
    fs: `precision highp float; varying vec2 vUv; uniform float uAlpha, uTime, uCalm;
      float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
      void main() {
        vec2 p = vec2(vUv.x * 1.5, vUv.y);
        float body = smoothstep(.012, -.012, box(p, vec2(1.46, .96), .16));
        float glass = smoothstep(.012, -.012, box(p, vec2(1.36, .86), .10));
        float y = p.y * .5 + .5;
        vec3 sky = mix(mix(vec3(.36, .37, .60), vec3(1.0, .80, .66), uCalm), mix(vec3(.17, .19, .38), vec3(.55, .72, .94), uCalm), smoothstep(.25, 1.0, y));
        float sun = distance(p, vec2(.45, mix(-.38, .10, uCalm)));
        sky += vec3(1.0, .80, .50) * (exp(-sun * sun * 5.0) * .50 + smoothstep(.215, .20, sun) * .55) * mix(.25, 1.0, uCalm);
        float h1 = -.18 + .13 * sin(p.x * 2.1 + .6) + .05 * sin(p.x * 4.7), h2 = -.42 + .11 * sin(p.x * 1.7 + 2.4) + .04 * sin(p.x * 5.3);
        sky = mix(sky, mix(vec3(.30, .34, .55), vec3(.55, .76, .74), uCalm), smoothstep(.01, -.01, p.y - h1));
        sky = mix(sky, mix(vec3(.21, .24, .42), vec3(.33, .60, .56), uCalm), smoothstep(.01, -.01, p.y - h2));
        float x = p.x * 7.0 + uTime * 1.6;
        float rough = .10 * sin(x * 2.7) + .07 * sin(x * 4.9 + 1.0) + .05 * sin(x * 8.3), smoothLine = .12 * sin(x);
        float line = abs(p.y - .42 - mix(rough, smoothLine, uCalm));
        float ends = smoothstep(1.36, 1.0, abs(p.x));
        sky = mix(sky, vec3(1.0, .98, .95), (smoothstep(.030, .012, line) * .95 + exp(-line * 18.0) * .22) * ends);
        vec3 col = mix(vec3(.93, .92, .95), sky, glass);
        float a = body * uAlpha;
        gl_FragColor = vec4(col * a, a);
      }`,
  };

  return { brain, human, room, floor, solid, field, dot, voice, screen };
})();
