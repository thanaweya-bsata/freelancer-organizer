(function(){
'use strict';
const MOBILE=window.BUILD==='mobile';
const rnd=Math.random;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const W=MOBILE?900:1280, H=MOBILE?1200:880;
/* ---------- i18n ---------- */
const T={
en:{app:'Mofed Art Studio',sub:'DRAW · COLOUR · CREATE',undo:'Undo',redo:'Redo',clear:'New',pages:'Pages',stickers:'Stickers',gallery:'Gallery',save:'Save',lang:'العربية',
brush:'Brush',fill:'Fill',eraser:'Eraser',stamp:'Stamp',tools:'Tools',colours:'Colours',brushes:'Brushes',size:'Size',palette:'Colours',custom:'Pick any colour',recent:'Recent',sym:'Mirror',
pen:'Pen',marker:'Marker',highlighter:'Highlighter',pencil:'Pencil',crayon:'Crayon',water:'Watercolour',spray:'Spray',neon:'Neon',rainbow:'Rainbow',glitter:'Glitter',ribbon:'Calligraphy',
animals:'Animals',scenes:'Scenes',shapes:'Shapes',letters:'Letters A-Z',arabic:'Arabic letters',numbers:'Numbers',blank:'Blank page',
st_animals:'Animals',st_fun:'Fun',st_food:'Food',st_nature:'Nature',st_space:'Space',
close:'Close',saved:'Saved to your gallery and device!',galEmpty:'No pictures yet. Draw something and press Save!',galTitle:'My Gallery',proud:n=>`You made ${n} picture${n==1?'':'s'}! ⭐`,open:'Edit',del:'Delete',dl:'Download',
newq:'Start a new page? Your current picture will be cleared (you can undo).',hint:'Pick a colour and start drawing!',sound:'Sound',pageTitle:'Colouring pages',stTitle:'Stickers',cleared:'New page ready',tapPlace:'Tap the picture to place it',delq:'Delete this picture?'},
ar:{app:'استوديو مفضّل للرسم',sub:'ارسم · لوّن · ابتكر',undo:'تراجع',redo:'إعادة',clear:'جديد',pages:'صفحات',stickers:'ملصقات',gallery:'المعرض',save:'حفظ',lang:'English',
brush:'فرشاة',fill:'تعبئة',eraser:'ممحاة',stamp:'ختم',tools:'الأدوات',colours:'الألوان',brushes:'الفُرش',size:'الحجم',palette:'الألوان',custom:'اختر أي لون',recent:'الأخيرة',sym:'مرآة',
pen:'قلم',marker:'ماركر',highlighter:'هايلايتر',pencil:'رصاص',crayon:'شمع',water:'ألوان مائية',spray:'بخاخ',neon:'نيون',rainbow:'قوس قزح',glitter:'بريق',ribbon:'خط عربي',
animals:'حيوانات',scenes:'مشاهد',shapes:'أشكال',letters:'حروف إنجليزية',arabic:'حروف عربية',numbers:'أرقام',blank:'صفحة فاضية',
st_animals:'حيوانات',st_fun:'مرح',st_food:'أكل',st_nature:'طبيعة',st_space:'فضاء',
close:'إغلاق',saved:'اتحفظت في المعرض وعلى الجهاز!',galEmpty:'مفيش رسومات لسه. ارسم حاجة واضغط حفظ!',galTitle:'معرضي',proud:n=>`رسمت ${n} لوحة! ⭐`,open:'تعديل',del:'حذف',dl:'تنزيل',
newq:'تبدأ صفحة جديدة؟ الرسمة الحالية هتتمسح (ممكن تتراجع).',hint:'اختار لون وابدأ ارسم!',sound:'الصوت',pageTitle:'صفحات التلوين',stTitle:'الملصقات',cleared:'صفحة جديدة جاهزة',tapPlace:'اضغط على الرسمة لوضع الملصق',delq:'تحذف الرسمة دي؟'}};
let lang=(()=>{try{return localStorage.getItem('mas_lang')}catch(e){}})()||'en';
const t=k=>T[lang][k]??T.en[k]??k;
/* ---------- icons ---------- */
const IC={
brush:'<path d="M18 3l3 3-9 9-3-3z"/><path d="M9 12c-3 0-5 2-5 5 0 2-1 3-2 4 4 1 9 0 9-5 0-1-1-2-2-4z"/>',
fill:'<path d="M4 13l8-8 8 8-7 7a2 2 0 0 1-3 0z"/><path d="M12 5l-2-2M20 18c0 1.5-1 2.5-1 2.5s-1-1-1-2.5a1 1 0 0 1 2 0z"/>',
eraser:'<path d="M20 20H9L3 14l10-10 8 8-7 8"/><path d="M8 9l7 7"/>',
stamp:'<path d="M12 3l2.5 5 5.5.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.5-.8z"/>',
undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
clear:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 12v5M9.5 14.5h5"/>',
pages:'<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8"/>',
stickers:'<circle cx="12" cy="12" r="9"/><path d="M8 14c1 2 7 2 8 0M9 9h.01M15 9h.01"/>',
gallery:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
save:'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 19h16"/>',
sound:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9c1.5 1.5 1.5 4.5 0 6M18.5 6.5c3 3 3 8 0 11"/>',
mute:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
close:'<path d="M5 5l14 14M19 5L5 19"/>',
music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
sym:'<path d="M12 3v18" stroke-dasharray="2 3"/><path d="M8 7L4 12l4 5zM16 7l4 5-4 5z"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24">${IC[n]}</svg>`;
/* ---------- state ---------- */
const S={tool:'brush',brush:'pen',size:MOBILE?22:18,color:'#E53935',sym:false,sticker:'🦊',snd:true,page:null,recent:[]};
try{const s=JSON.parse(localStorage.getItem('mas_set')||'{}');if(s.snd===false)S.snd=false}catch(e){}
const paint=$('#paint'),lines=$('#lines'),tmp=$('#tmp');
[paint,lines,tmp].forEach(c=>{c.width=W;c.height=H});
const pc=paint.getContext('2d',{willReadFrequently:true}),lc=lines.getContext('2d',{willReadFrequently:true}),tc=tmp.getContext('2d');
pc.fillStyle='#fff';pc.fillRect(0,0,W,H);
/* ---------- audio ---------- */
let AC;
function tone(f,d,type='sine',v=.12,sl){if(!S.snd)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;if(sl)o.frequency.exponentialRampToValueAtTime(sl,AC.currentTime+d);g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const snd={tap:()=>tone(660,.07,'triangle',.08),pop:()=>{tone(300,.12,'sine',.15,700)},fill:()=>{tone(220,.28,'triangle',.12,880)},undo:()=>tone(440,.1,'square',.04,300),
stamp:()=>{tone(520,.08,'triangle',.12,1040);setTimeout(()=>tone(780,.12,'sine',.1),70)},page:()=>[392,523,659].forEach((f,i)=>setTimeout(()=>tone(f,.25,'triangle',.1),i*90)),chime:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.4,'sine',.14),i*110)),swoosh:()=>tone(900,.1,'sawtooth',.02,200),erase:()=>tone(180,.08,'sawtooth',.03)};
/* music + voice */
const PH={en:['Great job!','Wow, beautiful colours!','You are a real artist!','Amazing!','Keep going, you are doing great!','Super!','That looks fantastic!','Well done!',"Let's draw something wonderful!",'Your picture is saved. Hooray!'],
ar:['برافو عليك!','ألوان جميلة أوي!','إنت فنان حقيقي!','رائع!','كمّل، إنت بتبدع!','ممتاز!','الرسمة تجنن!','أحسنت!','يلا نرسم حاجة حلوة!','رسمتك اتحفظت. هيييه!']};
const music=new Audio(window.MUSICB?'data:audio/mpeg;base64,'+window.MUSICB:'music.mp3');music.loop=true;music.volume=.28;music.preload='auto';
let musicOn=true,musicStarted=false,vAudio=null,lastVoice=0,voiceCount=0;
try{const m=JSON.parse(localStorage.getItem('mas_set')||'{}');if(m.music===false)musicOn=false;if(m.voice===false)S.voice=false}catch(e){}
function startMusic(){if(musicStarted)return;musicStarted=true;if(S.snd&&musicOn)music.play().catch(()=>{musicStarted=false})}
['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,startMusic,{passive:true}));
function syncMusic(){if(S.snd&&musicOn){music.play().catch(()=>{})}else music.pause()}
function duck(on){music.volume=on?.09:.28}
function say(i,force){ // i: 0-9 index of phrase
  if(!S.snd||S.voice===false)return;const now=Date.now();if(!force&&now-lastVoice<9000)return;lastVoice=now;
  const n=String(i+1).padStart(2,'0');try{if(vAudio)vAudio.pause()}catch(e){}
  const a=new Audio((window.VOICES&&VOICES[lang+'_'+n])||`audio/voice/${lang}_${n}.mp3`);vAudio=a;a.volume=1;duck(true);
  const done=()=>duck(false);a.onended=done;
  a.onerror=done;a.play().catch(()=>{});}
const praise=()=>say(Math.floor(rnd()*8),false);
/* ---------- history ---------- */
let undoS=[],redoS=[];
const snap=()=>pc.getImageData(0,0,W,H);
function pushUndo(){undoS.push({img:snap(),art:S.page});if(undoS.length>25)undoS.shift();redoS=[];updUR()}
function restore(e){pc.putImageData(e.img,0,0);setArt(e.art,true)}
function undo(){if(!undoS.length)return;redoS.push({img:snap(),art:S.page});restore(undoS.pop());snd.undo();updUR()}
function redo(){if(!redoS.length)return;undoS.push({img:snap(),art:S.page});restore(redoS.pop());snd.undo();updUR()}
function updUR(){$('#bUndo').disabled=!undoS.length;$('#bRedo').disabled=!redoS.length}
/* ---------- line art ---------- */
function setArt(id,noPush){
  S.page=id;lc.clearRect(0,0,W,H);if(!id)return;
  const cv=renderArt(id,W,H);const d=cv.getContext('2d').getImageData(0,0,W,H),p=d.data;
  for(let i=0;i<p.length;i+=4){const a=255-p[i];p[i]=p[i+1]=p[i+2]=0;p[i+3]=a}
  lc.putImageData(d,0,0)}
function loadPage(id){pushUndo();pc.fillStyle='#fff';pc.fillRect(0,0,W,H);setArt(id,true);snd.page();if(id){setTool('fill');say(8,false)}}
/* ---------- brush engine ---------- */
function hex2rgb(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
let hue=0;
function dab(c,x,y,s,b,col){
  c.fillStyle=col;
  switch(b){
  case'pen':case'marker':c.beginPath();c.arc(x,y,s/2,0,7);c.fill();break;
  case'highlighter':c.save();c.translate(x,y);c.rotate(-.7);c.fillRect(-s*.6,-s*.18,s*1.2,s*.36);c.restore();break;
  case'ribbon':c.save();c.translate(x,y);c.rotate(-.8);c.beginPath();c.ellipse(0,0,s*.55,s*.12,0,0,7);c.fill();c.restore();break;
  case'pencil':c.globalAlpha=.55;for(let i=0;i<4;i++){const a=rnd()*7,r=rnd()*s*.45;c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(.7,s*.09),0,7);c.fill()}c.globalAlpha=1;break;
  case'crayon':c.globalAlpha=.7;for(let i=0,n=s*1.4;i<n;i++){const a=rnd()*7,r=Math.sqrt(rnd())*s/2;c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,.6+rnd()*1.3,0,7);c.fill()}c.globalAlpha=1;break;
  case'water':{const g=c.createRadialGradient(x,y,0,x,y,s*.8);const [r,gg,bb]=hex2rgb(col);g.addColorStop(0,`rgba(${r},${gg},${bb},.14)`);g.addColorStop(.7,`rgba(${r},${gg},${bb},.07)`);g.addColorStop(1,`rgba(${r},${gg},${bb},0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,s*.8,0,7);c.fill();break}
  case'spray':c.globalAlpha=.75;for(let i=0,n=s*.7;i<n;i++){const a=rnd()*7,r=Math.sqrt(rnd())*s*.9;c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,.8+rnd()*.8,0,7);c.fill()}c.globalAlpha=1;break;
  case'neon':c.save();c.shadowColor=col;c.shadowBlur=s*1.1;c.beginPath();c.arc(x,y,s*.32,0,7);c.fill();c.shadowBlur=0;c.fillStyle='#fff';c.globalAlpha=.9;c.beginPath();c.arc(x,y,s*.14,0,7);c.fill();c.restore();break;
  case'rainbow':hue=(hue+4)%360;c.fillStyle=`hsl(${hue},95%,55%)`;c.beginPath();c.arc(x,y,s/2,0,7);c.fill();break;
  case'glitter':c.globalAlpha=.5;c.beginPath();c.arc(x,y,s*.22,0,7);c.fill();c.globalAlpha=1;if(rnd()<.35){const sx=x+(rnd()-.5)*s*1.4,sy=y+(rnd()-.5)*s*1.4,r=2+rnd()*s*.22;c.fillStyle=`hsl(${rnd()*360},100%,${60+rnd()*25}%)`;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,k=i%2?r*.3:r;c.lineTo(sx+Math.cos(a)*k,sy+Math.sin(a)*k)}c.fill()}break}
}
const LAYER={marker:.55,highlighter:.4}; // drawn opaque on tmp layer, committed with alpha
const SP_={pen:.1,marker:.1,highlighter:.12,ribbon:.1,pencil:.18,crayon:.2,water:.18,spray:.25,neon:.18,rainbow:.1,glitter:.3};
let stroke=null;
function targetCtx(){return(S.tool==='brush'&&LAYER[S.brush])?tc:pc}
function segment(a,b,sa,sb){
  const col=S.tool==='eraser'?'#ffffff':S.color,br=S.tool==='eraser'?'pen':S.brush,c=S.tool==='eraser'?pc:targetCtx();
  const dist=Math.hypot(b.x-a.x,b.y-a.y),sp=Math.max(1,((sa+sb)/2)*(SP_[br]||.1));
  const n=Math.max(1,Math.ceil(dist/sp));
  for(let i=1;i<=n;i++){const k=i/n,x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k,s=sa+(sb-sa)*k;
    dab(c,x,y,s,br,col);if(S.sym)dab(c,W-x,y,s,br,col)}}
function pt(e){const r=stage.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
const stage=$('#stage');
let lastSnd=0;
function down(e){
  if(e.button>0)return;e.preventDefault();
  try{stage.setPointerCapture(e.pointerId)}catch(_){}
  const p=pt(e);
  if(S.tool==='fill'){doFill(p);return}
  if(S.tool==='stamp'){doStamp(p);return}
  pushUndo();
  const base=S.size*(S.tool==='eraser'?1.6:1);
  stroke={last:p,sm:p,cs:base*.5,base,t:performance.now(),pen:e.pointerType==='pen'};
  segment(p,p,base*.6,base*.6);
  if(S.tool==='eraser')snd.erase();else snd.tap();
}
function move(e){
  moveCursor(e);
  if(!stroke)return;e.preventDefault();
  const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
  for(const ev of(evs.length?evs:[e])){
    const p=pt(ev),st=stroke;
    st.sm={x:st.sm.x+(p.x-st.sm.x)*.45,y:st.sm.y+(p.y-st.sm.y)*.45};
    const d=Math.hypot(st.sm.x-st.last.x,st.sm.y-st.last.y);if(d<.5)continue;
    let target;
    if(ev.pointerType==='pen'&&ev.pressure>0)target=st.base*(.3+ev.pressure*1.1);
    else target=st.base*Math.max(.55,1.15-Math.min(d/22,.6)); // slower = thicker, like a real brush
    const ns=st.cs+(target-st.cs)*.25;
    segment(st.last,st.sm,st.cs,ns);st.cs=ns;st.last=st.sm;
    const now=performance.now();if(now-lastSnd>130){lastSnd=now;if(S.snd&&S.tool!=='eraser')tone(320+(st.cs*6)+rnd()*60,.05,'sine',.012)}
  }}
function up(e){
  if(!stroke)return;
  if(S.tool==='brush'&&LAYER[S.brush]){pc.globalAlpha=LAYER[S.brush];pc.drawImage(tmp,0,0);pc.globalAlpha=1;tc.clearRect(0,0,W,H)}
  stroke=null;pushRecent(S.color);if(++strokes%10===0)praise()}
stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('pointerleave',()=>{cur.style.display='none'});
stage.addEventListener('contextmenu',e=>e.preventDefault());
const cur=$('#cur');
function moveCursor(e){if(MOBILE||e.pointerType==='touch'||!(S.tool==='brush'||S.tool==='eraser')){cur.style.display='none';return}
  const r=stage.getBoundingClientRect(),sz=S.size*(S.tool==='eraser'?1.6:1)*r.width/W;
  cur.style.cssText=`display:block;width:${sz}px;height:${sz}px;left:${e.clientX-r.left}px;top:${e.clientY-r.top}px`}
/* ---------- fill ---------- */
function doFill(p){
  const x0=Math.floor(p.x),y0=Math.floor(p.y);if(x0<0||y0<0||x0>=W||y0>=H)return;
  const li=lc.getImageData(x0,y0,1,1).data;if(li[3]>150)return; // clicked right on an outline
  const comp=document.createElement('canvas');comp.width=W;comp.height=H;const cc=comp.getContext('2d');
  cc.drawImage(paint,0,0);cc.drawImage(lines,0,0);
  const d=cc.getImageData(0,0,W,H).data,N=W*H,seen=new Uint8Array(N);
  const i0=(y0*W+x0)*4,r0=d[i0],g0=d[i0+1],b0=d[i0+2],tol=36;
  const [fr,fg,fb]=hex2rgb(S.color);if(Math.abs(r0-fr)+Math.abs(g0-fg)+Math.abs(b0-fb)<8&&!S.page)return;
  const ok=i=>{const k=i*4;return Math.abs(d[k]-r0)+Math.abs(d[k+1]-g0)+Math.abs(d[k+2]-b0)<=tol*2};
  const st=[y0*W+x0];seen[st[0]]=1;const mask=new Uint8Array(N);
  while(st.length){const i=st.pop();mask[i]=1;const x=i%W,y=(i/W)|0;
    if(x>0&&!seen[i-1]&&ok(i-1)){seen[i-1]=1;st.push(i-1)}
    if(x<W-1&&!seen[i+1]&&ok(i+1)){seen[i+1]=1;st.push(i+1)}
    if(y>0&&!seen[i-W]&&ok(i-W)){seen[i-W]=1;st.push(i-W)}
    if(y<H-1&&!seen[i+W]&&ok(i+W)){seen[i+W]=1;st.push(i+W)}}
  pushUndo();
  const pd=pc.getImageData(0,0,W,H),q=pd.data;
  for(let i=0;i<N;i++){ // dilate by 2px so the fill tucks under the outline (no white halo)
    let m=mask[i];if(!m){const x=i%W,y=(i/W)|0;
      for(let dy=-2;dy<=2&&!m;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<W&&yy<H&&mask[yy*W+xx]){m=1;break}}}
    if(m){const k=i*4;q[k]=fr;q[k+1]=fg;q[k+2]=fb;q[k+3]=255}}
  // keep dilation from leaking past dark outline: restore pixels that are outline-dark in composite (they're drawn over anyway)
  pc.putImageData(pd,0,0);snd.fill();pushRecent(S.color);ripple(p);if(++fills%4===0)praise()}
let fills=0,strokes=0;
function ripple(p){const r=stage.getBoundingClientRect(),el=document.createElement('div');
  el.style.cssText=`position:absolute;left:${p.x*r.width/W}px;top:${p.y*r.height/H}px;width:10px;height:10px;border-radius:50%;border:4px solid ${S.color};transform:translate(-50%,-50%);transition:all .5s ease-out;opacity:.9;pointer-events:none`;
  stage.appendChild(el);requestAnimationFrame(()=>{el.style.width=el.style.height='160px';el.style.opacity='0'});setTimeout(()=>el.remove(),600)}
/* ---------- stamps ---------- */
const SIMG={};function simg(ch){if(!SIMG[ch]){const i=new Image();i.src=STK_IMG[ch];SIMG[ch]=i}return SIMG[ch]}
function doStamp(p){const im0=simg(S.sticker);if(!im0.complete){im0.onload=()=>doStamp(p);return}pushUndo();const s=S.size*3.2+40;
  const c=pc;c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=8;c.shadowOffsetY=4;const im=simg(S.sticker);
  const put=(x)=>{c.save();c.translate(x,p.y);c.rotate((rnd()-.5)*.3);c.drawImage(im,-s/2,-s/2,s,s);c.restore()};
  put(p.x);if(S.sym)put(W-p.x);c.restore();snd.stamp();ripple(p);if(++fills%5===0)praise()}
/* ---------- palette ---------- */
const COLORS=['#000000','#4a4a4a','#9e9e9e','#d9d9d9','#ffffff','#5d4037','#8d6e63','#d7ccc8',
'#b71c1c','#e53935','#ff6f60','#ff8a80','#e91e63','#f06292','#f8bbd0','#ad1457',
'#e65100','#ff9800','#ffb74d','#ffe0b2','#f9a825','#ffd600','#fff176','#fff9c4',
'#1b5e20','#2e7d32','#43a047','#8bc34a','#c5e1a5','#00695c','#14b8a6','#80cbc4',
'#006064','#00bcd4','#4fc3f7','#1e88e5','#0d47a1','#3949ab','#7e57c2','#4a148c',
'#ba68c8','#ce93d8','#ffccbc','#ffab91','#c68642','#e0ac69','#f1c27d','#ffdbac'];
function buildPalette(){const p=$('#pal');p.innerHTML='';COLORS.forEach(c=>{const b=document.createElement('button');b.className='sw';b.style.background=c;b.dataset.c=c;b.setAttribute('aria-label',c);b.onclick=()=>setColor(c);p.appendChild(b)})}
function setColor(c){S.color=c;$('#curCol').style.background=c;$('#picker').value=c;$$('#pal .sw').forEach(s=>s.classList.toggle('on',s.dataset.c===c));snd.tap();if(S.tool==='eraser')setTool('brush');drawBrushes()}
function pushRecent(c){S.recent=[c,...S.recent.filter(x=>x!==c)].slice(0,8);const r=$('#recent');r.innerHTML='';S.recent.forEach(c=>{const b=document.createElement('button');b.className='sw';b.style.background=c;b.onclick=()=>setColor(c);r.appendChild(b)})}
/* ---------- tools UI ---------- */
const BR=['pen','marker','highlighter','pencil','crayon','water','spray','neon','rainbow','glitter','ribbon'];
function setTool(x){S.tool=x;$$('.tb').forEach(b=>b.classList.toggle('on',b.dataset.t===x));stage.style.cursor=x==='fill'||x==='stamp'?'pointer':'crosshair';snd.tap();$('#cur').style.display='none';
  if(x==='stamp')toast(t('tapPlace'))}
function drawBrushes(){$$('.bb').forEach(b=>{const cv=b.querySelector('canvas'),c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);
  const name=b.dataset.b,col=S.color==='#ffffff'?'#888':S.color;let tmpc=document.createElement('canvas');tmpc.width=cv.width;tmpc.height=cv.height;const tx=tmpc.getContext('2d');
  const old=hue;for(let i=0;i<=40;i++){const x=14+i*(cv.width-28)/40,y=cv.height/2+Math.sin(i/6)*8,s=5+Math.sin(i/40*Math.PI)*8;dab(tx,x,y,s*(name==='spray'||name==='glitter'?1.4:1),name,col)}
  hue=old;c.globalAlpha=LAYER[name]||1;c.drawImage(tmpc,0,0);c.globalAlpha=1})}
function buildUI(){
  $('#bTools').innerHTML=['brush','fill','eraser','stamp'].map(x=>`<button class="tb" data-t="${x}">${ic(x)}<span data-i="${x}"></span></button>`).join('');
  $$('.tb').forEach(b=>b.onclick=()=>setTool(b.dataset.t));
  $('#brushes').innerHTML=BR.map(b=>`<button class="bb" data-b="${b}"><canvas width="140" height="44"></canvas><span data-i="${b}"></span></button>`).join('');
  $$('.bb').forEach(b=>b.onclick=()=>{S.brush=b.dataset.b;$$('.bb').forEach(x=>x.classList.toggle('on',x===b));if(S.tool!=='brush')setTool('brush');else snd.tap()});
  $('.bb[data-b=pen]').classList.add('on');
  buildPalette();
  $('#picker').oninput=e=>setColor(e.target.value);
  const sz=$('#size');sz.value=S.size;sz.oninput=()=>{S.size=+sz.value;updDot()};
  $('#symBtn').onclick=()=>{S.sym=!S.sym;$('#symBtn').classList.toggle('on',S.sym);snd.tap()};
  $('#bUndo').innerHTML=ic('undo')+'<span data-i="undo"></span>';$('#bRedo').innerHTML=ic('redo')+'<span data-i="redo"></span>';
  $('#bNew').innerHTML=ic('clear')+'<span data-i="clear"></span>';$('#bPages').innerHTML=ic('pages')+'<span data-i="pages"></span>';
  $('#bStick').innerHTML=ic('stickers')+'<span data-i="stickers"></span>';$('#bGal').innerHTML=ic('gallery')+'<span data-i="gallery"></span>';
  $('#bSave').innerHTML=ic('save')+'<span data-i="save"></span>';$('#bSnd').innerHTML=ic(S.snd?'sound':'mute');
  $('#bUndo').onclick=undo;$('#bRedo').onclick=redo;$('#bNew').onclick=()=>{if(confirm(t('newq')))loadPage(null),toast(t('cleared'))};
  $('#bPages').onclick=openPages;$('#bStick').onclick=openStickers;$('#bGal').onclick=openGallery;$('#bSave').onclick=saveArt;
  const sv=()=>{try{localStorage.setItem('mas_set',JSON.stringify({snd:S.snd,music:musicOn,voice:S.voice}))}catch(e){}};
  $('#bSnd').onclick=()=>{S.snd=!S.snd;$('#bSnd').innerHTML=ic(S.snd?'sound':'mute');if(!S.snd){try{speechSynthesis.cancel();vAudio&&vAudio.pause()}catch(e){}}syncMusic();sv();tone(600,.1)};
  $('#bMus').innerHTML=ic('music');$('#bMus').classList.toggle('dim',!musicOn);
  $('#bMus').onclick=()=>{musicOn=!musicOn;$('#bMus').classList.toggle('dim',!musicOn);musicStarted=true;syncMusic();sv();tone(700,.1)};
  $('#bLang').onclick=()=>{lang=lang==='ar'?'en':'ar';try{localStorage.setItem('mas_lang',lang)}catch(e){}applyLang()};
  $$('.modal').forEach(m=>m.addEventListener('pointerdown',e=>{if(e.target===m)m.classList.remove('show')}));
  $$('.x').forEach(b=>{b.innerHTML=ic('close');b.onclick=()=>b.closest('.modal').classList.remove('show')});
  if(MOBILE){$$('#dock button').forEach(b=>b.onclick=()=>{const on=b.classList.contains('on');$$('#dock button').forEach(x=>x.classList.remove('on'));$('#left').classList.remove('on');$('#right').classList.remove('on');if(!on){b.classList.add('on');$('#'+b.dataset.p).classList.add('on')}fit()});$('#dock button').click()}
}
function updDot(){const d=$('#sizeDot i');const s=Math.min(40,Math.max(3,S.size*.9));d.style.width=d.style.height=s+'px'}
function applyLang(){
  document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  $$('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
  $('#bLang').textContent=t('lang');document.title=t('app');
  if(MOBILE){$('#dock [data-p=left]').textContent=t('tools');$('#dock [data-p=right]').textContent=t('colours')}
  fit()}
/* ---------- layout fit ---------- */
function fit(){const c=$('#center'),r=c.getBoundingClientRect();const pad=MOBILE?6:14;const s=Math.min((r.width-pad*2)/W,(r.height-pad*2)/H);if(s<=0)return;
  stage.style.width=Math.floor(W*s)+'px';stage.style.height=Math.floor(H*s)+'px'}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,200));
/* ---------- modals ---------- */
function show(id){$('#'+id).classList.add('show')}
const stageThumb=(id,sz)=>renderArt(id,sz,sz,{lw:16});
function openPages(){
  const m=$('#mPages');show('mPages');
  const cats=['animals','scenes','shapes','letters','numbers'];
  $('#pTabs').innerHTML=`<button class="chip" data-c="__blank">${t('blank')}</button>`+cats.map(c=>`<button class="chip" data-c="${c}">${t(c)}</button>`).join('');
  const go=c=>{$$('#pTabs .chip').forEach(x=>x.classList.toggle('on',x.dataset.c===c));
    const g=$('#pGrid');g.innerHTML='';
    PAGES.filter(p=>p.cat===c).forEach(p=>{const d=document.createElement('button');d.className='card';const cv=stageThumb(p.id,200);d.appendChild(cv);const b=document.createElement('b');b.textContent=lang==='ar'?p.ar:p.en;d.appendChild(b);d.onclick=()=>{m.classList.remove('show');loadPage(p.id)};g.appendChild(d)})};
  $$('#pTabs .chip').forEach(b=>b.onclick=()=>{if(b.dataset.c==='__blank'){m.classList.remove('show');loadPage(null);return}go(b.dataset.c)});
  go('animals');applyLang2()}
function openStickers(){show('mStick');
  $('#sTabs').innerHTML=Object.keys(STK).map(k=>`<button class="chip" data-c="${k}">${t(k)}</button>`).join('');
  const go=k=>{$$('#sTabs .chip').forEach(x=>x.classList.toggle('on',x.dataset.c===k));const g=$('#sGrid');g.innerHTML='';
    STK[k].forEach(ch=>{const b=document.createElement('button');b.innerHTML=`<img src="${STK_IMG[ch]}" alt="">`;b.onclick=()=>{S.sticker=ch;$('#mStick').classList.remove('show');setTool('stamp')};g.appendChild(b)})};
  $$('#sTabs .chip').forEach(b=>b.onclick=()=>go(b.dataset.c));go('st_animals');applyLang2()}
function applyLang2(){$$('.modal [data-i]').forEach(e=>e.textContent=t(e.dataset.i))}
/* ---------- gallery (IndexedDB with memory fallback) ---------- */
let db=null,mem=[];
function dbOpen(){return new Promise(res=>{try{const r=indexedDB.open('mofed-art-studio',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onsuccess=()=>{db=r.result;res()};r.onerror=()=>res()}catch(e){res()}})}
const dbAll=()=>new Promise(res=>{if(!db)return res(mem.slice());const q=db.transaction('p').objectStore('p').getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res(mem.slice())});
const dbPut=o=>new Promise(res=>{if(!db){mem.push(o);return res()}const tx=db.transaction('p','readwrite');tx.objectStore('p').put(o);tx.oncomplete=res;tx.onerror=()=>{mem.push(o);res()}});
const dbDel=id=>new Promise(res=>{mem=mem.filter(x=>x.id!==id);if(!db)return res();const tx=db.transaction('p','readwrite');tx.objectStore('p').delete(id);tx.oncomplete=res;tx.onerror=res});
function exportCanvas(){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(paint,0,0);x.drawImage(lines,0,0);return c}
function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()}
async function saveArt(){
  const c=exportCanvas(),url=c.toDataURL('image/png');
  const th=document.createElement('canvas');th.width=360;th.height=Math.round(360*H/W);th.getContext('2d').drawImage(c,0,0,th.width,th.height);
  await dbPut({id:Date.now(),url,thumb:th.toDataURL('image/jpeg',.85)});
  download(url,'my-picture-'+Date.now()+'.png');snd.chime();confetti();toast(t('saved'));say(9,true)}
async function openGallery(){show('mGal');const items=(await dbAll()).sort((a,b)=>b.id-a.id);const g=$('#gGrid');g.innerHTML='';
  $('#gCount').textContent=items.length?t('proud')(items.length):'';
  if(!items.length){g.innerHTML=`<div class="empty">${t('galEmpty')}</div>`;return}
  items.forEach(it=>{const d=document.createElement('div');d.className='card';d.innerHTML=`<img src="${it.thumb}" alt=""><div class="acts"><button data-a="o">${t('open')}</button><button data-a="d">${t('dl')}</button><button data-a="x">${t('del')}</button></div>`;
    d.querySelector('[data-a=o]').onclick=()=>{const im=new Image();im.onload=()=>{pushUndo();pc.fillStyle='#fff';pc.fillRect(0,0,W,H);pc.drawImage(im,0,0,W,H);setArt(null,true);$('#mGal').classList.remove('show');snd.pop()};im.src=it.url};
    d.querySelector('[data-a=d]').onclick=()=>download(it.url,'my-picture-'+it.id+'.png');
    d.querySelector('[data-a=x]').onclick=async()=>{if(confirm(t('delq'))){await dbDel(it.id);openGallery()}};g.appendChild(d)})}
/* ---------- effects ---------- */
let tt;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2400)}
function confetti(){const cv=$('#fx'),c=cv.getContext('2d');cv.width=innerWidth;cv.height=innerHeight;const ps=[];for(let i=0;i<120;i++)ps.push({x:innerWidth/2,y:innerHeight*.6,vx:(rnd()-.5)*16,vy:-rnd()*18-4,r:4+rnd()*6,c:`hsl(${rnd()*360},90%,60%)`,a:rnd()*6,s:(rnd()-.5)*.4});
  let f=0;(function tick(){c.clearRect(0,0,cv.width,cv.height);ps.forEach(p=>{p.vy+=.5;p.x+=p.vx;p.y+=p.vy;p.a+=p.s;c.save();c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle=p.c;c.fillRect(-p.r,-p.r/2,p.r*2,p.r);c.restore()});if(++f<110)requestAnimationFrame(tick);else c.clearRect(0,0,cv.width,cv.height)})()}
/* ---------- keyboard (desktop) ---------- */
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type!=='range')return;const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();e.shiftKey?redo():undo()}
  else if((e.ctrlKey||e.metaKey)&&k==='y'){e.preventDefault();redo()}
  else if((e.ctrlKey||e.metaKey)&&k==='s'){e.preventDefault();saveArt()}
  else if(k==='b')setTool('brush');else if(k==='f')setTool('fill');else if(k==='e')setTool('eraser');else if(k==='s'&&!e.ctrlKey)setTool('stamp');
  else if(k==='['){S.size=Math.max(2,S.size-4);$('#size').value=S.size;updDot()}else if(k===']'){S.size=Math.min(80,S.size+4);$('#size').value=S.size;updDot()}
  else if(k==='escape')$$('.modal').forEach(m=>m.classList.remove('show'))});
/* ---------- init ---------- */
buildUI();setColor(S.color);applyLang();updDot();updUR();dbOpen();
setTimeout(()=>{fit();drawBrushes()},50);fit();
window.__app={say,music,S,setTool,setColor,loadPage,undo,redo,saveArt,openGallery,openPages,openStickers,doFill,pt,W,H,setBrush:b=>{S.brush=b},setLang:l=>{lang=l;applyLang()},pushRecent};
setTimeout(()=>toast(t('hint')),1800);
})();
