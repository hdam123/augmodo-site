// Procedural "digital twin" point cloud: aisles of racking and product facings, built from
// ~100k GL points. A violet scan plane sweeps the space; everything behind it counts as
// digitized (brighter, and empty facings light up as signal-orange gaps).
// mode 'aisle'  : first-person walk down an aisle (scroll moves the camera forward)
// mode 'orbit'  : slow overhead orbit of the whole floor (CTA / story bands)
// mode 'shelf'  : close, front-on view of a single bay (privacy shelf layer)

const VERT = `
attribute vec3 aPos;
attribute vec3 aCol;
attribute vec2 aMeta; // x: kind (0 normal, 1 gap, 2 structure, 3 floor), y: random
uniform mat4 uPV;
uniform float uTime, uScan, uReveal, uSize, uScanDir, uClipY;
varying vec4 vCol;
void main() {
  vec3 p = aPos;
  float r = aMeta.y;
  float k = aMeta.x;
  // Intro: points rise from the floor with a per-point delay.
  float rv = smoothstep(r * .55, r * .55 + .45, uReveal);
  p.y *= rv;
  p.x += (1. - rv) * (r - .5) * 2.;
  // Gentle shimmer.
  p.y += sin(uTime * 1.3 + r * 40.) * .004;
  vec4 clip = uPV * vec4(p, 1.);
  gl_Position = clip;
  float depth = clip.w;
  float d = (p.z - uScan) * uScanDir;
  float scanned = smoothstep(-.6, 0., d);           // between camera and plane = digitized
  float glow = exp(-d * d * 3.2);                   // on the plane
  vec3 base = aCol;
  vec3 c = mix(base * .55, base, scanned);
  c = mix(c, vec3(.78, .78, 1.), glow * .9);
  float a = mix(.6, 1., scanned) + glow * .6;
  if (k > .5 && k < 1.5) { // gap markers: only visible once scanned, pulsing
    float pulse = .6 + .4 * sin(uTime * 4. + r * 6.);
    c = mix(vec3(.3, .3, .6), vec3(1., .42, .24) * (1.1 + pulse * .4), scanned);
    a = mix(.05, 1., scanned);
  }
  if (k > 2.5) { a *= .55; }
  if (aPos.y > uClipY) a = 0.; // optional height cut (drops the ceiling runs)
  float fog = smoothstep(46., 6., depth);
  vCol = vec4(c, a * fog * rv);
  float s = uSize * (k > 2.5 ? .7 : 1.) * (1. + glow * 1.4) * (k > .5 && k < 1.5 ? 1.5 : 1.);
  float px = s / depth;
  vCol *= clamp(px, .35, 1.);
  gl_PointSize = clamp(px, 1.2, 10.);
}`;

const FRAG = `
precision mediump float;
varying vec4 vCol;
void main() {
  vec2 q = gl_PointCoord - .5;
  float d = dot(q, q);
  if (d > .25) discard;
  float e = smoothstep(.25, .05, d);
  gl_FragColor = vec4(vCol.rgb * vCol.a * e, vCol.a * e);
}`;

// Small deterministic RNG so every page shows the same store.
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const PALETTE = [
  [0.76, 0.77, 1.0], [0.62, 0.6, 1.0], [0.9, 0.9, 1.0], [0.48, 0.44, 0.98],
  [0.83, 0.75, 1.0], [0.7, 0.82, 1.0], [1.0, 1.0, 1.0],
];

function buildScene(opts = {}) {
  const rand = rng(opts.seed || 7);
  const P = [], C = [], M = [];
  const push = (x, y, z, c, kind = 0) => { P.push(x, y, z); C.push(c[0], c[1], c[2]); M.push(kind, rand()); };
  const rows = opts.rows || [-7.2, -2.4, 2.4, 7.2];  // centre x of each double-sided gondola
  const len = opts.len || 64;
  const depth = 0.55;                                 // half depth of a gondola
  const levels = [0.12, 0.56, 1.0, 1.44, 1.88];
  const H = 2.3;
  const struct = [0.34, 0.33, 0.62];
  const density = opts.density || 1;

  for (const rx of rows) {
    for (const side of [-1, 1]) {
      const fx = rx + side * depth;                   // face x
      // Uprights every 1.25m
      for (let z = 0; z > -len; z -= 1.25) {
        for (let y = 0; y < H; y += 0.05) push(fx, y, z, struct, 2);
      }
      // Shelf lips
      for (const ly of levels) {
        for (let z = 0; z > -len; z -= 0.07) push(fx + side * 0.02, ly, z, struct, 2);
      }
      // Products
      for (let li = 0; li < levels.length; li++) {
        const y0 = levels[li] + 0.02;
        const maxH = (li < levels.length - 1 ? levels[li + 1] - levels[li] : 0.38) - 0.06;
        let z = -0.05;
        while (z > -len + 0.1) {
          const w = 0.1 + rand() * 0.22;
          const h = maxH * (0.55 + rand() * 0.42);
          const col = PALETTE[(rand() * PALETTE.length) | 0];
          const isGap = rand() < 0.045;
          if (isGap) {
            // outline of the empty facing
            const gw = w * 2.2;
            for (let t = 0; t <= 1; t += 0.06) {
              push(fx, y0, z - t * gw, [1, .4, .2], 1);
              push(fx, y0 + maxH * 0.9, z - t * gw, [1, .4, .2], 1);
            }
            for (let t = 0; t <= 1; t += 0.12) {
              push(fx, y0 + t * maxH * 0.9, z, [1, .4, .2], 1);
              push(fx, y0 + t * maxH * 0.9, z - gw, [1, .4, .2], 1);
            }
            z -= gw + 0.02;
            continue;
          }
          const n = Math.max(4, Math.round(w * h * 300 * density));
          for (let i = 0; i < n; i++) {
            const pz = z - rand() * w;
            const py = y0 + rand() * h;
            const px = fx - side * rand() * 0.04;
            const sh = 0.75 + rand() * 0.35;
            push(px, py, pz, [col[0] * sh, col[1] * sh, col[2] * sh], 0);
          }
          // crisp product top edge
          for (let t = 0; t < w; t += 0.02) push(fx, y0 + h, z - t, col, 0);
          z -= w + 0.008;
        }
      }
    }
    // end caps
    for (let x = rx - depth; x <= rx + depth; x += 0.05) {
      for (let y = 0; y < H; y += 0.08) push(x, y, 0.02, struct, 2);
    }
  }
  // Floor grid
  for (let x = -10.75; x <= 11; x += 0.5) for (let z = 4; z > -len; z -= 0.12) push(x, 0, z, [0.35, 0.33, 0.7], 3);
  for (let z = 4; z > -len; z -= 2) for (let x = -11; x <= 11; x += 0.1) push(x, 0, z, [0.35, 0.33, 0.7], 3);
  // Ceiling light runs
  for (const lx of [-4.8, -1.2, 1.2, 4.8]) for (let z = 2; z > -len; z -= 0.08) push(lx, 4.2, z, [0.9, 0.9, 1], 2);

  return { pos: new Float32Array(P), col: new Float32Array(C), meta: new Float32Array(M), count: P.length / 3, len };
}

// ── matrix helpers ──
function persp(fovy, aspect, n, f) {
  const t = 1 / Math.tan(fovy / 2), nf = 1 / (n - f);
  return [t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0];
}
function lookAt(e, c, u) {
  let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2];
  let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx;
  l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
    -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
}
function mul(a, b) {
  const o = new Array(16);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3];
  }
  return o;
}

let sharedScene = null;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mountCloud(canvas, opts = {}) {
  const mode = opts.mode || 'aisle';
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: document.documentElement.classList.contains('capture') });
  if (!gl) { canvas.style.display = 'none'; return { setProgress() {} }; }
  const scene = mode === 'shelf'
    ? buildScene({ rows: [0], len: 14, density: 1.6, seed: 11 })
    : (sharedScene ||= buildScene());

  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const attr = (name, data, size) => {
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const l = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
  };
  attr('aPos', scene.pos, 3); attr('aCol', scene.col, 3); attr('aMeta', scene.meta, 2);
  const U = {}; for (const n of ['uPV', 'uTime', 'uScan', 'uReveal', 'uSize', 'uScanDir', 'uClipY']) U[n] = gl.getUniformLocation(prog, n);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.DEPTH_TEST);

  const st = { progress: 0, mx: 0, my: 0, tx: 0, ty: 0, visible: true, t0: performance.now(), reveal: opts.reveal ?? 0 };
  let W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  if (opts.interactive !== false) {
    window.addEventListener('pointermove', (e) => { st.tx = (e.clientX / innerWidth) * 2 - 1; st.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  }
  new IntersectionObserver(([e]) => {
    st.visible = e.isIntersecting;
    // revealOnView: points rise into place the first time the canvas is seen, not at page load.
    if (st.visible && opts.revealOnView && !st.seen) { st.seen = true; st.revealStart = performance.now(); }
    if (st.visible) loop();
  }, { rootMargin: '100px' }).observe(canvas);

  let raf = 0;
  function frame(now) {
    raf = 0;
    const t = reduced ? 8 : (now - st.t0) / 1000;
    st.mx += (st.tx - st.mx) * 0.04; st.my += (st.ty - st.my) * 0.04;
    const r0 = opts.revealOnView ? (st.revealStart ?? Infinity) : st.t0;
    const rv = reduced ? 1 : Math.max(0, Math.min(1, st.reveal + (now - r0) / 2400));
    let eye, at, scan, fov = opts.fov || 58, dir = 1;
    if (mode === 'aisle') {
      const p = st.progress;
      const range = scene.len - 24;
      const zz = 5 - ((p * 26 + t * 0.12) % range); // walk forward, looping inside the store
      // lift: raise the camera above the racking so every shelf sits below the horizon.
      const lift = opts.lift || 0;
      if (opts.eyeLevel) {
        // eye level: a person's height (1.6 m), looking straight down the aisle, horizon held steady.
        eye = [st.mx * 0.7, 1.6 - st.my * 0.12, zz];
        at = [st.mx * 2.4, 1.5 - st.my * 0.3, zz - 10];
      } else {
        eye = [st.mx * 0.7, 1.55 + lift + p * 1.4 - st.my * 0.25, zz];
        at = [st.mx * 2.4, 1.15 + lift - p * 0.4 - st.my * 0.5, zz - 10];
      }
      scan = zz - 2 - ((t * 5) % 26);
      dir = 1;
    } else if (mode === 'orbit') {
      const a = t * 0.05 + st.mx * 0.25 + (opts.phase || 0);
      const R = 30;
      eye = [Math.sin(a) * R, 13 + st.my * 2, -32 + Math.cos(a) * R];
      at = [0, 0.5, -32];
      scan = -((t * 7) % 70) + 6;
      fov = 50;
    } else { // shelf
      const p = st.progress;
      eye = [-3.2 + st.mx * .2, 1.05, -5 - p * 1.5];
      at = [0.6, 1.0, -5.6 - p * 1.5];
      scan = 2 - p * 18;
      fov = 46;
    }
    const proj = persp(fov * Math.PI / 180, (W || 1) / (H || 1), 0.1, 120);
    // Lens shift: slide the whole view down the canvas (in clip units; 2 = full height) without tilting it.
    if (opts.shift) proj[9] = opts.shift;
    const pv = mul(proj, lookAt(eye, at, [0, 1, 0]));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(U.uPV, false, new Float32Array(pv));
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uScan, scan);
    gl.uniform1f(U.uScanDir, dir);
    gl.uniform1f(U.uReveal, rv);
    gl.uniform1f(U.uClipY, opts.clipY || 99);
    const focal = (H * dpr) / (2 * Math.tan((fov * Math.PI / 180) / 2));
    gl.uniform1f(U.uSize, (opts.size || 9) * 0.0024 * focal);
    gl.drawArrays(gl.POINTS, 0, scene.count);
    if (st.visible && !reduced) loop();
  }
  function loop() { if (!raf) raf = requestAnimationFrame(frame); }
  loop();
  return { setProgress(p) { st.progress = p; if (reduced) loop(); } };
}
