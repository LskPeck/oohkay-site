// The O cartoon clips (Kling 4.0 on flat green, made 60 fps by Higgsfield's upscaler). The green is keyed out live so the
// figures stand on whichever theme is on. A keyed still (<name>.webp) shows until the clip plays, and is all that shows
// under Reduce Motion. Clips are silent.
// Keying runs on the GPU (WebGL) at the full display size, so clips stay sharp on big stages at 60 fps. Where WebGL
// isn't available it falls back to the CPU at a capped size (the original OOHSOME movDraw port).
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const AR = { 'pair-idle': 1.095, 'pair-tiptoe': 1.308, 'pair-think': 1.405, 'pair-trophy': .95, 'pair-ruling': 1.065, 'pair-shades': 1.164, 'pair-party': 1.276, 'pair-cheer': 1.09, 'pair-tophat': 1.136, 'pair-golden': 1.333, 'pair-crown': .882, 'pair-detective': 1.243, 'pair-capes': 1.521, 'pair-pirate': 1.387, 'pair-space': 1.139, 'pair-nametags': 1.459, who: 1.776, meet: 1.776, ask: 1, handover: 1, unwrap: 1, 'open-give': 1, banana: 1, floss: 1, sprinkler: 1, pie: 1, chair: 1, stare: 1, slowclap: 1, micdrop: 1, redcard: 1, shuffle: 1, rake: 1, shades: 1, mindblown: 1, magic: 1, tug: 1, bucket: 1, door: 1, lawnmower: 1, backaway: 1, 'dance-robot': 1, 'dance-backslide': 1, 'dance-disco': 1, 'dance-chicken': 1, 'dance-hype': 1, 'dance-heeltaps': 1, 'dance-wave': 1, 'dance-charleston': 1 };

// Samples the corners and top edge of a frame for the stage green.
export function findKey(v) {
  const t = document.createElement('canvas'); t.width = 32; t.height = 18; const tx = t.getContext('2d', { willReadFrequently: true });
  tx.drawImage(v, 0, 0, 32, 18); const d = tx.getImageData(0, 0, 32, 18).data;
  let best = [0, 160, 60], g = 60;
  for (const p of [0, 31, 17 * 32, 18 * 32 - 1, 16]) { const i = p * 4, gg = d[i + 1] - Math.max(d[i], d[i + 2]); if (gg > g) { g = gg; best = [d[i], d[i + 1], d[i + 2]]; } }
  return best;
}

const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
// Same maths as the CPU path: greenness = g - max(r, b); alpha ramps down over `span`; the key colour is unmixed
// from semi-transparent edges so outlines don't carry a green fringe.
const FS = `precision mediump float;varying vec2 uv;uniform sampler2D t;uniform vec3 k;uniform float s;
void main(){vec3 c=texture2D(t,uv).rgb;float gg=c.g-max(c.r,c.b);float a=gg<=10./255.?1.:1.-min(1.,(gg-10./255.)/s);
if(a<=.02){gl_FragColor=vec4(0.);return;}vec3 o=clamp((c-(1.-a)*k)/a,0.,1.);gl_FragColor=vec4(o*a,a);}`;

function glKeyer(c) {
  const gl = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
  const uk = gl.getUniformLocation(pr, 'k'), us = gl.getUniformLocation(pr, 's');
  const px = new Uint8Array(4);
  return (v, key, w, h, check) => {
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    gl.viewport(0, 0, w, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
    const [kr, kg, kb] = key;
    gl.uniform3f(uk, kr / 255, kg / 255, kb / 255);
    gl.uniform1f(us, Math.max(20, kg - Math.max(kr, kb) - 30) / 255);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!check) return true;
    // A real frame has green (now see-through) in a corner or at the top. A frame the phone hands over before the
    // clip is ready is solid black and would show as a black box: wipe it and say so.
    for (const [x, y] of [[0, h - 1], [w - 1, h - 1], [w >> 1, h - 1], [0, 0], [w - 1, 0]]) {
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      if (px[3] < 128) return true;
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    return false;
  };
}

function cpuKeyer(c) {
  const x = c.getContext('2d', { willReadFrequently: true });
  return (v, key, w, h, check) => {
    const cap = Math.sqrt(260000 / (w * h)); if (cap < 1) { w = Math.round(w * cap); h = Math.round(h * cap); }
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    x.drawImage(v, 0, 0, w, h);
    const im = x.getImageData(0, 0, w, h), d = im.data, [kr, kg, kb] = key, span = Math.max(20, kg - Math.max(kr, kb) - 30);
    for (let i = 0; i < d.length; i += 4) {
      const gg = d[i + 1] - Math.max(d[i], d[i + 2]); if (gg <= 10) continue;
      const a = 1 - Math.min(1, (gg - 10) / span);
      if (a <= .02) { d[i + 3] = 0; continue; }
      d[i] = (d[i] - (1 - a) * kr) / a; d[i + 1] = (d[i + 1] - (1 - a) * kg) / a; d[i + 2] = (d[i + 2] - (1 - a) * kb) / a; d[i + 3] = a * 255;
    }
    if (check && ![0, w - 1, w >> 1, (h - 1) * w, h * w - 1].some(p => d[p * 4 + 3] < 128)) { x.clearRect(0, 0, w, h); return false; }   // not a green-screen frame
    x.putImageData(im, 0, 0);
    return true;
  };
}

// One clip at a time may ask the rest to wait (morph.js): while a morph plays, clips made for the page underneath
// show their still and start when it has gone, so the phone decodes one video, not four.
let gate = Promise.resolve();
export function quietUntil(promise) { gate = Promise.race([promise, new Promise(r => setTimeout(r, 3200))]); }

// How much empty floor sits under the O's feet in a clip (a fraction of its height, measured 21 Dec 2026). A room (.scene)
// moves the clip down by this much so the O's stand on its floor. The pair clips are trimmed to the soles (0); most
// square clips (the squabbles, slapstick, dances) leave about a quarter.
const GAP = { unwrap: .1, ask: .11, handover: .11, who: .14, 'morph-jar': .17, 'open-give': .19, meet: .21, 'morph-os': .46 };
export const FOOT = name => name.startsWith('pair-') ? 0 : GAP[name] ?? .23;

export function movFig(name, { mode = 'loop', rest = 3500, cls = '', onEnd = null, onStart = null, now = false } = {}) {   // onStart(video): the clip's first frame is moving (the dance music starts with it)
  const span = document.createElement('span');
  span.className = `mov ${cls}`; span.style.setProperty('--ar', AR[name] || 1); span.style.setProperty('--foot', FOOT(name)); span.setAttribute('aria-hidden', 'true');
  span.innerHTML = `<img src="img/mov/${name}.webp" alt="" decoding="async"><canvas></canvas>`;
  if (RM()) return span;
  const v = document.createElement('video');
  v.muted = v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = `img/mov/${name}.mp4`;
  if (mode === 'loop' && !rest) v.loop = true;   // seamless loops (the pair clips, pair.js)
  const c = span.querySelector('canvas');
  let draw = null, key = null, raf = 0, last = -1, trust = 0;   // trust: real frames in a row since the clip started or jumped
  const frame = () => {
    raf = 0;
    if (!span.isConnected) {   // gone from the page: free the video and the GL context (iOS allows only a few at once)
      v.pause(); v.removeAttribute('src'); v.load();
      c.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext();
      return;
    }
    if (v.readyState >= 2 && v.currentTime !== last) {
      last = v.currentTime;
      try {
        if (!key) key = findKey(v);
        if (!draw) draw = glKeyer(c) || cpuKeyer(c);
        const bw = span.clientWidth || 200;
        const w = Math.min(v.videoWidth, Math.round(bw * Math.min(3, devicePixelRatio || 1))), h = Math.round(w * v.videoHeight / v.videoWidth);
        if (draw(v, key, w, h, trust < 8)) { trust++; span.classList.add('live'); }
        else { trust = 0; key = null; span.classList.remove('live'); }   // not a real frame yet: the still stays
      } catch { return; }   // a frame we may not read: the still stays
    }
    if (!v.paused) raf = requestAnimationFrame(frame);
  };
  let begun = false;
  v.addEventListener('playing', () => { if (!begun) { begun = true; onStart?.(v); } if (!raf) raf = requestAnimationFrame(frame); });
  v.addEventListener('seeked', () => { trust = 0; if (!raf) raf = requestAnimationFrame(frame); });
  v.addEventListener('ended', () => {
    onEnd?.();
    if (mode !== 'loop') return;
    setTimeout(() => { if (span.isConnected) { v.currentTime = 0; v.play().catch(() => {}); } }, rest);
  });
  span.replay = () => { v.currentTime = 0; v.play().catch(() => {}); };
  const start = () => { v.play().catch(() => { document.addEventListener('pointerdown', () => v.play().catch(() => {}), { once: true }); }); };
  // only the looping stage clips wait for a morph; a clip somebody tapped for (a dance, a replay) starts at once
  queueMicrotask(() => (now || mode !== 'loop' ? start() : gate.then(start)));
  return span;
}

