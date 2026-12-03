/* ClearCut Studio - app. Mofed Digital Studio. */
(function () {
  'use strict';
  const E = CCEngine;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = E.clamp;
  const LAYOUT = document.body.dataset.layout === 'mobile' ? 'mobile' : 'desktop';
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ------------------------------------------------------------------ i18n */
  const lang = 'en';
  const t = (k) => (CC_I18N[lang] && CC_I18N[lang][k]) || CC_I18N.en[k] || k;
  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', t(el.dataset.i18nTitle)); });
    document.title = t('appName') + ' - Mofed Digital Studio';
    updateExportInfo(); renderProjectsList();
  }

  /* ------------------------------------------------------------------ state */
  const DEF = () => ({
    v: 1, name: '',
    crop: { x: 0, y: 0, w: 1, h: 1 },
    enh: { brightness: 0, contrast: 0, saturation: 0, warmth: 0, sharpen: 30, denoise: 0, levels: null },
    mask: { thr: 50, feather: 15, shift: 0, strokes: [], raw: null },
    bg: { type: 'none', color: '#ffffff', c1: '#0B1F3A', c2: '#1FA7A0', angle: 160, preset: 'white', scene: 'beach-sea-01', blur: 0, dim: 0, zoom: 1, px: 0.5, py: 0.5, flip: false },
    subj: { scale: 1, dx: 0, dy: 0, shadow: 0 },
    exp: { fmt: 'png', q: 92, scale: 1, w: 0, h: 0 }
  });
  let S = DEF();
  let hist = [], hidx = -1;
  const snap = () => JSON.stringify(S);
  function commit() {
    const s = snap();
    if (hidx >= 0 && hist[hidx] === s) return;
    hist.splice(hidx + 1); hist.push(s); if (hist.length > 60) hist.shift(); hidx = hist.length - 1;
    updateUndo(); scheduleAutosave();
  }
  function updateUndo() { $('#undoBtn').disabled = hidx <= 0; $('#redoBtn').disabled = hidx >= hist.length - 1; }
  async function undo() { if (hidx > 0) { hidx--; await loadState(JSON.parse(hist[hidx])); updateUndo(); scheduleAutosave(); } }
  async function redo() { if (hidx < hist.length - 1) { hidx++; await loadState(JSON.parse(hist[hidx])); updateUndo(); scheduleAutosave(); } }

  /* ------------------------------------------------------------------ runtime */
  let src = null, srcBlob = null, srcName = '', proxy = null, pw = 0, ph = 0;
  let customBgBlob = null, customBgImg = null;
  let autoC = null, maskC = null, maskVer = 0, bboxCache = null;
  let enhC = null, enhTok = 0;
  let cropEditing = false, pendingCrop = null, cropAspect = 0;
  let tool = 'view', compareMode = 'after', splitPos = 0.5;
  let projectId = null, lastSaved = 0;
  const sceneImgs = {};
  let bgCache = { key: '', c: null };
  const wandCache = new WeakMap();

  const MAXPROXY = 2560, MAXSRC = 6000;
  const rawBytes = (() => { let k = null, v = null; return (b64) => { if (!b64) return null; if (k === b64) return v; const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); k = b64; v = u; return u; }; })();
  function bytesToB64(u8) { let s = ''; const CH = 0x8000; for (let i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); return btoa(s); }

  function frameRect() {
    const c = cropEditing ? { x: 0, y: 0, w: 1, h: 1 } : S.crop;
    return { x: Math.round(c.x * pw), y: Math.round(c.y * ph), w: Math.max(1, Math.round(c.w * pw)), h: Math.max(1, Math.round(c.h * ph)) };
  }

  /* ------------------------------------------------------------------ DOM */
  const ICON = { lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3',
    hand: 'M8 13V5.5a1.5 1.5 0 013 0V11m0-5.5a1.5 1.5 0 013 0V11m0-4a1.5 1.5 0 013 0v7a6 6 0 01-6 6h-.5a6 6 0 01-5-2.7L4.6 15a1.5 1.5 0 012.4-1.7L8 14.5',
    restore: 'M20 4l-9.5 9.5M12.5 11.5l2 2M9 14c-2.6 0-4.5 1.6-4.5 4.5 0 1-.8 1.8-1.7 2.2 4 .8 8.2-.3 8.2-4.4',
    erase: 'M16.5 3.5l4 4-10 10H6l-3-3zM8 18h12',
    wand: 'M4 20L15 9M17 3l1 2.5L20.5 6.5 18 7.500 17 10l-1-2.5-2.5-1L16 5.500zM6 4l.6 1.4L8 6l-1.400.6L6 8l-.6-1.400L4 6l1.400-.6z',
    crop: 'M6 2v14h14M2 6h14v14',
    lens: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5',
    undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',
    redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3',
    enhance: 'M4 7h9M17 7h3M4 12h3M11 12h9M4 17h12M20 17h0M15 5v4M9 10v4M18 15v4',
    cutout: 'M12 3a9 9 0 100 18 9 9 0 000-18zM8 12a4 4 0 118 0M9 21c0-3 1-5 3-5s3 2 3 5',
    bg: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9.500a1 1 0 100-.01',
    size: 'M6 2v14h14M2 6h14v14',
    save: 'M5 3h12l3 3v15H5zM8 3v6h8V3M8 21v-7h8v7',
    download: 'M12 3v12m0 0l-4-4m4 4l4-4M4 20h16',
    folder: 'M3 6h6l2 2h10v11H3z',
    split: 'M12 3v18M7 8l-4 4 4 4M17 8l4 4-4 4',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
    plus: 'M12 5v14M5 12h14',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13'
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[n]}"/></svg>`;

  function slider(bind, key, min, max, step, fx) {
    return `<div class="sl"><label><span data-i18n="${key}"></span><output data-out="${bind}"></output></label><input type="range" data-bind="${bind}" data-fx="${fx}" min="${min}" max="${max}" step="${step}"></div>`;
  }
  const SWATCHES = ['#ffffff', '#f5f5f5', '#d9dee6', '#9aa3b2', '#2b2f38', '#000000', '#0B1F3A', '#1FA7A0', '#D4A83F', '#e4572e', '#f4a261', '#ffd166', '#06d6a0', '#118ab2', '#7b5ea7', '#ef476f', '#f7c6d0', '#cdeac0'];
  const GRADS = [['#0B1F3A', '#1FA7A0', 160], ['#ff9a8b', '#ff6a88', 135], ['#f6d365', '#fda085', 135], ['#a1c4fd', '#c2e9fb', 160], ['#84fab0', '#8fd3f4', 135], ['#667eea', '#764ba2', 135], ['#434343', '#000000', 180], ['#fdfbfb', '#ebedee', 180], ['#fbc2eb', '#a6c1ee', 135], ['#ffecd2', '#fcb69f', 150], ['#2c3e50', '#4ca1af', 150], ['#D4A83F', '#0B1F3A', 160]];
  const STUDIO = {
    white: { a: '#ffffff', b: '#d5dae2', cy: 0.35 }, grey: { a: '#e6e9ee', b: '#69707b', cy: 0.4 }, charcoal: { a: '#4b505a', b: '#0b0d11', cy: 0.4 },
    navy: { a: '#2b4682', b: '#050c20', cy: 0.35 }, warm: { a: '#fbf1e1', b: '#c4a784', cy: 0.35 }, teal: { a: '#3ec0b8', b: '#0a3c43', cy: 0.35 },
    sweepw: { sweep: true, wall: ['#f6f8fb', '#dde2e9'], floor: ['#eceff3', '#c3c9d2'] }, sweepd: { sweep: true, wall: ['#313846', '#151a22'], floor: ['#3b4352', '#1a1f28'] }
  };
  const BGL = window.__BGLIST || [];
  const SCENES = BGL.map((x) => x.id);
  const BGNAME = {}; BGL.forEach((x) => { BGNAME[x.id] = x; });
  let bgCat = 'All', bgQ = '';
  const ASPECTS = [['free', 0], ['1:1', 1], ['4:5', 0.8], ['3:4', 0.75], ['3:2', 1.5], ['16:9', 16 / 9], ['9:16', 9 / 16]];
  const SIZES = [['1080 x 1080', 1080, 1080, 1], ['1080 x 1350', 1080, 1350, 0.8], ['1920 x 1080', 1920, 1080, 16 / 9], ['1000 x 1000', 1000, 1000, 1], ['3000 x 2000', 3000, 2000, 1.5]];

  function buildDOM() {
    const app = document.getElementById('app');
    app.innerHTML = `
<header class="top">
  <div class="brand"><span class="mono">M</span><div class="bt"><b data-i18n="appName"></b><small>Mofed Digital Studio</small></div></div>
  <input id="projName" class="pname" data-i18n-ph="projName" maxlength="60">
  <div class="sp"></div>
  <span id="saveInd" class="saveInd"></span>
  <button class="btn ghost ico" id="openBtn" data-i18n-title="open">${ic('plus')}<span class="lbl" data-i18n="open"></span></button>
  <button class="btn ghost ico" id="projBtn" data-i18n-title="projects">${ic('folder')}<span class="lbl" data-i18n="projects"></span></button>
  <button class="btn ghost ico" id="saveBtn" data-i18n-title="save">${ic('save')}<span class="lbl" data-i18n="save"></span></button>
  <button class="btn ghost ico" id="undoBtn" data-i18n-title="undo">${ic('undo')}</button>
  <button class="btn ghost ico" id="redoBtn" data-i18n-title="redo">${ic('redo')}</button>
  <a class="btn ghost" id="convTop" href="convert.html"><span data-i18n="tbConvert"></span></a>
  <button class="btn gold" id="exportTop"><span data-i18n="export"></span></button>
</header>
<div class="subbar" id="subbar">
  <button class="btn teal tb" id="sizeBtn"><span data-i18n="tbSize"></span></button>
  <button class="btn teal tb" id="fmtBtn"><span data-i18n="tbFormat"></span><em id="fmtBadge">PNG</em></button>
  <a class="btn ghost tb" href="convert.html"><span data-i18n="tbConvert"></span></a>
  <div class="dims" id="dimInfo"></div>
</div>
<main class="work">
  <nav class="tools" id="tools">
    <button data-tool="view" class="on" data-i18n-title="tVew">${ic('hand')}<span data-i18n="tVew"></span></button>
    <button data-tool="restore" data-i18n-title="tRestore">${ic('restore')}<span data-i18n="tRestore"></span></button>
    <button data-tool="erase" data-i18n-title="tErase">${ic('erase')}<span data-i18n="tErase"></span></button>
    <button data-tool="wand" data-i18n-title="tWand">${ic('wand')}<span data-i18n="tWand"></span></button>
    <button data-tool="crop" data-i18n-title="tCrop">${ic('crop')}<span data-i18n="tCrop"></span></button>
    <button data-tool="inspect" data-i18n-title="tInspect">${ic('lens')}<span data-i18n="tInspect"></span></button>
  </nav>
  <section class="stagewrap">
    <div class="viewport" id="viewport">
      <div class="stage" id="stage">
        <canvas id="afterC"></canvas>
        <canvas id="beforeC"></canvas>
        <div class="divider" id="divider"><i>${ic('split')}</i></div>
        <div class="tag tagB" data-i18n="before"></div><div class="tag tagA" data-i18n="after"></div>
        <div class="cropbox" id="cropbox"><b data-h="nw"></b><b data-h="ne"></b><b data-h="sw"></b><b data-h="se"></b><b data-h="n"></b><b data-h="s"></b><b data-h="e"></b><b data-h="w"></b></div>
        <div class="loupeBox" id="loupeBox"></div>
      </div>
      <div class="brushcur" id="brushcur"></div>
      <div class="empty" id="empty">
        <div class="emptybox">
          <div class="mono big">M</div>
          <h1 data-i18n="appName"></h1>
          <p data-i18n="tagline"></p>
          <div class="startbtns"><button class="btn gold lg" id="emptyOpen"><span data-i18n="openPhoto"></span></button><a class="btn teal lg" href="convert.html"><span data-i18n="openConvert"></span></a></div><p class="hint" data-i18n="convertHint"></p><p class="hint pv">Online preview: 24 of the 100 backgrounds, at reduced size. The full download has all 100 at 2400 px.</p>
          <p class="hint" data-i18n="dropHint"></p>
          <div id="recent" class="recent"></div>
        </div>
      </div>
      <div class="vbar">
        <div class="seg" id="cmpSeg"><button data-cmp="before" data-i18n="before"></button><button data-cmp="split" data-i18n="split"></button><button data-cmp="after" class="on" data-i18n="after"></button></div>
        <div class="zoomc"><button id="zOut">-</button><span id="zVal">100%</span><button id="zIn">+</button><button id="zFit" data-i18n="fit"></button></div>
      </div>
      <div class="busy" id="busy"><div class="busybox"><div class="spin"></div><p id="busyMsg"></p><div class="bar"><i id="busyBar"></i></div></div></div>
    </div>
  </section>
  <aside class="panel" id="panel">
    <div class="ptabs" id="ptabs">
      <button data-tab="enhance" class="on">${ic('enhance')}<span data-i18n="tabEnhance"></span></button>
      <button data-tab="cutout">${ic('cutout')}<span data-i18n="tabCutout"></span></button>
      <button data-tab="bg">${ic('bg')}<span data-i18n="tabBg"></span></button>
      <button data-tab="size">${ic('size')}<span data-i18n="tabSize"></span></button>
      <button data-tab="export">${ic('download')}<span data-i18n="tabExport"></span></button>
    </div>
    <div class="pbody">
      <section data-pane="enhance" class="pane on">
        <button class="btn teal wide" id="autoEnh"><span data-i18n="autoEnhance"></span></button>
        ${slider('enh.brightness', 'brightness', -60, 60, 1, 'enh')}
        ${slider('enh.contrast', 'contrast', -60, 60, 1, 'enh')}
        ${slider('enh.saturation', 'saturation', -80, 80, 1, 'enh')}
        ${slider('enh.warmth', 'warmth', -60, 60, 1, 'enh')}
        <h4 data-i18n="detail"></h4>
        ${slider('enh.sharpen', 'sharpen', 0, 100, 1, 'enh')}
        ${slider('enh.denoise', 'denoise', 0, 100, 1, 'enh')}
        <p class="note" data-i18n="denoiseNote"></p>
        <h4 data-i18n="detailCheck"></h4>
        <p class="note" data-i18n="detailCheckNote"></p>
        <button class="btn ghost wide" id="inspectBtn"><span data-i18n="pickArea"></span></button>
        <div class="cmp3" id="cmp3">
          <figure><canvas id="cNear"></canvas><figcaption data-i18n="capNear"></figcaption></figure>
          <figure><canvas id="cBil"></canvas><figcaption data-i18n="capBil"></figcaption></figure>
          <figure><canvas id="cOurs"></canvas><figcaption data-i18n="capOurs"></figcaption></figure>
        </div>
        <button class="btn ghost wide hide" id="cmpDl"><span data-i18n="dlCompare"></span></button>
        <button class="btn ghost wide" id="resetEnh"><span data-i18n="resetEnh"></span></button>
      </section>
      <section data-pane="cutout" class="pane">
        <button class="btn gold wide" id="autoBg"><span data-i18n="removeBg"></span></button>
        <p class="note" data-i18n="removeNote"></p>
        ${slider('mask.thr', 'strength', 15, 85, 1, 'mask')}
        ${slider('mask.feather', 'softness', 0, 60, 1, 'mask')}
        ${slider('mask.shift', 'edgeShift', -50, 50, 1, 'mask')}
        <h4 data-i18n="manual"></h4>
        <div class="row2"><button class="btn ghost" data-tool-btn="restore"><span data-i18n="tRestore"></span></button><button class="btn ghost" data-tool-btn="erase"><span data-i18n="tErase"></span></button><button class="btn ghost" data-tool-btn="wand"><span data-i18n="tWand"></span></button></div>
        <div class="sl"><label><span data-i18n="brushSize"></span><output id="bsOut"></output></label><input type="range" id="brushSize" min="4" max="200" value="40"></div>
        <div class="sl"><label><span data-i18n="brushHard"></span><output id="bhOut"></output></label><input type="range" id="brushHard" min="0" max="100" value="60"></div>
        <div class="sl"><label><span data-i18n="wandTol"></span><output id="wtOut"></output></label><input type="range" id="wandTol" min="5" max="120" value="30"></div>
        <div class="row2"><button class="btn ghost" id="showMask"><span data-i18n="showMask"></span></button><button class="btn ghost" id="clearEdits"><span data-i18n="clearEdits"></span></button><button class="btn ghost" id="invertMask"><span data-i18n="invert"></span></button></div>
      </section>
      <section data-pane="bg" class="pane">
        <div class="chips" id="bgTypes"></div>
        <div id="bgOpts"></div>
        <div id="bgCommon">
          <div class="bgOnly" data-for="scene custom blur">
            ${slider('bg.blur', 'bgBlur', 0, 100, 1, 'bg')}
            ${slider('bg.dim', 'bgDim', -60, 60, 1, 'bg')}
          </div>
          <div class="bgOnly" data-for="scene custom">
            ${slider('bg.zoom', 'bgZoom', 1, 3, 0.01, 'bg')}
            ${slider('bg.px', 'bgPx', 0, 1, 0.01, 'bg')}
            ${slider('bg.py', 'bgPy', 0, 1, 0.01, 'bg')}
            <label class="chk"><input type="checkbox" id="bgFlip"> <span data-i18n="flip"></span></label>
          </div>
        </div>
        <h4 data-i18n="subject"></h4>
        <button class="btn teal wide" id="autoFrame"><span data-i18n="autoFrame"></span></button>
        ${slider('subj.scale', 'subjScale', 0.2, 2, 0.01, 'subj')}
        ${slider('subj.dx', 'subjX', -0.6, 0.6, 0.005, 'subj')}
        ${slider('subj.dy', 'subjY', -0.6, 0.6, 0.005, 'subj')}
        ${slider('subj.shadow', 'shadow', 0, 1, 0.01, 'subj')}
      </section>
      <section data-pane="size" class="pane">
        <h4 data-i18n="cropTitle"></h4>
        <div class="chips" id="aspects"></div>
        <div class="row2"><button class="btn gold" id="cropApply"><span data-i18n="cropApply"></span></button><button class="btn ghost" id="cropReset"><span data-i18n="cropReset"></span></button></div>
        <p class="note" data-i18n="cropNote"></p>
      </section>
      <section data-pane="export" class="pane">
        <h4 data-i18n="format"></h4>
        <div class="chips" id="fmts"><button data-fmt="png" class="on">PNG</button><button data-fmt="jpg">JPG</button><button data-fmt="webp">WebP</button></div>
        <div id="qWrap">${slider('exp.q', 'quality', 60, 100, 1, 'exp')}</div>
        <p class="note" id="fmtNote"></p>
        <h4 data-i18n="size"></h4>
        <div class="chips" id="scales"><button data-sc="1" class="on">1x</button><button data-sc="2">2x</button><button data-sc="3">3x</button><button data-sc="4">4x</button></div>
        <div class="whrow"><label>W<input type="number" id="expW" min="16"></label><span>x</span><label>H<input type="number" id="expH" min="16"></label></div>
        <div class="chips small" id="presetSizes"></div>
        <p class="note" id="expInfo"></p>
        <button class="btn gold wide lg" id="doExport"><span data-i18n="exportBtn"></span></button>
        <h4 data-i18n="project"></h4>
        <div class="row2"><button class="btn ghost" id="saveProj"><span data-i18n="save"></span></button><button class="btn ghost" id="dlProj"><span data-i18n="dlProject"></span></button><button class="btn ghost" id="upProj"><span data-i18n="openProjectFile"></span></button></div>
        <p class="note" data-i18n="projNote"></p>
      </section>
    </div>
  </aside>
</main>
<div class="modal" id="projModal"><div class="mbox"><div class="mhead"><b data-i18n="projects"></b><button class="btn ghost" id="projClose">x</button></div><div id="projList" class="plist"></div></div></div>
<div class="modal" id="sizeModal"><div class="mbox"><div class="mhead"><b data-i18n="sizeTitle"></b><button class="btn ghost" data-close="sizeModal">x</button></div>
  <div class="chips" id="szPresets"></div>
  <div class="whrow big"><label><span data-i18n="sizeWidth"></span><input type="number" id="szW" min="16"></label><button class="lock on" id="szLock" title="Lock">${ic('lock')}</button><label><span data-i18n="sizeHeight"></span><input type="number" id="szH" min="16"></label></div>
  <label class="chk"><input type="checkbox" id="szLockChk" checked> <span data-i18n="sizeLock"></span></label>
  <p class="note" data-i18n="sizeNote"></p>
  <div class="infoCard" id="szInfo"></div>
  <button class="btn gold wide" data-close="sizeModal"><span data-i18n="applyClose"></span></button></div></div>
<div class="modal" id="fmtModal"><div class="mbox"><div class="mhead"><b data-i18n="fmtTitle"></b><button class="btn ghost" data-close="fmtModal">x</button></div>
  <div class="fmtcards" id="fmtCards"></div>
  <div class="sl" id="fqWrap"><label><span data-i18n="fmtQuality"></span><output id="fqOut"></output></label><input type="range" id="fq" min="40" max="100" value="92"></div>
  <p class="note" id="fmtNote2"></p><p class="note" data-i18n="estNote"></p>
  <div class="row2"><button class="btn gold" id="fmtExport"><span data-i18n="exportNow"></span></button><button class="btn ghost" data-close="fmtModal"><span data-i18n="applyClose"></span></button></div></div></div>
<div class="toast" id="toast"></div>
<input type="file" id="fileIn" accept="image/*" hidden>
<input type="file" id="bgIn" accept="image/*" hidden>
<input type="file" id="projIn" accept=".json,.ccproj,application/json" hidden>`;
  }

  /* ------------------------------------------------------------------ helpers */
  let toastT = 0;
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }
  function busy(msg, p) {
    const b = $('#busy'); if (msg === null) { b.classList.remove('on'); return; }
    b.classList.add('on'); $('#busyMsg').textContent = msg; $('#busyBar').style.width = (p == null ? 8 : Math.round(clamp(p, 0, 1) * 100)) + '%';
  }
  const getPath = (o, p) => p.split('.').reduce((a, k) => a[k], o);
  const setPath = (o, p, v) => { const ks = p.split('.'); const l = ks.pop(); ks.reduce((a, k) => a[k], o)[l] = v; };
  function fmtOut(bind, v) { const n = Number(v); if (bind.startsWith('subj.') || bind === 'bg.zoom' || bind === 'bg.px' || bind === 'bg.py') return n.toFixed(2); return String(Math.round(n)); }
  function syncControls() {
    $$('[data-bind]').forEach((el) => { const v = getPath(S, el.dataset.bind); el.value = v; const o = $(`[data-out="${el.dataset.bind}"]`); if (o) o.textContent = fmtOut(el.dataset.bind, v); });
    $$('#fmts button').forEach((b) => b.classList.toggle('on', b.dataset.fmt === S.exp.fmt));
    $('#qWrap').style.display = S.exp.fmt === 'png' ? 'none' : '';
    $$('#scales button').forEach((b) => b.classList.toggle('on', Number(b.dataset.sc) === S.exp.scale));
    $('#bgFlip').checked = !!S.bg.flip;
    $('#projName').value = S.name || '';
    renderBgOpts(); updateExportInfo();
  }

  /* ------------------------------------------------------------------ image loading */
  function loadImg(url) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img')); i.src = url; }); }
  async function blobToImage(blob) { const u = URL.createObjectURL(blob); try { return await loadImg(u); } finally { setTimeout(() => URL.revokeObjectURL(u), 2000); } }
  async function openBlob(blob, name, keepProject) {
    busy(t('loading'));
    try {
      const img = await blobToImage(blob);
      let w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, MAXSRC / Math.max(w, h));
      const c = E.canvas(w * k, h * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
      src = c; srcBlob = blob; srcName = name || 'photo';
      setupProxy();
      if (!keepProject) { S = DEF(); S.name = (name || 'photo').replace(/\.[^.]+$/, ''); projectId = 'p' + Date.now().toString(36); hist = []; hidx = -1; customBgBlob = null; customBgImg = null; }
      await afterLoad();
      if (!keepProject) { commit(); doSave(true); }
    } catch (e) { toast(t('loadFail')); console.error(e); }
    busy(null);
  }
  function setupProxy() {
    const k = Math.min(1, MAXPROXY / Math.max(src.width, src.height));
    pw = Math.round(src.width * k); ph = Math.round(src.height * k);
    if (k === 1) proxy = src;
    else { let c = src; let cw = src.width, ch = src.height; while (cw * 0.5 > pw) { cw = Math.round(cw * 0.5); ch = Math.round(ch * 0.5); const n = E.canvas(cw, ch); const x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, cw, ch); c = n; } proxy = E.canvas(pw, ph); const x = proxy.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, pw, ph); }
    refineCache = null;
  }
  async function afterLoad() {
    $('#empty').classList.add('hide');
    cropEditing = false; pendingCrop = null; setTool('view');
    await loadState(S, true);
    fitView();
  }
  async function loadState(ns, skipSync) {
    S = ns; if (!S.mask) S.mask = DEF().mask;
    syncControls();
    await rebuildAuto();
    rebuildMask();
    await recomputeEnh(true);
    sizeFrame(); renderAll();
    updateExportInfo();
  }

  /* ------------------------------------------------------------------ masks */
  let refineCache = null;
  async function ensureRefineBase() {
    const raw = rawBytes(S.mask.raw); if (!raw) return null;
    const key = S.mask.raw.length + ':' + S.mask.raw.slice(0, 64) + ':' + S.mask.raw.slice(-64) + ':' + pw + 'x' + ph;
    if (refineCache && refineCache.key === key) return refineCache;
    const k = Math.min(1, 1600 / Math.max(pw, ph)), ww = Math.round(pw * k), wh = Math.round(ph * k);
    const rc = E.canvas(320, 320), rx = rc.getContext('2d'), im = rx.createImageData(320, 320);
    for (let i = 0; i < 320 * 320; i++) { const o = i * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = raw[i]; im.data[o + 3] = 255; }
    rx.putImageData(im, 0, 0);
    const pc = E.canvas(ww, wh), px = E.ctx(pc); px.imageSmoothingQuality = 'high'; px.drawImage(rc, 0, 0, ww, wh);
    const pd = px.getImageData(0, 0, ww, wh).data, P = new Float32Array(ww * wh);
    for (let i = 0; i < ww * wh; i++) P[i] = pd[i * 4] / 255;
    const gc = E.canvas(ww, wh), gx = E.ctx(gc); gx.imageSmoothingQuality = 'high'; gx.drawImage(proxy, 0, 0, ww, wh);
    const gd = gx.getImageData(0, 0, ww, wh).data, I = new Float32Array(ww * wh);
    for (let i = 0; i < ww * wh; i++) I[i] = (gd[i * 4] * 0.299 + gd[i * 4 + 1] * 0.587 + gd[i * 4 + 2] * 0.114) / 255;
    await E.tick();
    const Q = E.guided(I, P, ww, wh, Math.max(4, Math.round(Math.max(ww, wh) / 140)), 0.0009);
    refineCache = { key, Q, ww, wh }; return refineCache;
  }
  async function rebuildAuto() {
    if (!S.mask.raw) { autoC = null; return; }
    const rc = await ensureRefineBase(); if (!rc) { autoC = null; return; }
    const { Q, ww, wh } = rc, thr = S.mask.thr / 100 - S.mask.shift / 220, w = 0.07;
    const pl = new Float32Array(ww * wh);
    for (let i = 0; i < pl.length; i++) { let v = (Q[i] - (thr - w)) / (2 * w); v = clamp(v, 0, 1); pl[i] = v * v * (3 - 2 * v); }
    let out = pl; const sg = S.mask.feather / 10 * (ww / 1000);
    if (sg > 0.3) out = E.gaussF(pl, ww, wh, sg);
    const c = E.planeToAlphaCanvas(out, ww, wh);
    autoC = E.canvas(pw, ph); const x = autoC.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, pw, ph);
  }
  function stamp(size, hard) {
    const d = Math.max(2, Math.ceil(size) + 2), c = E.canvas(d, d), x = c.getContext('2d'), r = size / 2, cx = d / 2;
    const g = x.createRadialGradient(cx, cx, Math.max(0, r * hard), cx, cx, r);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, d, d); return c;
  }
  function wandCanvas(st) {
    let c = wandCache.get(st); if (c) return c;
    const d = E.getData(proxy), fl = E.flood(d, st.x * pw, st.y * pw, st.t);
    c = E.canvas(pw, ph); const x = E.ctx(c), im = x.createImageData(pw, ph);
    for (let i = 0; i < fl.length; i++) if (fl[i]) { const o = i * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = 255; }
    x.putImageData(im, 0, 0);
    // slight smoothing of the wand edge
    const sm = E.canvas(pw, ph), sx = sm.getContext('2d'); sx.drawImage(E.blurCanvas(c, 1.5), 0, 0);
    wandCache.set(st, sm); return sm;
  }
  // replay strokes into ctx. coords: X = (nx*pw - ox) * k
  function paintStroke(ctx, st, k, ox, oy) {
    if (st.m === 'we' || st.m === 'wr') {
      ctx.save(); ctx.globalCompositeOperation = st.m === 'we' ? 'destination-out' : 'source-over'; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(wandCanvas(st), -ox * k, -oy * k, pw * k, ph * k); ctx.restore(); return;
    }
    const size = st.s * pw * k, stp = stamp(size, st.h), step = Math.max(1, size * 0.12), pts = st.p;
    ctx.save(); ctx.globalCompositeOperation = st.m === 'e' ? 'destination-out' : 'source-over';
    const dab = (x, y) => ctx.drawImage(stp, (x * pw - ox) * k - stp.width / 2, (y * pw - oy) * k - stp.height / 2);
    dab(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const ax = pts[i - 1][0] * pw * k, ay = pts[i - 1][1] * pw * k, bx = pts[i][0] * pw * k, by = pts[i][1] * pw * k;
      const dist = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(dist / step));
      for (let j = 1; j <= n; j++) dab((ax + (bx - ax) * j / n) / (pw * k) + ox / pw, (ay + (by - ay) * j / n) / (pw * k) + oy / pw);
    }
    ctx.restore();
  }
  function buildMaskCanvas(W, H, fr) {
    // mask for the frame at W x H (used for export); preview uses maskC slice
    const c = E.canvas(W, H), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    const k = W / fr.w;
    if (autoC) x.drawImage(autoC, fr.x, fr.y, fr.w, fr.h, 0, 0, W, H); else { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); }
    S.mask.strokes.forEach((st) => paintStroke(x, st, k, fr.x, fr.y));
    return c;
  }
  function rebuildMask() {
    maskC = E.canvas(pw, ph); const x = maskC.getContext('2d');
    if (autoC) x.drawImage(autoC, 0, 0); else { x.fillStyle = '#fff'; x.fillRect(0, 0, pw, ph); }
    S.mask.strokes.forEach((st) => paintStroke(x, st, 1, 0, 0));
    maskVer++; bboxCache = null;
  }

  /* ------------------------------------------------------------------ enhancement (preview) */
  let enhTimer = 0;
  async function recomputeEnh(now) {
    clearTimeout(enhTimer);
    const run = async () => {
      const tok = ++enhTok, fr = frameRect();
      const d = E.ctx(proxy).getImageData(fr.x, fr.y, fr.w, fr.h);
      const need = S.enh.denoise > 0;
      if (need) $('#stage').classList.add('working');
      const out = await E.enhance({ data: d.data, w: fr.w, h: fr.h }, S.enh);
      if (tok !== enhTok) return;
      enhC = E.putData(out); $('#stage').classList.remove('working');
      renderAll();
    };
    if (now) await run(); else enhTimer = setTimeout(run, 70);
  }

  /* ------------------------------------------------------------------ compose */
  function getScene(name) {
    if (!BGNAME[name]) name = SCENES[0];
    if (sceneImgs[name]) return sceneImgs[name].ready ? sceneImgs[name].img : null;
    const e = sceneImgs[name] = { ready: false, img: null };
    const go = () => { const u = window.__BG && window.__BG[name]; if (!u) return; loadImg(u).then((i) => { e.img = i; e.ready = true; bgCache.key = ''; renderAll(); }); };
    if (window.__BG && window.__BG[name]) go(); else loadScript(window.CC_BGFILE(name)).then(go).catch(() => {});
    return null;
  }
  const loaded = {};
  function loadScript(url) {
    if (loaded[url]) return loaded[url];
    return (loaded[url] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = url; s.onload = res; s.onerror = () => rej(new Error('load ' + url)); document.head.appendChild(s); }));
  }
  function drawCover(ctx, img, W, H, zoom, px, py, flip) {
    const ir = img.width / img.height, fr = W / H; let sw, sh;
    if (ir > fr) { sh = img.height / zoom; sw = sh * fr; } else { sw = img.width / zoom; sh = sw / fr; }
    const sx = (img.width - sw) * px, sy = (img.height - sh) * py;
    ctx.save(); if (flip) { ctx.translate(W, 0); ctx.scale(-1, 1); } ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H); ctx.restore();
  }
  function drawBg(W, H, enhFrame) {
    const b = S.bg, c = E.canvas(W, H), x = c.getContext('2d');
    if (b.type === 'solid') { x.fillStyle = b.color; x.fillRect(0, 0, W, H); }
    else if (b.type === 'gradient') {
      const a = b.angle * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), L = Math.abs(W * dx) + Math.abs(H * dy), cx = W / 2, cy = H / 2;
      const g = x.createLinearGradient(cx - dx * L / 2, cy - dy * L / 2, cx + dx * L / 2, cy + dy * L / 2); g.addColorStop(0, b.c1); g.addColorStop(1, b.c2); x.fillStyle = g; x.fillRect(0, 0, W, H);
    } else if (b.type === 'studio') {
      const p = STUDIO[b.preset] || STUDIO.white;
      if (p.sweep) {
        const hz = H * 0.66, g1 = x.createLinearGradient(0, 0, 0, hz); g1.addColorStop(0, p.wall[0]); g1.addColorStop(1, p.wall[1]); x.fillStyle = g1; x.fillRect(0, 0, W, hz);
        const g2 = x.createLinearGradient(0, hz, 0, H); g2.addColorStop(0, p.floor[1]); g2.addColorStop(1, p.floor[0]); x.fillStyle = g2; x.fillRect(0, hz, W, H - hz);
        const sh = x.createLinearGradient(0, hz - H * 0.05, 0, hz + H * 0.05); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.5, 'rgba(0,0,0,0.10)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = sh; x.fillRect(0, hz - H * 0.05, W, H * 0.1);
      } else {
        const R = Math.hypot(W, H) * 0.62, g = x.createRadialGradient(W / 2, H * p.cy, 0, W / 2, H * p.cy, R); g.addColorStop(0, p.a); g.addColorStop(1, p.b); x.fillStyle = g; x.fillRect(0, 0, W, H);
      }
    } else if (b.type === 'scene') {
      const img = getScene(b.scene);
      if (img) { const t0 = E.canvas(W, H); drawCover(t0.getContext('2d'), img, W, H, b.zoom, b.px, b.py, b.flip); x.drawImage(E.blurCanvas(t0, b.blur / 100 * 0.05 * W), 0, 0); }
      else { x.fillStyle = '#20324f'; x.fillRect(0, 0, W, H); }
    } else if (b.type === 'custom') {
      if (customBgImg) { const t0 = E.canvas(W, H); drawCover(t0.getContext('2d'), customBgImg, W, H, b.zoom, b.px, b.py, b.flip); x.drawImage(E.blurCanvas(t0, b.blur / 100 * 0.05 * W), 0, 0); }
      else { x.fillStyle = '#20324f'; x.fillRect(0, 0, W, H); }
    } else if (b.type === 'blur') {
      x.drawImage(E.blurCanvas(enhFrame, Math.max(2, b.blur / 100 * 0.05 * W)), 0, 0);
    }
    if (b.dim && b.type !== 'none') { x.fillStyle = b.dim > 0 ? `rgba(0,0,0,${b.dim / 100})` : `rgba(255,255,255,${-b.dim / 100})`; x.fillRect(0, 0, W, H); }
    return c;
  }
  function bboxFrame(maskFrame) { return E.maskBBox(maskFrame); }
  function compose(ctx, W, H, enhFrame, maskFrame, bbox, bgc) {
    ctx.clearRect(0, 0, W, H);
    if (S.bg.type !== 'none' && bgc) ctx.drawImage(bgc, 0, 0);
    const sc = E.canvas(W, H), sx = sc.getContext('2d'); sx.drawImage(enhFrame, 0, 0, W, H); sx.globalCompositeOperation = 'destination-in'; sx.drawImage(maskFrame, 0, 0, W, H);
    const sj = S.subj; ctx.save();
    if (bbox) {
      const ax = (bbox.x0 + bbox.x1) / 2 * W, ay = bbox.y1 * H, bw = (bbox.x1 - bbox.x0) * W * sj.scale;
      const tx = ax + sj.dx * W, ty = ay + sj.dy * H;
      if (sj.shadow > 0) {
        const rx = Math.max(10, bw * 0.55), ry = Math.max(6, rx * 0.16);
        ctx.save(); ctx.translate(tx, ty - ry * 0.25); ctx.scale(1, ry / rx);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,0,0,${0.62 * sj.shadow})`); g.addColorStop(0.55, `rgba(0,0,0,${0.28 * sj.shadow})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      ctx.translate(tx, ty); ctx.scale(sj.scale, sj.scale); ctx.translate(-ax, -ay);
    }
    ctx.drawImage(sc, 0, 0); ctx.restore();
  }

  /* ------------------------------------------------------------------ rendering */
  const afterC = () => $('#afterC'), beforeC = () => $('#beforeC');
  let showMaskView = false, rafPending = false;
  function sizeFrame() {
    const fr = frameRect();
    [afterC(), beforeC()].forEach((c) => { if (c.width !== fr.w || c.height !== fr.h) { c.width = fr.w; c.height = fr.h; } });
    const st = $('#stage'); st.style.width = fr.w + 'px'; st.style.height = fr.h + 'px';
    const bx = beforeC().getContext('2d'); bx.clearRect(0, 0, fr.w, fr.h); bx.drawImage(proxy, fr.x, fr.y, fr.w, fr.h, 0, 0, fr.w, fr.h);
  }
  function renderAll() { if (rafPending) return; rafPending = true; requestAnimationFrame(() => { rafPending = false; renderNow(); }); }
  function renderNow() {
    if (!proxy || !enhC) return;
    const fr = frameRect(), c = afterC();
    if (c.width !== fr.w || c.height !== fr.h) sizeFrame();
    const x = c.getContext('2d');
    if (enhC.width !== fr.w || enhC.height !== fr.h) return;
    const mf = E.canvas(fr.w, fr.h), mx = mf.getContext('2d'); mx.drawImage(maskC, fr.x, fr.y, fr.w, fr.h, 0, 0, fr.w, fr.h);
    if (showMaskView) {
      x.clearRect(0, 0, fr.w, fr.h); x.drawImage(enhC, 0, 0);
      const ov = E.canvas(fr.w, fr.h), ox = ov.getContext('2d'); ox.fillStyle = 'rgba(255,40,90,0.55)'; ox.fillRect(0, 0, fr.w, fr.h); ox.globalCompositeOperation = 'destination-out'; ox.drawImage(mf, 0, 0);
      x.drawImage(ov, 0, 0); return;
    }
    if (!bboxCache || bboxCache.ver !== maskVer || bboxCache.fw !== fr.w + ':' + fr.x + ':' + fr.y + ':' + fr.h) bboxCache = { ver: maskVer, fw: fr.w + ':' + fr.x + ':' + fr.y + ':' + fr.h, b: bboxFrame(mf) };
    const key = JSON.stringify(S.bg) + fr.w + 'x' + fr.h + (S.bg.type === 'blur' ? ':' + enhTok : '') + (customBgImg ? 'c' : '') + (S.bg.type === 'scene' && sceneImgs[S.bg.scene] && sceneImgs[S.bg.scene].ready ? 's' : '');
    if (bgCache.key !== key) bgCache = { key, c: S.bg.type === 'none' ? null : drawBg(fr.w, fr.h, enhC) };
    compose(x, fr.w, fr.h, enhC, mf, bboxCache.b, bgCache.c);
    updateStageClass(); scheduleEstimate();
  }
  function updateStageClass() {
    const st = $('#stage'); st.classList.toggle('checker', S.bg.type === 'none');
    st.dataset.cmp = compareMode; applySplit();
  }
  function applySplit() {
    const b = beforeC(), d = $('#divider');
    if (compareMode === 'split') { b.style.display = ''; b.style.clipPath = `inset(0 ${(1 - splitPos) * 100}% 0 0)`; d.style.display = 'block'; d.style.left = splitPos * 100 + '%'; $$('.tag').forEach((x) => x.style.display = 'block'); }
    else if (compareMode === 'before') { b.style.display = ''; b.style.clipPath = 'none'; d.style.display = 'none'; $$('.tag').forEach((x) => x.style.display = 'none'); }
    else { b.style.display = 'none'; d.style.display = 'none'; $$('.tag').forEach((x) => x.style.display = 'none'); }
  }

  /* ------------------------------------------------------------------ view (zoom/pan) */
  let V = { s: 1, tx: 0, ty: 0, fit: 1 };
  function applyView() { const st = $('#stage'); st.style.transform = `translate(${V.tx}px,${V.ty}px) scale(${V.s})`; $('#zVal').textContent = Math.round(V.s / V.fit * 100) + '%'; }
  function fitView() {
    if (!proxy) return; const vp = $('#viewport'), fr = frameRect(), pad = LAYOUT === 'mobile' ? 8 : 28;
    const vw = vp.clientWidth - pad * 2, vh = vp.clientHeight - pad * 2 - (LAYOUT === 'mobile' ? 44 : 40);
    V.fit = Math.min(vw / fr.w, vh / fr.h); V.s = V.fit; V.tx = (vp.clientWidth - fr.w * V.s) / 2; V.ty = pad + (vh - fr.h * V.s) / 2 + 4; applyView();
  }
  function zoomAt(f, cx, cy) {
    const ns = clamp(V.s * f, V.fit * 0.4, V.fit * 24), r = ns / V.s;
    V.tx = cx - (cx - V.tx) * r; V.ty = cy - (cy - V.ty) * r; V.s = ns; applyView();
  }
  function toImg(ev) { const r = $('#stage').getBoundingClientRect(); const fr = frameRect(); return { x: (ev.clientX - r.left) / r.width * fr.w + fr.x, y: (ev.clientY - r.top) / r.height * fr.h + fr.y }; }

  /* ------------------------------------------------------------------ tools & pointers */
  function setTool(tn) {
    if (tool === 'crop' && tn !== 'crop') { cropEditing = false; pendingCrop = null; $('#cropbox').style.display = 'none'; sizeFrame(); recomputeEnh(true).then(() => { fitView(); }); }
    tool = tn;
    $$('#tools button').forEach((b) => b.classList.toggle('on', b.dataset.tool === tn));
    $$('[data-tool-btn]').forEach((b) => b.classList.toggle('on', b.dataset.toolBtn === tn));
    $('#viewport').dataset.tool = tn;
    if (tn === 'crop') startCrop();
    if (tn === 'inspect') { $('#loupeBox').style.display = 'block'; if (!loupeC) { loupeC = { x: 0.5, y: 0.5 }; } placeLoupe(); runInspect(); switchTab('enhance'); } else $('#loupeBox').style.display = 'none';
    updateBrushCursor();
  }
  function switchTab(n) { $$('#ptabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === n)); $$('.pane').forEach((p) => p.classList.toggle('on', p.dataset.pane === n)); }
  let painting = null, pointers = new Map(), pinch = null, panning = null, draggingDiv = false;
  function brushPx() { return Number($('#brushSize').value); }
  function updateBrushCursor() {
    const bc = $('#brushcur'), on = tool === 'restore' || tool === 'erase';
    bc.style.display = on ? 'block' : 'none';
    const s = brushPx() * V.s * (frameRect().w / frameRect().w); bc.style.width = bc.style.height = s + 'px';
  }
  function bindPointers() {
    const vp = $('#viewport');
    vp.addEventListener('wheel', (e) => { if (!proxy) return; e.preventDefault(); const r = vp.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top); updateBrushCursor(); }, { passive: false });
    vp.addEventListener('pointerdown', (e) => {
      if (!proxy || e.target.closest('.vbar') || e.target.closest('.busy') || e.target.closest('.empty:not(.hide)')) return;
      vp.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) { if (painting) cancelStroke(); const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: V.s }; panning = null; return; }
      if (e.target.closest('#divider')) { draggingDiv = true; return; }
      if (e.target.closest('.cropbox')) return;
      const panKey = e.button === 1 || e.button === 2 || spaceDown;
      if (tool === 'view' || panKey) { panning = { x: e.clientX, y: e.clientY, tx: V.tx, ty: V.ty }; return; }
      if (tool === 'restore' || tool === 'erase') startStroke(e);
      else if (tool === 'wand') doWand(e);
      else if (tool === 'inspect') { const p = toImg(e); loupeC = { x: p.x / pw, y: p.y / ph }; placeLoupe(); runInspect(); loupeDrag = true; }
    });
    vp.addEventListener('pointermove', (e) => {
      const r = vp.getBoundingClientRect();
      if (tool === 'restore' || tool === 'erase') { const bc = $('#brushcur'); bc.style.left = (e.clientX - r.left) + 'px'; bc.style.top = (e.clientY - r.top) + 'px'; }
      if (!pointers.has(e.pointerId)) return; pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2 && pinch) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); const ns = clamp(pinch.s * d / pinch.d, V.fit * 0.4, V.fit * 24); zoomAt(ns / V.s, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); return; }
      if (draggingDiv) { const sr = $('#stage').getBoundingClientRect(); splitPos = clamp((e.clientX - sr.left) / sr.width, 0.02, 0.98); applySplit(); return; }
      if (panning) { V.tx = panning.tx + e.clientX - panning.x; V.ty = panning.ty + e.clientY - panning.y; applyView(); return; }
      if (painting) { moveStroke(e); return; }
      if (loupeDrag) { const p = toImg(e); loupeC = { x: p.x / pw, y: p.y / ph }; placeLoupe(); }
    });
    const up = (e) => {
      pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null;
      if (painting) endStroke(); panning = null; draggingDiv = false;
      if (loupeDrag) { loupeDrag = false; runInspect(); }
    };
    vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
    vp.addEventListener('contextmenu', (e) => e.preventDefault());
    vp.addEventListener('pointerleave', () => { if (!painting) $('#brushcur').style.display = 'none'; });
    vp.addEventListener('pointerenter', () => { if (tool === 'restore' || tool === 'erase') $('#brushcur').style.display = 'block'; });
    window.addEventListener('keydown', (e) => { if (e.code === 'Space' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { spaceDown = true; e.preventDefault(); } });
    window.addEventListener('keyup', (e) => { if (e.code === 'Space') spaceDown = false; });
  }
  let spaceDown = false, loupeDrag = false;

  function startStroke(e) {
    const p = toImg(e), size = brushPx() / V.s * 1; // brush size in screen px -> image px
    const imgSize = brushPx() / (V.s);
    painting = { m: tool === 'erase' ? 'e' : 'r', s: imgSize / pw, h: Number($('#brushHard').value) / 100, p: [[p.x / pw, p.y / pw]] };
    const x = maskC.getContext('2d'); paintStroke(x, painting, 1, 0, 0); maskVer++; bboxCache = null; renderAll();
  }
  function moveStroke(e) {
    const p = toImg(e), last = painting.p[painting.p.length - 1], np = [p.x / pw, p.y / pw];
    if (Math.hypot((np[0] - last[0]) * pw, (np[1] - last[1]) * pw) < Math.max(1, painting.s * pw * 0.06)) return;
    const seg = { m: painting.m, s: painting.s, h: painting.h, p: [last, np] }; painting.p.push(np);
    paintStroke(maskC.getContext('2d'), seg, 1, 0, 0); maskVer++; bboxCache = null; renderAll();
  }
  function endStroke() { const st = painting; painting = null; if (st.p.length === 1) st.p.push([st.p[0][0] + 0.00001, st.p[0][1]]); S.mask.strokes.push(st); commit(); }
  function cancelStroke() { painting = null; rebuildMask(); renderAll(); }
  function doWand(e) {
    const p = toImg(e); const st = { m: 'we', x: p.x / pw, y: p.y / pw, t: Number($('#wandTol').value) };
    busy(t('working')); setTimeout(() => {
      paintStroke(maskC.getContext('2d'), st, 1, 0, 0); S.mask.strokes.push(st); maskVer++; bboxCache = null; busy(null); renderAll(); commit();
    }, 30);
  }

  /* ------------------------------------------------------------------ crop */
  function startCrop() {
    cropEditing = true; sizeFrame(); recomputeEnh(true).then(() => { fitView(); });
    const c = S.crop; pendingCrop = { x: c.x, y: c.y, w: c.w, h: c.h };
    $('#cropbox').style.display = 'block'; positionCropBox(); switchTab('size');
  }
  function positionCropBox() {
    const b = $('#cropbox'), c = pendingCrop; b.style.left = c.x * 100 + '%'; b.style.top = c.y * 100 + '%'; b.style.width = c.w * 100 + '%'; b.style.height = c.h * 100 + '%';
  }
  function bindCrop() {
    let drag = null;
    $('#cropbox').addEventListener('pointerdown', (e) => {
      e.stopPropagation(); e.preventDefault(); $('#cropbox').setPointerCapture(e.pointerId);
      drag = { h: e.target.dataset.h || 'move', x: e.clientX, y: e.clientY, c: { ...pendingCrop } };
    });
    $('#cropbox').addEventListener('pointermove', (e) => {
      if (!drag) return; const r = $('#stage').getBoundingClientRect();
      const dx = (e.clientX - drag.x) / r.width, dy = (e.clientY - drag.y) / r.height; let { x, y, w, h } = drag.c; const hh = drag.h, min = 0.04;
      if (hh === 'move') { x = clamp(x + dx, 0, 1 - w); y = clamp(y + dy, 0, 1 - h); }
      else {
        let x0 = x, y0 = y, x1 = x + w, y1 = y + h;
        if (hh.includes('w')) x0 = clamp(x + dx, 0, x1 - min); if (hh.includes('e')) x1 = clamp(x + w + dx, x0 + min, 1);
        if (hh.includes('n')) y0 = clamp(y + dy, 0, y1 - min); if (hh.includes('s')) y1 = clamp(y + h + dy, y0 + min, 1);
        w = x1 - x0; h = y1 - y0; x = x0; y = y0;
        if (cropAspect) { // aspect in pixels
          const fr = { w: pw, h: ph }; const asp = cropAspect; let nw = w * fr.w, nh = h * fr.h;
          if (hh === 'n' || hh === 's') nw = nh * asp; else nh = nw / asp;
          let w2 = nw / fr.w, h2 = nh / fr.h;
          if (hh.includes('w')) x = x1 - w2; if (hh.includes('n')) y = y1 - h2;
          if (hh === 'n' || hh === 's') { x = drag.c.x + (drag.c.w - w2) / 2; }
          if (hh === 'e' || hh === 'w') { y = drag.c.y + (drag.c.h - h2) / 2; }
          if (x < 0) { x = 0; } if (y < 0) { y = 0; } if (x + w2 > 1) w2 = 1 - x; if (y + h2 > 1) h2 = 1 - y;
          // re-fit aspect after clamping
          const a2 = (w2 * fr.w) / (h2 * fr.h); if (a2 > asp) w2 = h2 * fr.h * asp / fr.w; else h2 = w2 * fr.w / asp / fr.h;
          w = w2; h = h2;
        }
      }
      pendingCrop = { x, y, w, h }; positionCropBox();
    });
    const end = () => { drag = null; };
    $('#cropbox').addEventListener('pointerup', end); $('#cropbox').addEventListener('pointercancel', end);
    $('#aspects').innerHTML = ASPECTS.map((a, i) => `<button data-asp="${a[1]}" class="${i === 0 ? 'on' : ''}">${a[0] === 'free' ? '<span data-i18n="free"></span>' : a[0]}</button>`).join('') + '<button data-asp="orig"><span data-i18n="origAsp"></span></button>';
    $('#aspects').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; $$('#aspects button').forEach((x) => x.classList.toggle('on', x === b));
      cropAspect = b.dataset.asp === 'orig' ? pw / ph : Number(b.dataset.asp);
      if (tool !== 'crop') setTool('crop');
      if (cropAspect) { const c = pendingCrop; let w = c.w, h = c.w * pw / cropAspect / ph; if (h > 1) { h = 1; w = h * ph * cropAspect / pw; } const cx = c.x + c.w / 2, cy = c.y + c.h / 2; pendingCrop = { x: clamp(cx - w / 2, 0, 1 - w), y: clamp(cy - h / 2, 0, 1 - h), w, h }; positionCropBox(); }
    });
    $('#cropApply').onclick = async () => {
      if (tool !== 'crop') { setTool('crop'); return; }
      S.crop = { ...pendingCrop }; cropEditing = false; $('#cropbox').style.display = 'none'; tool = 'view'; setTool('view');
      S.exp.w = 0; S.exp.h = 0; sizeFrame(); await recomputeEnh(true); fitView(); commit(); updateExportInfo(); toast(t('cropped'));
    };
    $('#cropReset').onclick = () => { pendingCrop = { x: 0, y: 0, w: 1, h: 1 }; if (tool === 'crop') { positionCropBox(); } else { S.crop = { x: 0, y: 0, w: 1, h: 1 }; sizeFrame(); recomputeEnh(true).then(fitView); commit(); } };
  }

  /* ------------------------------------------------------------------ model / auto remove */
  let session = null;
  function b64ToBytes(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  async function ensureModel() {
    if (session) return session;
    busy(t('loadingModel'), 0.1);
    await loadScript('ort.js'); busy(t('loadingModel'), 0.3);
    for (const f of ["ortwasm_p1.js", "ortwasm_p2.js", "ortwasm_p3.js", "ortwasm_p4.js", "ortwasm_p5.js", "ortwasm_p6.js", "ortwasm_p7.js", "ortwasm_p8.js", "ortwasm_p9.js", "ortwasm_p10.js"]) await loadScript(f); busy(t('loadingModel'), 0.55);
    for (const f of ["model_p1.js", "model_p2.js", "model_p3.js", "model_p4.js", "model_p5.js"]) await loadScript(f); busy(t('loadingModel'), 0.75);
    const url = URL.createObjectURL(new Blob([b64ToBytes(window.__ORT_WASM)], { type: 'application/wasm' }));
    ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false;
    ort.env.wasm.wasmPaths = { 'ort-wasm.wasm': url, 'ort-wasm-simd.wasm': url, 'ort-wasm-threaded.wasm': url, 'ort-wasm-simd-threaded.wasm': url };
    session = await ort.InferenceSession.create(b64ToBytes(window.__MODEL), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    return session;
  }
  async function runAuto() {
    if (!proxy) return;
    try {
      const sess = await ensureModel();
      busy(t('analysing'), 0.85); await E.tick();
      const c = E.canvas(320, 320), x = E.ctx(c); x.imageSmoothingQuality = 'high'; x.drawImage(proxy, 0, 0, 320, 320);
      const d = x.getImageData(0, 0, 320, 320).data, inp = new Float32Array(3 * 320 * 320), mean = [0.485, 0.456, 0.406], sd = [0.229, 0.224, 0.225];
      for (let i = 0; i < 320 * 320; i++) for (let ch = 0; ch < 3; ch++) inp[ch * 102400 + i] = (d[i * 4 + ch] / 255 - mean[ch]) / sd[ch];
      const feeds = {}; feeds[sess.inputNames[0]] = new ort.Tensor('float32', inp, [1, 3, 320, 320]);
      const res = await sess.run(feeds); const out = res[sess.outputNames[0]].data;
      let mn = Infinity, mx = -Infinity; for (let i = 0; i < out.length; i++) { if (out[i] < mn) mn = out[i]; if (out[i] > mx) mx = out[i]; }
      const raw = new Uint8Array(102400); for (let i = 0; i < 102400; i++) raw[i] = Math.round((out[i] - mn) / (mx - mn + 1e-8) * 255);
      busy(t('refining'), 0.95);
      S.mask.raw = bytesToB64(raw); S.mask.strokes = []; refineCache = null;
      await rebuildAuto(); rebuildMask(); renderAll(); commit();
      if (S.bg.type === 'none') { /* stay transparent so the cut-out is visible */ }
      toast(t('bgRemoved'));
    } catch (e) { console.error(e); toast(t('modelFail')); }
    busy(null);
  }

  /* ------------------------------------------------------------------ background UI */
  const BGTYPES = [['none', 'bgNone'], ['solid', 'bgSolid'], ['gradient', 'bgGradient'], ['studio', 'bgStudio'], ['scene', 'bgNature'], ['custom', 'bgPhoto'], ['blur', 'bgBlurOrig']];
  function renderBgOpts() {
    $('#bgTypes').innerHTML = BGTYPES.map((b) => `<button data-bgt="${b[0]}" class="${S.bg.type === b[0] ? 'on' : ''}" data-i18n="${b[1]}"></button>`).join('');
    const o = $('#bgOpts'), b = S.bg; let h = '';
    if (b.type === 'solid') h = `<div class="sw">${SWATCHES.map((c) => `<i data-color="${c}" style="background:${c}" class="${b.color.toLowerCase() === c.toLowerCase() ? 'on' : ''}"></i>`).join('')}<input type="color" id="colPick" value="${b.color}"></div>`;
    else if (b.type === 'gradient') h = `<div class="sw g">${GRADS.map((g, i) => `<i data-grad="${i}" style="background:linear-gradient(135deg,${g[0]},${g[1]})"></i>`).join('')}</div><div class="row2 cols"><label>1<input type="color" id="gc1" value="${b.c1}"></label><label>2<input type="color" id="gc2" value="${b.c2}"></label></div><div class="sl"><label><span data-i18n="angle"></span><output data-out="bg.angle"></output></label><input type="range" data-bind="bg.angle" data-fx="bg" min="0" max="360" step="1"></div>`;
    else if (b.type === 'studio') h = `<div class="sw g">${Object.keys(STUDIO).map((k) => { const p = STUDIO[k]; const st = p.sweep ? `linear-gradient(${p.wall[0]} 0 60%,${p.floor[0]} 60%)` : `radial-gradient(circle at 50% 35%,${p.a},${p.b})`; return `<i data-studio="${k}" class="${b.preset === k ? 'on' : ''}" style="background:${st}"></i>`; }).join('')}</div>`;
    else if (b.type === 'scene') { const cats = ['All'].concat([...new Set(BGL.map((x) => x.cat))]); h = `<input id="bgSearch" class="bgsearch" type="search" data-i18n-ph="bgSearch" value="${esc(bgQ)}"><div class="cats" id="bgCats">${cats.map((c) => `<button data-cat="${esc(c)}" class="${bgCat === c ? 'on' : ''}">${esc(c)}</button>`).join('')}</div><p class="note" id="bgCountNote"></p><div class="scenes" id="sceneGrid"></div><p class="note" data-i18n="bgOwnHint"></p><button class="btn ghost wide" id="pickBg2"><span data-i18n="uploadBg"></span></button>`; }
    else if (b.type === 'custom') h = `<button class="btn ghost wide" id="pickBg"><span data-i18n="uploadBg"></span></button>${customBgImg ? '' : `<p class="note" data-i18n="noBgYet"></p>`}`;
    else if (b.type === 'blur') h = `<p class="note" data-i18n="blurNote"></p>`;
    o.innerHTML = h;
    $$('.bgOnly').forEach((el) => { el.style.display = el.dataset.for.split(' ').includes(b.type) ? '' : 'none'; });
    syncBound(o); applyLang2($('#bgTypes')); applyLang2(o); $$('[data-i18n-ph]', o).forEach((el) => { el.placeholder = t(el.dataset.i18nPh); }); if (b.type === 'scene') renderScenes();
  }
  function renderScenes() {
    const g = $('#sceneGrid'); if (!g) return; const q = bgQ.trim().toLowerCase();
    const list = BGL.filter((x) => (bgCat === 'All' || x.cat === bgCat) && (!q || (x.name + ' ' + x.cat).toLowerCase().includes(q)));
    g.innerHTML = list.length ? list.map((x) => `<figure data-scene="${x.id}" class="${S.bg.scene === x.id ? 'on' : ''}"><img loading="lazy" src="${(window.__BGT && window.__BGT[x.id]) || ''}" alt=""><figcaption>${esc(x.name)}</figcaption></figure>`).join('') : `<p class="note">${t('bgNone2')}</p>`;
    const n = $('#bgCountNote'); if (n) n.textContent = t('bgCount').replace('{n}', list.length);
  }
  function applyLang2(root) { $$('[data-i18n]', root).forEach((el) => { el.textContent = t(el.dataset.i18n); }); }
  function syncBound(root) { $$('[data-bind]', root).forEach((el) => { const v = getPath(S, el.dataset.bind); el.value = v; const o = $(`[data-out="${el.dataset.bind}"]`, root); if (o) o.textContent = fmtOut(el.dataset.bind, v); }); }
  function setBg(patch) { if (patch.type === 'scene' || S.bg.type === 'scene') ensureBgThumbs(); Object.assign(S.bg, patch); renderBgOpts(); bgCache.key = ''; renderAll(); commit(); }
  function bindBg() {
    $('#bgTypes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const ty = b.dataset.bgt; if (ty === 'scene') { getScene(S.bg.scene); ensureBgThumbs(); } setBg({ type: ty }); if (ty === 'scene') ensureBgThumbs(); });
    $('#bgOpts').addEventListener('click', (e) => {
      const c = e.target.closest('[data-color]'); if (c) return setBg({ color: c.dataset.color });
      const g = e.target.closest('[data-grad]'); if (g) { const q = GRADS[g.dataset.grad]; return setBg({ c1: q[0], c2: q[1], angle: q[2] }); }
      const s = e.target.closest('[data-studio]'); if (s) return setBg({ preset: s.dataset.studio });
      const sc = e.target.closest('[data-scene]'); if (sc) { getScene(sc.dataset.scene); S.bg.scene = sc.dataset.scene; $$('#sceneGrid figure').forEach((x) => x.classList.toggle('on', x === sc)); S.bg.type = 'scene'; bgCache.key = ''; renderAll(); commit(); return; }
      if (e.target.closest('#pickBg') || e.target.closest('#pickBg2')) $('#bgIn').click();
      const ct = e.target.closest('[data-cat]'); if (ct) { bgCat = ct.dataset.cat; $$('#bgCats button').forEach((x) => x.classList.toggle('on', x === ct)); renderScenes(); }
    });
    $('#bgOpts').addEventListener('input', (e) => { if (e.target.id === 'bgSearch') { bgQ = e.target.value; renderScenes(); } });
    $('#bgOpts').addEventListener('input', (e) => {
      if (e.target.id === 'colPick') { S.bg.color = e.target.value; bgCache.key = ''; renderAll(); }
      if (e.target.id === 'gc1') { S.bg.c1 = e.target.value; bgCache.key = ''; renderAll(); }
      if (e.target.id === 'gc2') { S.bg.c2 = e.target.value; bgCache.key = ''; renderAll(); }
    });
    $('#bgOpts').addEventListener('change', (e) => { if (['colPick', 'gc1', 'gc2'].includes(e.target.id)) { renderBgOpts(); commit(); } });
    $('#bgFlip').addEventListener('change', (e) => { S.bg.flip = e.target.checked; bgCache.key = ''; renderAll(); commit(); });
    $('#bgIn').addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; customBgBlob = f; customBgImg = await blobToImage(f); e.target.value = ''; setBg({ type: 'custom' }); });
    $('#autoFrame').onclick = () => autoFrame();
  }
  function ensureBgThumbs() { if (window.__BGT) { if (S.bg.type === 'scene') renderScenes(); return; } loadScript(window.CC_THUMBFILE).then(() => { if (S.bg.type === 'scene') renderScenes(); }); }
  function autoFrame() {
    const fr = frameRect(); const mf = E.canvas(fr.w, fr.h); mf.getContext('2d').drawImage(maskC, fr.x, fr.y, fr.w, fr.h, 0, 0, fr.w, fr.h);
    const bb = E.maskBBox(mf); if (!bb) { toast(t('noSubject')); return; }
    const bw = bb.x1 - bb.x0, bh = bb.y1 - bb.y0, sc = clamp(Math.min(0.68 / bw, 0.6 / bh), 0.2, 1.5);
    S.subj.scale = Number(sc.toFixed(2)); S.subj.dx = Number((0.5 - (bb.x0 + bb.x1) / 2).toFixed(3)); S.subj.dy = Number((0.88 - bb.y1).toFixed(3));
    if (S.subj.shadow === 0 && S.bg.type !== 'none') S.subj.shadow = 0.35;
    syncControls(); renderAll(); commit();
  }

  /* ------------------------------------------------------------------ inspect (detail check) */
  let loupeC = null, inspTok = 0, inspImgs = null;
  const LOUPE_SRC = 80; // source pixels per side
  function loupeRegion() {
    const k = src.width / pw, cs = src.width / pw; const side = Math.min(LOUPE_SRC, src.width, src.height);
    const cx = loupeC.x * src.width, cy = loupeC.y * src.height;
    return { x: Math.round(clamp(cx - side / 2, 0, src.width - side)), y: Math.round(clamp(cy - side / 2, 0, src.height - side)), side };
  }
  function placeLoupe() {
    if (!proxy || !loupeC) return; const r = loupeRegion(), fr = frameRect(), b = $('#loupeBox');
    const kx = pw / src.width; const px = r.x * kx, py = r.y * kx, ps = r.side * kx;
    b.style.left = ((px - fr.x) / fr.w * 100) + '%'; b.style.top = ((py - fr.y) / fr.h * 100) + '%'; b.style.width = (ps / fr.w * 100) + '%'; b.style.height = (ps / fr.h * 100) + '%';
  }
  async function runInspect() {
    if (!src || !loupeC) return; const tok = ++inspTok, r = loupeRegion(), N = r.side * 4;
    const rc = E.canvas(r.side, r.side); rc.getContext('2d').drawImage(src, r.x, r.y, r.side, r.side, 0, 0, r.side, r.side);
    const draw = (id, fn) => { const c = $(id); c.width = N; c.height = N; const x = c.getContext('2d'); fn(x); };
    draw('#cNear', (x) => { x.imageSmoothingEnabled = false; x.drawImage(rc, 0, 0, N, N); });
    draw('#cBil', (x) => { x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'low'; x.drawImage(rc, 0, 0, N, N); });
    const d = E.getData(rc), enh = { ...S.enh, sharpen: Math.max(S.enh.sharpen, 25) };
    const out = await E.enhance(d, enh, N, N); if (tok !== inspTok) return;
    const oc = E.putData(out); draw('#cOurs', (x) => x.drawImage(oc, 0, 0)); inspImgs = [$('#cNear'), $('#cBil'), oc]; $('#cmpDl').classList.remove('hide');
  }
  function downloadCompare() {
    if (!inspImgs) return; const N = inspImgs[0].width, c = E.canvas(N * 3 + 40, N + 90), x = c.getContext('2d');
    x.fillStyle = '#0B1F3A'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#D4A83F'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center';
    const caps = ['Original pixels (zoomed)', 'Standard stretch', 'ClearCut upscale'];
    inspImgs.forEach((im, i) => { x.drawImage(im, 10 + i * (N + 10), 56); x.fillText(caps[i], 10 + i * (N + 10) + N / 2, 36); });
    x.fillStyle = '#fff'; x.font = '16px sans-serif'; x.fillText('ClearCut Studio | Mofed Digital Studio | 4x detail comparison', c.width / 2, N + 80);
    c.toBlob((b) => saveBlob(b, 'detail-comparison.png'), 'image/png');
  }

  /* ------------------------------------------------------------------ export */
  function cropSrcRect() { const c = S.crop; return { x: Math.round(c.x * src.width), y: Math.round(c.y * src.height), w: Math.max(1, Math.round(c.w * src.width)), h: Math.max(1, Math.round(c.h * src.height)) }; }
  const MAXSIDE = 12000, MAXMP = 100;
  function outDims() {
    if (!src) return { w: 0, h: 0 }; const r = cropSrcRect(); let w, h;
    if (S.exp.w && S.exp.h) { w = S.exp.w; h = S.exp.h; } else { w = Math.round(r.w * S.exp.scale); h = Math.round(r.h * S.exp.scale); }
    const k = Math.min(1, MAXSIDE / Math.max(w, h), Math.sqrt(MAXMP * 1e6 / (w * h))); if (k < 1) { w = Math.round(w * k); h = Math.round(h * k); }
    return { w, h, capped: k < 1 };
  }
  function updateExportInfo() {
    const el = $('#expInfo'); if (!el) return; if (!src) { el.textContent = ''; return; }
    const d = outDims(), r = cropSrcRect(), up = Math.max(d.w / r.w, d.h / r.h);
    $('#expW').value = d.w; $('#expH').value = d.h;
    let s = `${d.w} x ${d.h} px (${(d.w * d.h / 1e6).toFixed(1)} MP)`; if (up > 1.01) s += ' | ' + t('upscaled').replace('{x}', up.toFixed(1)); else if (up < 0.99) s += ' | ' + t('downscaled');
    if (d.capped) s += ' | ' + t('capped'); el.textContent = s;
    $('#fmtNote').textContent = t('fmt_' + S.exp.fmt);
    $('#presetSizes').innerHTML = SIZES.map((z, i) => `<button data-ps="${i}">${z[0]}</button>`).join('');
    refreshSizeUI();
  }
  function saveBlob(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 4000); }
  async function doExport() {
    if (!src) return toast(t('openFirst'));
    const d = outDims(), r = cropSrcRect(), fr = { x: S.crop.x * pw, y: S.crop.y * ph, w: S.crop.w * pw, h: S.crop.h * ph };
    try {
      busy(t('exporting'), 0.02); await E.tick();
      const sd = E.ctx(src).getImageData(r.x, r.y, r.w, r.h);
      const enhImg = await E.enhance({ data: sd.data, w: r.w, h: r.h }, S.enh, d.w, d.h, (p) => busy(t('exporting'), 0.05 + p * 0.8));
      const ec = E.putData(enhImg); busy(t('exporting'), 0.88); await E.tick();
      const mc = buildMaskCanvas(d.w, d.h, fr), bb = E.maskBBox(mc);
      const bgc = S.bg.type === 'none' ? null : drawBg(d.w, d.h, ec);
      const out = E.canvas(d.w, d.h), ox = out.getContext('2d');
      const fmt = S.exp.fmt;
      if (fmt === 'jpg') { ox.fillStyle = '#fff'; ox.fillRect(0, 0, d.w, d.h); }
      compose(ox, d.w, d.h, ec, mc, bb, bgc);
      busy(t('exporting'), 0.95); await E.tick();
      const mime = fmt === 'jpg' ? 'image/jpeg' : fmt === 'webp' ? 'image/webp' : 'image/png';
      const blob = await new Promise((res) => out.toBlob(res, mime, S.exp.q / 100));
      if (!blob) throw new Error('blob');
      const base = (S.name || 'photo').replace(/[^\w\u0600-\u06FF-]+/g, '_');
      saveBlob(blob, `${base}-clearcut.${fmt === 'jpg' ? 'jpg' : fmt}`);
      toast(t('exported') + ' ' + (blob.size / 1048576).toFixed(1) + ' MB');
    } catch (e) { console.error(e); toast(t('exportFail')); }
    busy(null);
  }


  /* ------------------------------------------------------------------ size and format panels */
  const SZ_PRESETS = [['Original', 0, 0], ['1080 x 1080', 1080, 1080], ['1080 x 1350', 1080, 1350], ['1920 x 1080', 1920, 1080], ['2048 x 2048', 2048, 2048], ['Custom', -1, -1]];
  let est = null, estTimer = 0, estTok = 0, szCustom = false;
  const fmtName = { png: 'PNG', jpg: 'JPG', webp: 'WebP' };
  const fmtBytes = (n) => n >= 1048576 ? (n / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  const locked = () => S.exp.lock !== false;
  function scheduleEstimate() { if (!src) return; clearTimeout(estTimer); estTimer = setTimeout(runEstimate, 450); }
  async function runEstimate() {
    const c = afterC(); if (!src || !c || !c.width) return; const tok = ++estTok, d = outDims();
    const k = Math.min(1, 720 / Math.max(c.width, c.height)), w = Math.max(8, Math.round(c.width * k)), h = Math.max(8, Math.round(c.height * k));
    const tc = E.canvas(w, h), x = tc.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(c, 0, 0, w, h);
    const tp = E.canvas(w, h); tp.getContext('2d').drawImage(c, 0, 0, w, h);
    const sz = (cv, m, q) => new Promise((res) => cv.toBlob((b) => res(b ? b.size : 0), m, q));
    const q = S.exp.q / 100;
    const [pn, jp, wp] = await Promise.all([sz(tp, 'image/png'), sz(tc, 'image/jpeg', q), sz(tc, 'image/webp', q)]);
    if (tok !== estTok) return;
    const scale = Math.pow((d.w * d.h) / (w * h), 0.93);
    est = { png: pn * scale * 0.90, jpg: jp * scale * 0.90, webp: wp * scale * 0.80 }; // calibrated against real exports
    refreshSizeUI();
  }
  function refreshSizeUI() {
    const d = outDims();
    const ph_ = src ? `${t('photoDims')}: <b>${src.width} x ${src.height}</b> px` : '';
    const cur = est ? ' | ~' + fmtBytes(est[S.exp.fmt]) + ' ' + fmtName[S.exp.fmt] : '';
    $('#dimInfo').innerHTML = src ? `${ph_} <span class="arrow">&rarr;</span> ${t('outDims')}: <b>${d.w} x ${d.h}</b> px${cur}` : '';
    $('#fmtBadge').textContent = fmtName[S.exp.fmt];
    const si = $('#szInfo'); if (si) si.innerHTML = src ? `${ph_}<br>${t('outDims')}: <b>${d.w} x ${d.h}</b> px (${(d.w * d.h / 1e6).toFixed(1)} MP)<br>${t('estFile')}: <b>${est ? fmtBytes(est[S.exp.fmt]) : '...'}</b> (${fmtName[S.exp.fmt]})` : t('openFirst');
    const fc = $('#fmtCards'); if (fc) fc.innerHTML = ['png', 'jpg', 'webp'].map((f) => `<button data-fmt="${f}" class="fcard ${S.exp.fmt === f ? 'on' : ''}"><b>${fmtName[f]}</b><span>${est ? '~' + fmtBytes(est[f]) : '...'}</span><small>${f === 'png' ? 'Lossless, keeps transparency' : f === 'jpg' ? 'Smallest, no transparency' : 'Small, keeps transparency'}</small></button>`).join('');
    $('#fqWrap').style.display = S.exp.fmt === 'png' ? 'none' : ''; $('#fq').value = S.exp.q; $('#fqOut').textContent = S.exp.q;
    $('#fmtNote2').textContent = t('fmt_' + S.exp.fmt);
    const pr = $('#szPresets'); if (pr) { const cur2 = S.exp.w && S.exp.h ? SZ_PRESETS.findIndex((z) => z[1] === S.exp.w && z[2] === S.exp.h) : (S.exp.scale === 1 && !szCustom ? 0 : -1); pr.innerHTML = SZ_PRESETS.map((z, i) => `<button data-szp="${i}" class="${(szCustom ? i === 5 : (cur2 === i || (cur2 < 0 && i === 5 && src && (S.exp.w || S.exp.scale !== 1)))) ? 'on' : ''}">${z[0]}</button>`).join(''); }
    $('#szW').value = d.w; $('#szH').value = d.h; $('#szLockChk').checked = locked(); $('#szLock').classList.toggle('on', locked());
  }
  function applyOutSize(w, h, cropTo) {
    if (!src) return toast(t('openFirst'));
    S.exp.w = clamp(Math.round(w), 16, 30000); S.exp.h = clamp(Math.round(h), 16, 30000); S.exp.scale = 0;
    if (cropTo) { // crop to the new shape so the photo is never stretched
      const asp = S.exp.w / S.exp.h; let cw = 1, ch = pw / asp / ph; if (ch > 1) { ch = 1; cw = ph * asp / pw; } S.crop = { x: (1 - cw) / 2, y: (1 - ch) / 2, w: cw, h: ch };
      sizeFrame(); recomputeEnh(true).then(fitView);
    }
    syncControls(); commit(); refreshSizeUI(); scheduleEstimate();
  }
  function bindSizeFormat() {
    const open = (id) => { $('#' + id).classList.add('on'); refreshSizeUI(); scheduleEstimate(); };
    $('#sizeBtn').onclick = () => open('sizeModal'); $('#fmtBtn').onclick = () => open('fmtModal');
    $$('[data-close]').forEach((b) => { b.onclick = () => $('#' + b.dataset.close).classList.remove('on'); });
    ['sizeModal', 'fmtModal'].forEach((id) => $('#' + id).addEventListener('click', (e) => { if (e.target.id === id) $('#' + id).classList.remove('on'); }));
    $('#szPresets').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !src) return; const z = SZ_PRESETS[b.dataset.szp];
      if (z[1] === 0) { szCustom = false; S.exp.w = 0; S.exp.h = 0; S.exp.scale = 1; S.crop = { x: 0, y: 0, w: 1, h: 1 }; sizeFrame(); recomputeEnh(true).then(fitView); syncControls(); commit(); refreshSizeUI(); scheduleEstimate(); }
      else if (z[1] < 0) { szCustom = true; refreshSizeUI(); $('#szW').focus(); $('#szW').select(); }
      else { szCustom = false; applyOutSize(z[1], z[2], true); }
    });
    const lockSet = (v) => { S.exp.lock = v; commit(); refreshSizeUI(); };
    $('#szLock').onclick = () => lockSet(!locked()); $('#szLockChk').addEventListener('change', (e) => lockSet(e.target.checked));
    const wh = (which) => {
      if (!src) return; const d = outDims(); let w = Number($('#szW').value) || d.w, h = Number($('#szH').value) || d.h; szCustom = true;
      if (locked()) { const asp = d.w / d.h; if (which === 'w') h = w / asp; else w = h * asp; applyOutSize(w, h, false); }
      else applyOutSize(w, h, true);
    };
    $('#szW').addEventListener('change', () => wh('w')); $('#szH').addEventListener('change', () => wh('h'));
    $('#fmtCards').addEventListener('click', (e) => { const b = e.target.closest('[data-fmt]'); if (!b) return; S.exp.fmt = b.dataset.fmt; syncControls(); commit(); refreshSizeUI(); });
    $('#fq').addEventListener('input', () => { S.exp.q = Number($('#fq').value); $('#fqOut').textContent = S.exp.q; syncControls(); });
    $('#fq').addEventListener('change', () => { commit(); scheduleEstimate(); });
    $('#fmtExport').onclick = () => { $('#fmtModal').classList.remove('on'); doExport(); };
  }

  /* ------------------------------------------------------------------ projects (IndexedDB) */
  let dbP = null;
  function db() {
    if (dbP) return dbP;
    dbP = new Promise((res, rej) => { try { const r = indexedDB.open('clearcut-studio', 1); r.onupgradeneeded = () => r.result.createObjectStore('projects', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
    return dbP;
  }
  const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t_ = d.transaction('projects', mode), st = t_.objectStore('projects'); const rq = fn(st); t_.oncomplete = () => res(rq && rq.result); t_.onerror = () => rej(t_.error); }); };
  let saveTimer = 0;
  function scheduleAutosave() { if (!src) return; clearTimeout(saveTimer); $('#saveInd').textContent = ''; saveTimer = setTimeout(() => doSave(true), 1800); }
  function thumb() { const c = E.canvas(160, 160 * ph / pw), x = c.getContext('2d'); x.drawImage(afterC().width ? afterC() : proxy, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.7); }
  async function doSave(silent) {
    if (!src) return;
    try {
      S.name = $('#projName').value.trim() || S.name || 'Untitled';
      const rec = { id: projectId, name: S.name, updated: Date.now(), state: JSON.parse(JSON.stringify(S)), src: srcBlob, srcName, bg: customBgBlob || null, thumb: thumb() };
      await tx('readwrite', (st) => st.put(rec)); lastSaved = Date.now(); LS.set('cc_last', projectId);
      $('#saveInd').textContent = t('savedAt') + ' ' + new Date(lastSaved).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      if (!silent) toast(t('saved'));
    } catch (e) { console.error(e); toast(t('saveFail')); }
  }
  async function listProjects() { try { const all = await tx('readonly', (st) => st.getAll()); return (all || []).sort((a, b) => b.updated - a.updated); } catch (e) { return []; } }
  async function openProject(id) {
    const rec = await tx('readonly', (st) => st.get(id)); if (!rec) return;
    busy(t('loading'));
    try {
      const img = await blobToImage(rec.src); const k = Math.min(1, MAXSRC / Math.max(img.naturalWidth, img.naturalHeight));
      const c = E.canvas(img.naturalWidth * k, img.naturalHeight * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
      src = c; srcBlob = rec.src; srcName = rec.srcName; setupProxy(); projectId = rec.id; customBgBlob = rec.bg || null; customBgImg = customBgBlob ? await blobToImage(customBgBlob) : null;
      S = Object.assign(DEF(), rec.state); S.enh = Object.assign(DEF().enh, rec.state.enh); S.mask = Object.assign(DEF().mask, rec.state.mask); S.bg = Object.assign(DEF().bg, rec.state.bg); S.subj = Object.assign(DEF().subj, rec.state.subj); S.exp = Object.assign(DEF().exp, rec.state.exp);
      hist = []; hidx = -1; await afterLoad(); commit(); LS.set('cc_last', id); $('#projModal').classList.remove('on'); toast(t('opened'));
    } catch (e) { console.error(e); toast(t('loadFail')); }
    busy(null);
  }
  async function renderProjectsList() {
    const l = await listProjects(), fmt = (ts) => new Date(ts).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    const card = (p) => `<div class="pcard" data-id="${p.id}"><img src="${p.thumb}" alt=""><div><b>${esc(p.name)}</b><small>${fmt(p.updated)}</small></div><button class="btn ghost" data-act="open">${t('open')}</button><button class="btn ghost" data-act="del">${ic('trash')}</button></div>`;
    $('#projList').innerHTML = l.length ? l.map(card).join('') : `<p class="note">${t('noProjects')}</p>`;
    $('#recent').innerHTML = l.length ? `<h4>${t('recent')}</h4><div class="rgrid">${l.slice(0, 4).map((p) => `<button class="rcard" data-id="${p.id}"><img src="${p.thumb}" alt=""><span>${esc(p.name)}</span></button>`).join('')}</div>` : '';
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function blobToDataURL(b) { return new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); }); }
  async function dataURLToBlob(u) { const r = await fetch(u); return r.blob(); }
  async function downloadProject() {
    if (!src) return; await doSave(true);
    const data = { format: 'clearcut-project', version: 1, name: S.name, state: S, src: await blobToDataURL(srcBlob), srcName, bg: customBgBlob ? await blobToDataURL(customBgBlob) : null };
    saveBlob(new Blob([JSON.stringify(data)], { type: 'application/json' }), (S.name || 'project').replace(/[^\w\u0600-\u06FF-]+/g, '_') + '.ccproj.json'); toast(t('saved'));
  }
  async function importProject(file) {
    try {
      const d = JSON.parse(await file.text()); if (d.format !== 'clearcut-project') throw new Error('fmt');
      const rec = { id: 'p' + Date.now().toString(36), name: d.name || 'Imported', updated: Date.now(), state: d.state, src: await dataURLToBlob(d.src), srcName: d.srcName || 'photo', bg: d.bg ? await dataURLToBlob(d.bg) : null, thumb: '' };
      const im = await blobToImage(rec.src), tc = E.canvas(160, 160 * im.naturalHeight / im.naturalWidth); tc.getContext('2d').drawImage(im, 0, 0, tc.width, tc.height); rec.thumb = tc.toDataURL('image/jpeg', 0.7);
      await tx('readwrite', (st) => st.put(rec)); await openProject(rec.id);
    } catch (e) { console.error(e); toast(t('loadFail')); }
  }

  /* ------------------------------------------------------------------ events */
  function bindUI() {
    const pick = () => $('#fileIn').click();
    $('#openBtn').onclick = pick; $('#emptyOpen').onclick = pick;
    $('#fileIn').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) openBlob(f, f.name); });
    ['dragover', 'drop'].forEach((ev) => window.addEventListener(ev, (e) => { e.preventDefault(); if (ev === 'drop') { const f = e.dataTransfer.files[0]; if (f && f.type.startsWith('image/')) openBlob(f, f.name); } }));
    window.addEventListener('paste', (e) => { const it = [...(e.clipboardData ? e.clipboardData.items : [])].find((i) => i.type.startsWith('image/')); if (it) openBlob(it.getAsFile(), 'pasted.png'); });
    $('#undoBtn').onclick = undo; $('#redoBtn').onclick = redo;
    $('#saveBtn').onclick = () => doSave(false); $('#saveProj').onclick = () => doSave(false);
    $('#dlProj').onclick = downloadProject; $('#upProj').onclick = () => $('#projIn').click(); $('#projIn').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) importProject(f); });
    $('#projBtn').onclick = async () => { await renderProjectsList(); $('#projModal').classList.add('on'); };
    $('#projClose').onclick = () => $('#projModal').classList.remove('on');
    $('#projModal').addEventListener('click', (e) => { if (e.target.id === 'projModal') $('#projModal').classList.remove('on'); });
    $('#projList').addEventListener('click', async (e) => { const card = e.target.closest('.pcard'); if (!card) return; const a = e.target.closest('button'); if (!a) return; if (a.dataset.act === 'open') openProject(card.dataset.id); else if (a.dataset.act === 'del') { await tx('readwrite', (st) => st.delete(card.dataset.id)); renderProjectsList(); } });
    $('#recent').addEventListener('click', (e) => { const b = e.target.closest('.rcard'); if (b) openProject(b.dataset.id); });
    $('#projName').addEventListener('input', () => { S.name = $('#projName').value; }); $('#projName').addEventListener('change', () => { commit(); });
    $('#exportTop').onclick = () => switchTab('export');
    $('#tools').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { if (!src) return toast(t('openFirst')); setTool(b.dataset.tool); } });
    $$('[data-tool-btn]').forEach((b) => b.onclick = () => { if (!src) return toast(t('openFirst')); setTool(b.dataset.toolBtn); });
    $('#ptabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { switchTab(b.dataset.tab); if (b.dataset.tab === 'bg') ensureBgThumbs(); } });
    $('#panel').addEventListener('input', (e) => {
      const el = e.target; if (!el.dataset || !el.dataset.bind) return;
      setPath(S, el.dataset.bind, Number(el.value)); const o = $(`[data-out="${el.dataset.bind}"]`); if (o) o.textContent = fmtOut(el.dataset.bind, el.value);
      const fx = el.dataset.fx; if (fx === 'enh') recomputeEnh(false); else if (fx === 'mask') { clearTimeout(maskTimer); maskTimer = setTimeout(async () => { await rebuildAuto(); rebuildMask(); renderAll(); }, 40); } else if (fx === 'bg' || fx === 'subj') { bgCache.key = fx === 'bg' ? '' : bgCache.key; renderAll(); } else if (fx === 'exp') updateExportInfo();
    });
    $('#panel').addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.bind) commit(); });
    $('#autoEnh').onclick = () => { if (!src) return toast(t('openFirst')); const lv = E.autoLevels(E.getData(proxy)); S.enh.levels = lv; S.enh.saturation = Math.max(S.enh.saturation, 8); if (S.enh.sharpen < 30) S.enh.sharpen = 30; syncControls(); recomputeEnh(true); commit(); toast(t('autoDone')); };
    $('#resetEnh').onclick = () => { S.enh = DEF().enh; syncControls(); recomputeEnh(true); commit(); };
    $('#autoBg').onclick = () => { if (!src) return toast(t('openFirst')); runAuto(); };
    $('#brushSize').addEventListener('input', () => { $('#bsOut').textContent = $('#brushSize').value; updateBrushCursor(); });
    $('#brushHard').addEventListener('input', () => { $('#bhOut').textContent = $('#brushHard').value; });
    $('#wandTol').addEventListener('input', () => { $('#wtOut').textContent = $('#wandTol').value; });
    $('#bsOut').textContent = 40; $('#bhOut').textContent = 60; $('#wtOut').textContent = 30;
    $('#showMask').onclick = () => { showMaskView = !showMaskView; $('#showMask').classList.toggle('on', showMaskView); renderAll(); };
    $('#clearEdits').onclick = () => { S.mask.strokes = []; rebuildMask(); renderAll(); commit(); };
    $('#invertMask').onclick = () => { // invert: keep what was removed
      const c = E.canvas(pw, ph), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, pw, ph); x.globalCompositeOperation = 'destination-out'; x.drawImage(maskC, 0, 0);
      autoC = c; S.mask.raw = null; S.mask.strokes = []; rebuildMask(); renderAll(); commit(); toast(t('inverted'));
    };
    $('#cmpSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; compareMode = b.dataset.cmp; $$('#cmpSeg button').forEach((x) => x.classList.toggle('on', x === b)); applySplit(); });
    $('#zIn').onclick = () => { const r = $('#viewport').getBoundingClientRect(); zoomAt(1.25, r.width / 2, r.height / 2); };
    $('#zOut').onclick = () => { const r = $('#viewport').getBoundingClientRect(); zoomAt(0.8, r.width / 2, r.height / 2); };
    $('#zFit').onclick = fitView; window.addEventListener('resize', () => { fitView(); });
    $('#inspectBtn').onclick = () => { if (!src) return toast(t('openFirst')); setTool('inspect'); }; $('#cmpDl').onclick = downloadCompare;
    $('#fmts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.exp.fmt = b.dataset.fmt; syncControls(); commit(); });
    $('#scales').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.exp.scale = Number(b.dataset.sc); S.exp.w = 0; S.exp.h = 0; syncControls(); commit(); });
    const wh = (which) => { if (!src) return; const r = cropSrcRect(), asp = r.w / r.h; let w = Number($('#expW').value), h = Number($('#expH').value); if (which === 'w') h = Math.round(w / asp); else w = Math.round(h * asp); S.exp.w = clamp(w, 16, 30000); S.exp.h = clamp(h, 16, 30000); S.exp.scale = 0; $$('#scales button').forEach((b) => b.classList.remove('on')); updateExportInfo(); };
    $('#expW').addEventListener('change', () => { wh('w'); commit(); }); $('#expH').addEventListener('change', () => { wh('h'); commit(); });
    $('#presetSizes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !src) return; const z = SIZES[b.dataset.ps]; S.exp.w = z[1]; S.exp.h = z[2]; S.exp.scale = 0; // also set crop to the preset aspect
      const asp = z[1] / z[2]; let cw = 1, ch = pw / asp / ph; if (ch > 1) { ch = 1; cw = ph * asp / pw; } S.crop = { x: (1 - cw) / 2, y: (1 - ch) / 2, w: cw, h: ch }; sizeFrame(); recomputeEnh(true).then(fitView); syncControls(); commit(); toast(t('presetApplied')); });
    $('#doExport').onclick = doExport;
    window.addEventListener('keydown', (e) => {
      if (/INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type !== 'range') return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); doSave(false); }
      else if (!e.ctrlKey && src) { const m = { v: 'view', b: 'restore', e: 'erase', w: 'wand', c: 'crop' }[e.key.toLowerCase()]; if (m) setTool(m); else if (e.key === '[') { $('#brushSize').value = Math.max(4, brushPx() - 6); $('#brushSize').dispatchEvent(new Event('input')); } else if (e.key === ']') { $('#brushSize').value = Math.min(200, brushPx() + 6); $('#brushSize').dispatchEvent(new Event('input')); } }
    });
    window.addEventListener('beforeunload', () => { if (src && Date.now() - lastSaved > 500) doSave(true); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && src) doSave(true); });
  }
  let maskTimer = 0;

  /* ------------------------------------------------------------------ boot */
  function boot() {
    buildDOM(); bindUI(); bindSizeFormat(); bindPointers(); bindCrop(); bindBg(); applyLang(); syncControls(); updateUndo(); renderProjectsList();
    $('#viewport').dataset.tool = 'view';
    // optional demo hook for automation
    window.CC = { openBlob, get S() { return S; }, setTool, runAuto, autoFrame, doExport, switchTab, setBg, commit, fitView, getState: () => S, rebuild: async () => { await rebuildAuto(); rebuildMask(); renderAll(); }, ready: () => !!enhC, loadState };
    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
    $('#viewport').addEventListener('pointerdown', () => {}, { passive: true });
  }
  boot();
})();
