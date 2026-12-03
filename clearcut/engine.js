/* ClearCut Studio - image engine. No dependencies. */
(function (G) {
  'use strict';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const E = {};

  E.canvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  E.ctx = (c) => c.getContext('2d', { willReadFrequently: true });
  E.getData = (c) => { const x = E.ctx(c); const d = x.getImageData(0, 0, c.width, c.height); return { data: d.data, w: c.width, h: c.height }; };
  E.putData = function (img) {
    const c = E.canvas(img.w, img.h);
    E.ctx(c).putImageData(new ImageData(img.data, img.w, img.h), 0, 0);
    return c;
  };

  /* ---------- box / gaussian blur on float planes ---------- */
  function boxBlurF(src, w, h, r) {
    const out = new Float32Array(w * h), tmp = new Float32Array(w * h), d = 2 * r + 1;
    for (let y = 0; y < h; y++) {
      const o = y * w; let acc = 0;
      for (let k = -r; k <= r; k++) acc += src[o + clamp(k, 0, w - 1)];
      for (let x = 0; x < w; x++) {
        tmp[o + x] = acc / d;
        acc += src[o + clamp(x + r + 1, 0, w - 1)] - src[o + clamp(x - r, 0, w - 1)];
      }
    }
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let k = -r; k <= r; k++) acc += tmp[clamp(k, 0, h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        out[y * w + x] = acc / d;
        acc += tmp[clamp(y + r + 1, 0, h - 1) * w + x] - tmp[clamp(y - r, 0, h - 1) * w + x];
      }
    }
    return out;
  }
  E.boxBlurF = boxBlurF;
  function gaussF(src, w, h, sigma) {
    const r = Math.max(1, Math.round((Math.sqrt(4 * sigma * sigma + 1) - 1) / 2));
    let a = boxBlurF(src, w, h, r);
    a = boxBlurF(a, w, h, r);
    return boxBlurF(a, w, h, r);
  }
  E.gaussF = gaussF;

  /* guided filter (He et al.), single channel guide */
  E.guided = function (I, p, w, h, r, eps) {
    const n = w * h;
    const mI = boxBlurF(I, w, h, r), mp = boxBlurF(p, w, h, r);
    const Ip = new Float32Array(n), II = new Float32Array(n);
    for (let i = 0; i < n; i++) { Ip[i] = I[i] * p[i]; II[i] = I[i] * I[i]; }
    const mIp = boxBlurF(Ip, w, h, r), mII = boxBlurF(II, w, h, r);
    const a = new Float32Array(n), b = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const cov = mIp[i] - mI[i] * mp[i], vr = mII[i] - mI[i] * mI[i];
      a[i] = cov / (vr + eps); b[i] = mp[i] - a[i] * mI[i];
    }
    const ma = boxBlurF(a, w, h, r), mb = boxBlurF(b, w, h, r), q = new Float32Array(n);
    for (let i = 0; i < n; i++) q[i] = clamp(ma[i] * I[i] + mb[i], 0, 1);
    return q;
  };

  /* ---------- Lanczos-3 resampling (separable) ---------- */
  function lanczos(x) {
    if (x === 0) return 1;
    if (x <= -3 || x >= 3) return 0;
    const px = Math.PI * x;
    return (3 * Math.sin(px) * Math.sin(px / 3)) / (px * px);
  }
  function weights(srcN, dstN) {
    const scale = dstN / srcN, fs = scale < 1 ? 1 / scale : 1, support = 3 * fs;
    const kmax = Math.ceil(support * 2) + 2;
    const start = new Int32Array(dstN), cnt = new Int32Array(dstN), wt = new Float32Array(dstN * kmax);
    for (let i = 0; i < dstN; i++) {
      const c = (i + 0.5) / scale;
      let lo = Math.floor(c - support + 0.5), hi = Math.floor(c + support + 0.5);
      lo = Math.max(lo, 0); hi = Math.min(hi, srcN - 1);
      let sum = 0, k = 0;
      for (let j = lo; j <= hi; j++) { const v = lanczos((j + 0.5 - c) / fs); wt[i * kmax + k++] = v; sum += v; }
      if (sum === 0) { wt[i * kmax] = 1; sum = 1; k = 1; lo = clamp(Math.floor(c), 0, srcN - 1); }
      for (let q = 0; q < k; q++) wt[i * kmax + q] /= sum;
      start[i] = lo; cnt[i] = k;
    }
    return { start, cnt, wt, kmax };
  }
  E.resize = async function (img, nw, nh, onProg) {
    nw = Math.max(1, Math.round(nw)); nh = Math.max(1, Math.round(nh));
    if (nw === img.w && nh === img.h) return img;
    const { data: s, w, h } = img;
    const wx = weights(w, nw), wy = weights(h, nh);
    const mid = new Uint8ClampedArray(nw * h * 4);
    for (let y = 0; y < h; y++) {
      const so = y * w * 4, mo = y * nw * 4;
      for (let x = 0; x < nw; x++) {
        const st = wx.start[x], n = wx.cnt[x], wo = x * wx.kmax;
        let r = 0, g = 0, b = 0, a = 0;
        for (let k = 0; k < n; k++) { const wv = wx.wt[wo + k], si = so + (st + k) * 4; r += s[si] * wv; g += s[si + 1] * wv; b += s[si + 2] * wv; a += s[si + 3] * wv; }
        const mi = mo + x * 4; mid[mi] = r; mid[mi + 1] = g; mid[mi + 2] = b; mid[mi + 3] = a;
      }
      if ((y & 63) === 63) { if (onProg) onProg(0.5 * y / h); await tick(); }
    }
    const out = new Uint8ClampedArray(nw * nh * 4), rowStride = nw * 4;
    for (let y = 0; y < nh; y++) {
      const st = wy.start[y], n = wy.cnt[y], wo = y * wy.kmax, oo = y * rowStride;
      for (let x = 0; x < rowStride; x++) {
        let v = 0;
        for (let k = 0; k < n; k++) v += mid[(st + k) * rowStride + x] * wy.wt[wo + k];
        out[oo + x] = v;
      }
      if ((y & 63) === 63) { if (onProg) onProg(0.5 + 0.5 * y / nh); await tick(); }
    }
    return { data: out, w: nw, h: nh };
  };

  /* ---------- tone ---------- */
  E.autoLevels = function (img) {
    const d = img.data, hist = new Uint32Array(256), n = img.w * img.h;
    const step = Math.max(1, Math.floor(n / 400000));
    let cnt = 0;
    for (let i = 0; i < n; i += step) { hist[(d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) | 0]++; cnt++; }
    const find = (frac) => { let a = 0; for (let i = 0; i < 256; i++) { a += hist[i]; if (a >= cnt * frac) return i; } return 255; };
    let lo = find(0.005), hi = find(0.995);
    if (hi - lo < 60) { lo = 0; hi = 255; }
    // mid-tone gamma so the mean lands near 118
    let mean = 0; for (let i = 0; i < 256; i++) mean += hist[i] * i; mean /= cnt;
    const m = clamp((mean - lo) / Math.max(1, hi - lo), 0.05, 0.95);
    const gamma = clamp(Math.log(0.46) / Math.log(m), 0.7, 1.5);
    return { lo, hi, gamma };
  };
  E.tone = function (img, p) {
    const d = img.data, n = img.w * img.h;
    const lv = p.levels, lut = new Uint8ClampedArray(256);
    const bri = (p.brightness || 0) * 1.0, con = 1 + (p.contrast || 0) / 100;
    for (let i = 0; i < 256; i++) {
      let v = i / 255;
      if (lv) { v = clamp((i - lv.lo) / Math.max(1, lv.hi - lv.lo), 0, 1); v = Math.pow(v, lv.gamma); }
      v = v * 255 + bri;
      v = (v - 128) * con + 128;
      lut[i] = v;
    }
    const sat = 1 + (p.saturation || 0) / 100, w = (p.warmth || 0) * 0.35;
    const needSat = sat !== 1, needW = w !== 0;
    for (let i = 0; i < n; i++) {
      const o = i * 4;
      let r = d[o], g = d[o + 1], b = d[o + 2];
      if (needW) { r += w; b -= w; }
      r = lut[clamp(r | 0, 0, 255)]; g = lut[clamp(g | 0, 0, 255)]; b = lut[clamp(b | 0, 0, 255)];
      if (needSat) { const l = r * 0.299 + g * 0.587 + b * 0.114; r = l + (r - l) * sat; g = l + (g - l) * sat; b = l + (b - l) * sat; }
      d[o] = r; d[o + 1] = g; d[o + 2] = b;
    }
    return img;
  };

  /* ---------- edge-preserving denoise (bilateral) ---------- */
  E.denoise = async function (img, strength, onProg) {
    if (!(strength > 0)) return img;
    const { data: s, w, h } = img, out = new Uint8ClampedArray(s.length);
    const sr = 10 + strength * 0.45 * 100 * 0.5; // range sigma
    const lut = new Float32Array(766);
    for (let i = 0; i < 766; i++) lut[i] = Math.exp(-(i * i) / (2 * sr * sr * 3));
    const R = strength > 60 ? 3 : 2, ss = R * 0.75;
    const sp = []; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) sp.push([dx, dy, Math.exp(-(dx * dx + dy * dy) / (2 * ss * ss))]);
    const mix = clamp(strength / 55, 0.15, 1);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4, r0 = s[o], g0 = s[o + 1], b0 = s[o + 2];
        let sr_ = 0, sg = 0, sb = 0, sw = 0;
        for (let k = 0; k < sp.length; k++) {
          const xx = x + sp[k][0], yy = y + sp[k][1];
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const q = (yy * w + xx) * 4;
          const df = Math.abs(s[q] - r0) + Math.abs(s[q + 1] - g0) + Math.abs(s[q + 2] - b0);
          const wv = sp[k][2] * lut[df];
          sr_ += s[q] * wv; sg += s[q + 1] * wv; sb += s[q + 2] * wv; sw += wv;
        }
        out[o] = r0 + (sr_ / sw - r0) * mix; out[o + 1] = g0 + (sg / sw - g0) * mix; out[o + 2] = b0 + (sb / sw - b0) * mix; out[o + 3] = s[o + 3];
      }
      if ((y & 31) === 31) { if (onProg) onProg(y / h); await tick(); }
    }
    return { data: out, w, h };
  };

  /* ---------- edge-aware luma sharpen with overshoot (halo) limit ---------- */
  E.sharpen = async function (img, amount, radius, edge) {
    if (!(amount > 0)) return img;
    const { data: d, w, h } = img, n = w * h;
    const L = new Float32Array(n);
    for (let i = 0; i < n; i++) L[i] = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
    await tick();
    const B = gaussF(L, w, h, Math.max(0.5, radius));
    // local min/max (3x3) for halo limiting
    const mn = new Float32Array(n), mx = new Float32Array(n);
    for (let y = 0; y < h; y++) {
      const y0 = Math.max(0, y - 1), y1 = Math.min(h - 1, y + 1);
      for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - 1), x1 = Math.min(w - 1, x + 1);
        let lo = 1e9, hi = -1e9;
        for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { const v = L[yy * w + xx]; if (v < lo) lo = v; if (v > hi) hi = v; }
        mn[y * w + x] = lo; mx[y * w + x] = hi;
      }
      if ((y & 127) === 127) await tick();
    }
    const t = 2 + edge * 5; // ignore tiny differences (noise)
    for (let i = 0; i < n; i++) {
      const df = L[i] - B[i], ad = Math.abs(df);
      const wgt = ad <= t ? ad / t * 0.3 : Math.min(1, 0.3 + (ad - t) / (t * 3));
      let nl = L[i] + amount * df * wgt;
      const tol = 4;
      if (nl > mx[i] + tol) nl = mx[i] + tol; else if (nl < mn[i] - tol) nl = mn[i] - tol;
      const dl = nl - L[i], o = i * 4;
      d[o] += dl; d[o + 1] += dl; d[o + 2] += dl;
    }
    return img;
  };

  /* ---------- upscale: multi-pass 2x Lanczos + edge-aware sharpening ---------- */
  E.upscale = async function (img, tw, th, onProg) {
    let cur = img, passes = 0;
    const ratio = Math.max(tw / img.w, th / img.h);
    const total = Math.max(1, Math.ceil(Math.log2(ratio) - 1e-6));
    if (ratio <= 1.0001) return E.resize(img, tw, th, onProg);
    while (cur.w < tw - 1 || cur.h < th - 1) {
      const nw = Math.min(cur.w * 2, Math.max(tw, 1)), nh = Math.min(cur.h * 2, Math.max(th, 1));
      const last = (nw >= tw && nh >= th);
      const w2 = last ? tw : nw, h2 = last ? th : nh;
      const base = passes / total;
      cur = await E.resize(cur, w2, h2, (p) => onProg && onProg(base + p / total * 0.8));
      cur = await E.sharpen(cur, 0.55, 1.0, 0.6);
      passes++;
      if (passes > 4) break;
    }
    if (cur.w !== tw || cur.h !== th) cur = await E.resize(cur, tw, th);
    return cur;
  };

  /* full enhancement pipeline: denoise -> tone -> (upscale/resize) -> sharpen */
  E.enhance = async function (img, enh, outW, outH, onProg) {
    // copy so the caller's source is kept
    let cur = { data: new Uint8ClampedArray(img.data), w: img.w, h: img.h };
    const step = (i, n) => (p) => onProg && onProg((i + p) / n);
    if (enh.denoise > 0) cur = await E.denoise(cur, enh.denoise, step(0, 4));
    E.tone(cur, enh);
    outW = outW || cur.w; outH = outH || cur.h;
    if (outW !== cur.w || outH !== cur.h) {
      if (outW > cur.w || outH > cur.h) cur = await E.upscale(cur, outW, outH, step(1, 4));
      else cur = await E.resize(cur, outW, outH, step(1, 4));
    }
    if (enh.sharpen > 0) {
      const f = Math.max(1, Math.sqrt(outW / Math.max(1, img.w)));
      cur = await E.sharpen(cur, enh.sharpen / 100 * 1.6, 0.9 * f, 0.5);
    }
    return cur;
  };

  /* ---------- canvas blur (cross browser, no ctx.filter) ---------- */
  E.blurCanvas = function (src, radius) {
    if (!(radius > 0.5)) return src;
    const w = src.width, h = src.height;
    let c = src, k = 1 / (1 + radius / 2.2);
    k = Math.max(k, 0.015);
    let cw = w, ch = h;
    while (k < 0.6) { // halve repeatedly for smoother result
      cw = Math.max(2, Math.round(cw * 0.5)); ch = Math.max(2, Math.round(ch * 0.5)); k *= 2;
      const n = E.canvas(cw, ch), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, cw, ch); c = n;
    }
    const out = E.canvas(w, h), ox = out.getContext('2d'); ox.imageSmoothingQuality = 'high';
    let up = c;
    while (up.width * 2 < w) { const n = E.canvas(up.width * 2, up.height * 2), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(up, 0, 0, n.width, n.height); up = n; }
    ox.drawImage(up, 0, 0, w, h);
    return out;
  };

  /* ---------- masks ---------- */
  E.maskBBox = function (maskCanvas) {
    const w = 160, h = Math.max(1, Math.round(160 * maskCanvas.height / maskCanvas.width));
    const c = E.canvas(w, h), x = E.ctx(c); x.drawImage(maskCanvas, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 40) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    if (x1 < 0) return null;
    return { x0: x0 / w, y0: y0 / h, x1: (x1 + 1) / w, y1: (y1 + 1) / h };
  };

  // build alpha mask canvas from a float plane (0..1) at plane size
  E.planeToAlphaCanvas = function (plane, w, h) {
    const c = E.canvas(w, h), x = E.ctx(c), im = x.createImageData(w, h), d = im.data;
    for (let i = 0; i < w * h; i++) { const o = i * 4; d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = plane[i] * 255; }
    x.putImageData(im, 0, 0); return c;
  };

  // magic wand flood fill by colour distance from the seed, 4-connected. returns Uint8Array 0/1
  E.flood = function (img, sx, sy, tol) {
    const { data: d, w, h } = img;
    sx = clamp(sx | 0, 0, w - 1); sy = clamp(sy | 0, 0, h - 1);
    const o0 = (sy * w + sx) * 4; const r0 = d[o0], g0 = d[o0 + 1], b0 = d[o0 + 2];
    const lim = tol * tol * 3, seen = new Uint8Array(w * h), stack = [sy * w + sx]; seen[sy * w + sx] = 1;
    while (stack.length) {
      const p = stack.pop(), x = p % w, y = (p / w) | 0;
      const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1];
      for (let k = 0; k < 4; k++) {
        const q = nb[k]; if (q < 0 || seen[q]) continue;
        const o = q * 4, dr = d[o] - r0, dg = d[o + 1] - g0, db = d[o + 2] - b0;
        if (dr * dr + dg * dg + db * db <= lim) { seen[q] = 1; stack.push(q); }
      }
    }
    return seen;
  };

  E.clamp = clamp; E.tick = tick;
  G.CCEngine = E;
})(window);
