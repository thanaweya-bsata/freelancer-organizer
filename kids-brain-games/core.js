(function(){
var K=window.K={games:[],S:null};
var app=document.getElementById('app'),bg=document.getElementById('bg');
var $=K.$=function(s,r){return (r||document).querySelector(s)};
K.EN=document.documentElement.lang==='en';K.t=function(a,e){return K.EN?e:a};
K.CATS=[{id:'adv',n:K.t('مغامرات','Adventures')},{id:'num',n:K.t('الأرقام والحساب','Numbers')},{id:'let',n:K.t('الحروف والكلمات','Letters & Words')},{id:'mem',n:K.t('الذاكرة','Memory')},{id:'foc',n:K.t('التركيز والسرعة','Focus & Speed')},{id:'shp',n:K.t('الأشكال والألوان','Shapes & Colors')},{id:'puz',n:K.t('الألغاز','Puzzles')}];
K.catOf={platformer:'adv',count:'num',add:'num',order:'num',quick:'num',letters:'let',memory:'mem',simon:'mem',focus:'foc',odd:'foc',shapes:'shp',colors:'shp',patterns:'shp',shadow:'shp',puzzle:'puz'};
var rnd=K.rnd=function(n){return Math.floor(Math.random()*n)};
var pick=K.pick=function(a){return a[rnd(a.length)]};
K.shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t}return a};

// ---------- settings + progress
var S=K.S={sfx:true,music:true,arabic:true,p:{}};
try{var sv=JSON.parse(localStorage.getItem('kbg_v3')||'null');if(sv){S.sfx=sv.sfx!==false;S.music=sv.music!==false;S.arabic=sv.arabic!==false;S.p=sv.p||{}}}catch(e){}
K.save=function(){try{localStorage.setItem('kbg_v3',JSON.stringify(S))}catch(e){}};
function prog(id){if(!S.p[id])S.p[id]=[0,0,0,0,0];return S.p[id]}
K.prog=prog;
var DIG='٠١٢٣٤٥٦٧٨٩';
var N=K.N=function(n){var s=String(n);return S.arabic?s.replace(/\d/g,function(d){return DIG[d]}):s};

// ---------- background
function buildBg(){
 var h='<div class="sun"></div>';
 for(var i=0;i<4;i++)h+='<div class="cloud" style="top:'+(6+i*11)+'%;animation-duration:'+(38+i*14)+'s;animation-delay:-'+(i*13)+'s;transform:scale('+(.7+i*.15)+')"></div>';
 for(i=0;i<9;i++)h+='<div class="spark" style="top:'+rnd(70)+'%;left:'+rnd(96)+'%;animation-delay:-'+(Math.random()*2.4)+'s"></div>';
 h+='<svg class="hills" viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0 60 Q70 10 150 50 T300 40 T400 55 V120 H0Z" fill="var(--h2)"/><path d="M0 85 Q90 40 190 78 T400 70 V120 H0Z" fill="var(--h1)"/></svg>';
 bg.innerHTML=h;
}
K.theme=function(t){document.body.className=t?'th-'+t:''};

// ---------- art
K.starSvg=function(on){return '<svg viewBox="0 0 100 100"><defs><linearGradient id="sg'+(on?1:0)+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(on?'#fff27a':'#d6d0e6')+'"/><stop offset="1" stop-color="'+(on?'#ffa51f':'#b5aecb')+'"/></linearGradient></defs><polygon points="50,6 63,37 96,39 70,60 79,93 50,75 21,93 30,60 4,39 37,37" fill="url(#sg'+(on?1:0)+')" stroke="'+(on?'#d98a00':'#9d96b5')+'" stroke-width="5" stroke-linejoin="round"/>'+(on?'<ellipse cx="38" cy="34" rx="7" ry="4" fill="#fff" opacity=".8" transform="rotate(-30 38 34)"/>':'')+'</svg>'};
var starSvg=K.starSvg;
var owl=K.owl=function(){
 return '<svg class="owl" viewBox="0 0 120 135">'+
 '<ellipse cx="60" cy="128" rx="30" ry="5" fill="rgba(0,0,0,.18)"/>'+
 '<ellipse cx="44" cy="124" rx="9" ry="5" fill="#ff9f1c"/><ellipse cx="76" cy="124" rx="9" ry="5" fill="#ff9f1c"/>'+
 '<ellipse class="wing l" cx="22" cy="86" rx="13" ry="28" fill="#6f4be0" transform="rotate(12 22 86)"/><ellipse class="wing r" cx="98" cy="86" rx="13" ry="28" fill="#6f4be0" transform="rotate(-12 98 86)"/>'+
 '<ellipse cx="60" cy="82" rx="42" ry="44" fill="#8f6bff"/>'+
 '<polygon points="26,52 20,22 46,40" fill="#8f6bff"/><polygon points="94,52 100,22 74,40" fill="#8f6bff"/>'+
 '<ellipse cx="60" cy="98" rx="27" ry="27" fill="#f3eaff"/>'+
 '<path d="M44 90q6 6 12 0M58 90q6 6 12 0M51 102q6 6 12 0M37 103q6 6 12 0M65 103q6 6 12 0" stroke="#cdb9ff" stroke-width="3" fill="none" stroke-linecap="round"/>'+
 '<circle cx="42" cy="62" r="19" fill="#fff"/><circle cx="78" cy="62" r="19" fill="#fff"/>'+
 '<circle cx="44" cy="64" r="10" fill="#2b1a5e"/><circle cx="76" cy="64" r="10" fill="#2b1a5e"/>'+
 '<circle cx="47" cy="60" r="4" fill="#fff"/><circle cx="79" cy="60" r="4" fill="#fff"/>'+
 '<ellipse class="lid" cx="42" cy="62" rx="20" ry="20" fill="#8f6bff"/><ellipse class="lid" cx="78" cy="62" rx="20" ry="20" fill="#8f6bff"/>'+
 '<path class="brow" style="display:none" d="M26 40l26 8M94 40l-26 8" stroke="#2b1a5e" stroke-width="4" stroke-linecap="round"/>'+
 '<polygon points="52,74 68,74 60,88" fill="#ff9f1c" stroke="#e07f00" stroke-width="2" stroke-linejoin="round"/>'+
 '<circle cx="26" cy="78" r="6" fill="#ff8fb3" opacity=".7"/><circle cx="94" cy="78" r="6" fill="#ff8fb3" opacity=".7"/>'+
 '<polygon points="60,12 100,26 60,40 20,26" fill="#2b1a5e"/><rect x="40" y="36" width="40" height="9" rx="4" fill="#2b1a5e"/><path d="M96 28v16" stroke="#ffd93b" stroke-width="3"/><circle cx="96" cy="46" r="4" fill="#ffd93b"/>'+
 '</svg>'};
var ANI=[
 {h:'#ffb84d',e:'tri',i:'#ffd0a0',m:'#fff2d8',n:'#ff7a9a',x:'whisk'},
 {h:'#d9a066',e:'drop',i:'#8a5a2b',m:'#fff0dc',n:'#333'},
 {h:'#f6f6fb',e:'long',i:'#ffc2d4',m:'#fff',n:'#ff8fb3',x:'teeth'},
 {h:'#a9713e',e:'round',i:'#e8c9a0',m:'#e8c9a0',n:'#3a2a1a'},
 {h:'#ffffff',e:'round',i:'#222',ec:'#222',m:'#fff',n:'#222',x:'patch'},
 {h:'#5fcf5a',e:'none',m:'#a8ec9a',n:'#2f8f35',x:'frog'},
 {h:'#ffd93b',e:'none',m:'#ffd93b',n:'#ff9f1c',x:'chick'},
 {h:'#ff9fb8',e:'tri',i:'#ff7a9a',m:'#ff86a4',n:'#d9577a',x:'pig'},
 {h:'#ffc861',e:'round',i:'#e0892c',m:'#fff0cf',n:'#6b3a1c',x:'mane',mane:'#e0892c'},
 {h:'#a8703c',e:'round',i:'#f1c49a',m:'#f1c49a',n:'#3a2a1a',x:'monkey'},
 {h:'#ff8a3d',e:'tri',i:'#5a2a10',m:'#fff',n:'#222',x:'fox'},
 {h:'#b9bdc7',e:'round',i:'#f5f5f5',m:'#cfd3dc',n:'#2b2b33',x:'koala'}];
K.ANAMES=['قطة','كلب','أرنب','دب','باندا','ضفدع','كتكوت','خنزير','أسد','قرد','ثعلب','كوالا'];
K.ALET=['ق','ك','أ','د','ب','ض','ك','خ','أ','ق','ث','ك'];
var animal=K.animal=function(t){var A=ANI[t%ANI.length],s='<svg viewBox="0 0 100 100">',ec=A.ec||A.h;
 if(A.mane)s+='<circle cx="50" cy="56" r="46" fill="'+A.mane+'"/>';
 if(A.e==='tri')s+='<polygon points="14,40 22,6 48,24" fill="'+ec+'"/><polygon points="86,40 78,6 52,24" fill="'+ec+'"/><polygon points="22,32 25,16 38,25" fill="'+A.i+'"/><polygon points="78,32 75,16 62,25" fill="'+A.i+'"/>';
 else if(A.e==='round'){var r=A.x==='koala'?16:12;s+='<circle cx="20" cy="26" r="'+r+'" fill="'+ec+'"/><circle cx="80" cy="26" r="'+r+'" fill="'+ec+'"/>'+(A.x==='patch'?'':'<circle cx="20" cy="26" r="'+(r*.5)+'" fill="'+A.i+'"/><circle cx="80" cy="26" r="'+(r*.5)+'" fill="'+A.i+'"/>')}
 else if(A.e==='long')s+='<ellipse cx="34" cy="16" rx="9" ry="24" fill="'+A.h+'" stroke="#e5e5f0" stroke-width="2"/><ellipse cx="66" cy="16" rx="9" ry="24" fill="'+A.h+'" stroke="#e5e5f0" stroke-width="2"/><ellipse cx="34" cy="18" rx="4.5" ry="16" fill="'+A.i+'"/><ellipse cx="66" cy="18" rx="4.5" ry="16" fill="'+A.i+'"/>';
 else if(A.e==='drop')s+='<ellipse cx="14" cy="50" rx="11" ry="24" fill="'+A.i+'" transform="rotate(14 14 50)"/><ellipse cx="86" cy="50" rx="11" ry="24" fill="'+A.i+'" transform="rotate(-14 86 50)"/>';
 s+='<circle cx="50" cy="58" r="37" fill="'+A.h+'"'+(A.h==='#ffffff'||A.h==='#f6f6fb'?' stroke="#dcdce8" stroke-width="2"':'')+'/>';
 if(A.x==='chick')s+='<path d="M44 22q6-14 12 0q8-10 8 4" fill="#ffd93b" stroke="#e0b000" stroke-width="2"/>';
 if(A.x==='monkey')s+='<ellipse cx="50" cy="66" rx="26" ry="22" fill="#f1c49a"/><ellipse cx="38" cy="50" rx="13" ry="12" fill="#f1c49a"/><ellipse cx="62" cy="50" rx="13" ry="12" fill="#f1c49a"/>';
 if(A.x==='patch')s+='<ellipse cx="34" cy="54" rx="9" ry="12" fill="#222" transform="rotate(20 34 54)"/><ellipse cx="66" cy="54" rx="9" ry="12" fill="#222" transform="rotate(-20 66 54)"/>';
 if(A.x==='fox')s+='<polygon points="14,60 50,96 12,82" fill="#fff"/><polygon points="86,60 50,96 88,82" fill="#fff"/>';
 if(A.x==='frog')s+='<circle cx="30" cy="30" r="14" fill="#5fcf5a"/><circle cx="70" cy="30" r="14" fill="#5fcf5a"/><circle cx="30" cy="30" r="9" fill="#fff"/><circle cx="70" cy="30" r="9" fill="#fff"/><circle cx="31" cy="31" r="5" fill="#222"/><circle cx="69" cy="31" r="5" fill="#222"/>';
 if(A.m&&A.x!=='monkey'&&A.x!=='frog'&&A.x!=='chick'&&A.x!=='fox')s+='<ellipse cx="50" cy="'+(A.x==='pig'?70:72)+'" rx="'+(A.x==='pig'?15:20)+'" ry="'+(A.x==='pig'?12:14)+'" fill="'+A.m+'"/>';
 if(A.x==='frog')s+='<ellipse cx="50" cy="74" rx="24" ry="13" fill="'+A.m+'"/>';
 if(A.x!=='frog')s+='<circle cx="36" cy="56" r="5.5" fill="#222"/><circle cx="64" cy="56" r="5.5" fill="#222"/><circle cx="38" cy="54" r="2" fill="#fff"/><circle cx="66" cy="54" r="2" fill="#fff"/>';
 s+='<circle cx="25" cy="68" r="6" fill="#ff8fb3" opacity=".6"/><circle cx="75" cy="68" r="6" fill="#ff8fb3" opacity=".6"/>';
 if(A.x==='chick')s+='<polygon points="42,64 58,64 50,76" fill="#ff9f1c"/>';
 else if(A.x==='pig')s+='<ellipse cx="50" cy="70" rx="15" ry="11" fill="#ff86a4"/><circle cx="44" cy="70" r="2.5" fill="#d9577a"/><circle cx="56" cy="70" r="2.5" fill="#d9577a"/>';
 else if(A.x==='koala')s+='<ellipse cx="50" cy="66" rx="11" ry="15" fill="'+A.n+'"/>';
 else s+='<ellipse cx="50" cy="67" rx="'+(A.x==='frog'?4:6)+'" ry="4.5" fill="'+A.n+'"/>';
 if(A.x!=='pig'&&A.x!=='chick'&&A.x!=='koala')s+='<path d="M42 77q8 8 16 0" stroke="#5a3a2a" stroke-width="3" fill="none" stroke-linecap="round"/>';
 if(A.x==='whisk')s+='<path d="M12 66h16M12 74l15-4M88 66H72M88 74l-15-4" stroke="#7a5230" stroke-width="2" stroke-linecap="round"/>';
 if(A.x==='teeth')s+='<rect x="45" y="77" width="4.5" height="7" rx="1" fill="#fff" stroke="#ccc"/><rect x="50.5" y="77" width="4.5" height="7" rx="1" fill="#fff" stroke="#ccc"/>';
 return s+'</svg>'};
K.item=function(k){
 var m={apple:'<circle cx="50" cy="58" r="34" fill="#ee3b3b"/><circle cx="38" cy="46" r="8" fill="#fff" opacity=".35"/><path d="M50 26q2-14 12-16" stroke="#6b4a1f" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="62" cy="22" rx="12" ry="6" fill="#4fbf55" transform="rotate(-25 62 22)"/>',
 star:'<polygon points="50,6 63,37 96,39 70,60 79,93 50,75 21,93 30,60 4,39 37,37" fill="#ffc21f" stroke="#e08a00" stroke-width="4" stroke-linejoin="round"/>',
 balloon:'<ellipse cx="50" cy="42" rx="30" ry="36" fill="#3a9bff"/><ellipse cx="38" cy="30" rx="7" ry="11" fill="#fff" opacity=".4"/><polygon points="45,78 55,78 50,86" fill="#3a9bff"/><path d="M50 86q-8 6 0 12t0 6" stroke="#666" stroke-width="3" fill="none"/>',
 flower:'<g fill="#ff6fa8"><circle cx="50" cy="24" r="17"/><circle cx="76" cy="44" r="17"/><circle cx="66" cy="74" r="17"/><circle cx="34" cy="74" r="17"/><circle cx="24" cy="44" r="17"/></g><circle cx="50" cy="52" r="15" fill="#ffd93b"/>',
 duck:'<ellipse cx="50" cy="66" rx="34" ry="26" fill="#ffd93b"/><circle cx="60" cy="34" r="22" fill="#ffd93b"/><polygon points="78,36 96,42 78,48" fill="#ff9f1c"/><circle cx="64" cy="30" r="4" fill="#222"/>'};
 return '<svg class="it" viewBox="0 0 100 100">'+m[k]+'</svg>'};
K.ITEMS=['apple','star','balloon','flower','duck'];
K.COLORS=[{n:'الأحمر',c:'#ee3b3b'},{n:'الأزرق',c:'#2d8cff'},{n:'الأخضر',c:'#34b84a'},{n:'الأصفر',c:'#ffd21f'},{n:'البرتقالي',c:'#ff8c1a'},{n:'البنفسجي',c:'#9b4dde'},{n:'الوردي',c:'#ff6fa8'}];
K.SHAPES=[{n:'الدائرة',k:'circle'},{n:'المربع',k:'square'},{n:'المثلث',k:'triangle'},{n:'النجمة',k:'star'},{n:'القلب',k:'heart'},{n:'المعيّن',k:'diamond'},{n:'المستطيل',k:'rect'}];
var SP=(function(){var p=[];for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,r=i%2?19:46;p.push((50+Math.cos(a)*r).toFixed(1)+','+(54+Math.sin(a)*r).toFixed(1))}return p.join(' ')})();
var shape=K.shape=function(k,c){var b,st=' stroke="rgba(0,0,0,.18)" stroke-width="4" stroke-linejoin="round"';
 if(k==='circle')b='<circle cx="50" cy="50" r="42" fill="'+c+'"'+st+'/><ellipse cx="36" cy="34" rx="9" ry="6" fill="#fff" opacity=".4" transform="rotate(-35 36 34)"/>';
 else if(k==='square')b='<rect x="12" y="12" width="76" height="76" rx="10" fill="'+c+'"'+st+'/><rect x="20" y="20" width="22" height="9" rx="4" fill="#fff" opacity=".4"/>';
 else if(k==='triangle')b='<polygon points="50,9 93,87 7,87" fill="'+c+'"'+st+'/><ellipse cx="42" cy="46" rx="5" ry="9" fill="#fff" opacity=".4" transform="rotate(25 42 46)"/>';
 else if(k==='star')b='<polygon points="'+SP+'" fill="'+c+'"'+st+'/>';
 else if(k==='heart')b='<path d="M50 88C10 58 6 30 24 18c12-8 22-2 26 8 4-10 14-16 26-8 18 12 14 40-26 70z" fill="'+c+'"'+st+'/><ellipse cx="30" cy="30" rx="7" ry="5" fill="#fff" opacity=".4" transform="rotate(-30 30 30)"/>';
 else if(k==='diamond')b='<polygon points="50,5 93,50 50,95 7,50" fill="'+c+'"'+st+'/>';
 else b='<rect x="5" y="26" width="90" height="48" rx="10" fill="'+c+'"'+st+'/><rect x="13" y="33" width="24" height="8" rx="4" fill="#fff" opacity=".4"/>';
 return '<svg viewBox="0 0 100 100">'+b+'</svg>'};
var lockSvg=function(){return '<svg class="lk" viewBox="0 0 40 44"><rect x="6" y="18" width="28" height="22" rx="5" fill="#fff"/><path d="M12 18v-5a8 8 0 0 1 16 0v5" stroke="#fff" stroke-width="4" fill="none"/><circle cx="20" cy="28" r="3" fill="#8e88a6"/></svg>'};
var ico=K.ico=function(t){
 if(t==='sound')return '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path d="M15 8a5 5 0 0 1 0 8M17.5 5.5a9 9 0 0 1 0 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
 if(t==='music')return '<svg viewBox="0 0 24 24"><path d="M9 18V6l11-2v12" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="3" fill="currentColor"/><circle cx="17.5" cy="16" r="3" fill="currentColor"/></svg>';
 if(t==='back')return '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 if(t==='install')return '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 20h14" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 return ''};

// ---------- audio
var AC=null,master=null,musicG=null;
var ac=K.ac=function(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=1;master.connect(AC.destination);musicG=AC.createGain();musicG.gain.value=S.music?1:0;musicG.connect(AC.destination)}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC};
var tone=K.tone=function(f,d,type,vol,delay,slide,dest){var a=ac();if(!a)return;if(!dest&&!S.sfx)return;var t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.18,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+d+.05)};
K.sOk=function(){tone(660,.14,'triangle',.22);tone(880,.14,'triangle',.22,.09);tone(1320,.26,'triangle',.2,.18)};
K.sBad=function(){tone(240,.25,'sine',.2,0,150)};
K.sTap=function(){tone(560,.07,'triangle',.14)};
K.sPop=function(){tone(1000,.09,'square',.07,0,320);tone(1500,.07,'sine',.08,.03)};
K.sWhoosh=function(){tone(300,.25,'sine',.08,0,900)};
K.sWin=function(){[523,659,784,1047,1319].forEach(function(f,i){tone(f,.3,'triangle',.22,i*.12)});tone(1568,.5,'sine',.15,.7)};
K.sCoin=function(){tone(988,.08,'square',.09);tone(1319,.22,'square',.09,.07)};
K.sJump=function(){tone(300,.18,'square',.07,0,720)};
K.sStomp=function(){tone(200,.12,'square',.14,0,90);tone(520,.1,'triangle',.12,.05)};
K.sHurt=function(){tone(420,.3,'sawtooth',.14,0,110)};
K.sFail=function(){[392,330,262,196].forEach(function(f,i){tone(f,.3,'triangle',.2,i*.2)})};
K.sClear=function(){var n=[523,523,523,659,784,659,784,1047];n.forEach(function(f,i){tone(f,i<7?.14:.5,'square',.1,i*.13);tone(f/2,i<7?.14:.5,'triangle',.12,i*.13)})};
var NOTE=function(m){return 440*Math.pow(2,(m-69)/12)};
var CH=[[48,[60,64,67,72]],[45,[57,60,64,69]],[41,[53,57,60,65]],[43,[55,59,62,67]]],PENT=[72,74,76,79,81,84,79,76];
var mStep=0,mNext=0,mTimer=0,BEAT=.3;
function mtone(f,t,d,type,v){if(!musicG)return;var o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(musicG);o.start(t);o.stop(t+d+.05)}
function mTick(){
 if(!AC||AC.state!=='running')return;
 if(mNext<AC.currentTime)mNext=AC.currentTime+.05;
 while(mNext<AC.currentTime+.4){
  var bar=Math.floor(mStep/8)%4,st=mStep%8,ch=CH[bar];
  if(st===0||st===4)mtone(NOTE(ch[0]),mNext,BEAT*3.6,'triangle',.11);
  mtone(NOTE(ch[1][[0,1,2,3,2,1,2,3][st]]),mNext,BEAT*1.5,'sine',.045);
  if(st%2===0&&Math.random()<.65){var n=PENT[(mStep*3+rnd(3))%PENT.length];mtone(NOTE(n),mNext,BEAT*1.8,'triangle',.04)}
  mNext+=BEAT;mStep++}
}
K.musicStart=function(){if(!ac())return;if(!mTimer){mNext=AC.currentTime+.1;mTimer=setInterval(mTick,120)}if(musicG)musicG.gain.value=S.music?1:0};
K.musicDuck=function(v){if(musicG)musicG.gain.value=S.music?v:0};
document.addEventListener('visibilitychange',function(){if(AC){if(document.hidden)AC.suspend();else AC.resume()}});
K.say=function(t){if(!S.sfx||!window.speechSynthesis)return;try{var vs=speechSynthesis.getVoices(),v=null;for(var i=0;i<vs.length;i++)if(/^ar/i.test(vs[i].lang)){v=vs[i];break}if(!v)return;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=.85;speechSynthesis.speak(u)}catch(e){}};

// ---------- navigation
var timers=[],raf=0,token=0,promptTxt='',cleanup=null;
K.cur=null;
K.token=function(){return token};
K.clearAll=function(){token++;timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raf);raf=0;if(cleanup){try{cleanup()}catch(e){}cleanup=null}K.musicDuck(1);try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}};
K.onClear=function(f){cleanup=f};
K.later=function(f,ms){var t=token;timers.push(setTimeout(function(){if(t===token)f()},ms))};
K.raf=function(f){raf=requestAnimationFrame(f)};
var show=K.show=function(html,cls){app.innerHTML='<div class="scr '+(cls||'')+'">'+html+'</div>';K.sWhoosh()};
K.reg=function(g){K.games.push(g)};
var total=function(id){return prog(id).reduce(function(a,b){return a+b},0)};
function toggles(){return '<div class="settings"><button class="icbtn'+(S.music?'':' off')+'" id="tm">'+ico('music')+'الموسيقى</button><button class="icbtn'+(S.sfx?'':' off')+'" id="ts">'+ico('sound')+'المؤثرات</button><button class="icbtn" id="td">'+(S.arabic?'١٢٣':'123')+'</button><button class="icbtn" id="tl">'+K.t('English','العربية')+'</button></div>'}
function bindToggles(re){
 $('#tm').onclick=function(){S.music=!S.music;K.save();ac();K.musicStart();if(musicG)musicG.gain.value=S.music?1:0;re()};
 $('#ts').onclick=function(){S.sfx=!S.sfx;K.save();ac();K.sTap();re()};
 $('#td').onclick=function(){S.arabic=!S.arabic;K.save();K.sTap();re()};
 $('#tl').onclick=function(){K.sTap();location.href=window.KOTHER||'./'};
}
// install
var deferred=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;var b=$('#inst');if(b)b.style.display=''});
window.addEventListener('appinstalled',function(){deferred=null;var b=$('#inst');if(b)b.style.display='none'});
function standalone(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone===true}
K.installHelp=function(){
 var m=document.createElement('div');m.className='modal';
 m.innerHTML='<div class="mbox"><h3>تثبيت اللعبة على هاتفك</h3>'+
 '<h4>آيفون (Safari)</h4><ol><li>افتح رابط اللعبة في متصفح <b>Safari</b></li><li>اضغط زر المشاركة <b>⬆</b> أسفل الشاشة</li><li>اختر <b>إضافة إلى الشاشة الرئيسية</b></li><li>اضغط <b>إضافة</b></li></ol>'+
 '<h4>أندرويد (Chrome)</h4><ol><li>افتح رابط اللعبة في متصفح <b>Chrome</b></li><li>اضغط زر <b>ثبّت التطبيق</b> هنا، أو النقاط الثلاث <b>⋮</b></li><li>اختر <b>تثبيت التطبيق</b> أو <b>إضافة إلى الشاشة الرئيسية</b></li></ol>'+
 '<p style="font-size:16px;font-weight:800;margin:10px 0 0">افتح اللعبة مرة واحدة والإنترنت يعمل، وبعدها تلعب بدون إنترنت.</p>'+
 '<button class="bigbtn" id="mc">حسنًا</button></div>';
 document.body.appendChild(m);$('#mc',m).onclick=function(){m.remove()};m.onclick=function(e){if(e.target===m)m.remove()}};
K.doInstall=function(){
 if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null;var b=$('#inst');if(b)b.style.display='none'})}
 else K.installHelp()};
function installBtn(){return standalone()?'':'<button class="instbtn" id="inst">'+ico('install')+'ثبّت التطبيق</button>'}
function bindInstall(){var b=$('#inst');if(b)b.onclick=function(){K.sTap();K.doInstall()}}
K.startScreen=function(){
 K.clearAll();K.cur=null;K.theme('');
 var fl='';[['circle','#ee3b3b',6,20],['star','#ffd21f',80,12],['triangle','#2d8cff',10,60],['heart','#ff6fa8',84,56],['diamond','#9b4dde',44,6]].forEach(function(s,i){fl+='<div class="floatshape" style="left:'+s[2]+'%;top:'+s[3]+'%;animation-delay:-'+i+'s">'+shape(s[0],s[1])+'</div>'});
 show(fl+'<div class="logo"><div class="l1">ألعاب الذكاء</div><div class="l2">للصغار</div></div><div class="owlbig wave">'+owl()+'</div><div style="text-align:center;width:100%"><button class="playbtn" id="go">ابدأ</button><br>'+installBtn()+'<div class="tag">'+N(K.games.length)+' ألعاب · لعمر ٤ إلى ٨ سنوات</div>'+toggles()+'</div>','start');
 $('#go').onclick=function(){ac();K.musicStart();K.sTap();K.homeScreen()};
 bindToggles(K.startScreen);bindInstall();
};
K.homeScreen=function(){
 K.clearAll();K.cur=null;K.theme('');
 var tot=0,h='<div class="top"><button class="icbtn" id="back">'+ico('back')+'</button><div class="chip">اختر لعبتك</div><span style="width:54px"></span></div><div class="hello"><div class="o">'+owl()+'</div><div class="say" id="hsay">مرحبًا يا بطل! أنا بوبو. اختر لعبة!</div></div><div class="wl" id="wl">';
 K.CATS.forEach(function(c){var gs=K.games.filter(function(g){return (g.cat||K.catOf[g.id])===c.id});if(!gs.length)return;h+='<h3 class="cat">'+c.n+'</h3><div class="worlds">';gs.forEach(function(g,i){var t=total(g.id);tot+=t;h+='<button class="world pin" data-g="'+g.id+'" style="background:'+g.col+';--i:'+Math.min(i,8)+'"><div class="ic">'+g.icon()+'</div><b>'+g.name+'</b><div class="bar"><i style="width:'+Math.round(t/15*100)+'%"></i></div><small>'+starSvg(true)+N(t)+' / '+N(15)+'</small></button>'});h+='</div>'});
 h+='</div>';show(h);
 $('#hsay').textContent='مجموع نجومك: '+N(tot)+' من '+N(K.games.length*15)+'. اختر لعبة!';
 $('#back').onclick=function(){K.sTap();K.startScreen()};
 app.querySelectorAll('.world').forEach(function(b){b.onclick=function(){ac();K.musicStart();K.sTap();K.mapScreen(b.getAttribute('data-g'))}});
};
K.gameOf=function(id){return K.games.filter(function(g){return g.id===id})[0]};
var NODES=[[28,86],[72,68],[28,50],[72,32],[42,14]];
K.mapScreen=function(id){
 K.clearAll();K.cur=null;var g=K.gameOf(id),p=prog(id);K.theme(g.theme||'purple');
 var curL=0,i;for(i=0;i<5;i++){if(p[i]===0){curL=i;break}curL=4}
 var d='M'+NODES[0][0]+' '+NODES[0][1];
 for(i=1;i<5;i++){var a=NODES[i-1],b=NODES[i],my=(a[1]+b[1])/2;d+=' C'+a[0]+' '+my+' '+b[0]+' '+my+' '+b[0]+' '+b[1]}
 var h='<div class="top"><button class="icbtn" id="back">'+ico('back')+'</button><div class="chip">'+g.name+'</div><span style="width:54px"></span></div><div class="map" id="map"><svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="'+d+'" stroke="rgba(255,255,255,.9)" stroke-dasharray="1 3.4" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke" style="stroke-width:9px"/></svg>';
 h+='<div class="flag pin" style="left:'+(NODES[4][0]+22)+'%;top:'+(NODES[4][1]-6)+'%;--i:6"><svg viewBox="0 0 100 100"><rect x="14" y="52" width="72" height="38" rx="8" fill="#b9733a"/><rect x="14" y="52" width="72" height="14" rx="6" fill="#d98f4a"/><rect x="44" y="60" width="12" height="14" rx="3" fill="#ffd21f"/><polygon points="50,6 56,22 74,24 60,34 64,52 50,42 36,52 40,34 26,24 44,22" fill="#ffc21f" stroke="#e08a00" stroke-width="2"/></svg></div>';
 for(i=0;i<5;i++){var open=i===0||p[i-1]>0,st='';for(var s=0;s<3;s++)st+=starSvg(s<p[i]);
  h+='<button class="node pin'+(open?'':' lock')+(i===curL&&open?' cur':'')+'" data-l="'+i+'" style="left:'+NODES[i][0]+'%;top:'+NODES[i][1]+'%;background:'+g.main+';--i:'+i+'">'+(open?N(i+1)+'<span class="st">'+st+'</span>':lockSvg())+'</button>'}
 h+='<div class="mapowl wave" style="left:'+NODES[curL][0]+'%;top:'+NODES[curL][1]+'%">'+owl()+'</div></div>';
 show(h);
 $('#back').onclick=function(){K.sTap();K.homeScreen()};
 app.querySelectorAll('.node').forEach(function(b){b.onclick=function(){var l=+b.getAttribute('data-l');if(b.classList.contains('lock')){K.sBad();return}ac();K.sTap();K.play(id,l)}});
};
var PRAISE=['أحسنت!','ممتاز!','رائع!','برافو!','أنت ذكي!'],TRY=['حاول مرة أخرى','كدت تصل!','لا بأس، جرّب غيره'];
K.frame=function(id,l,prompt){
 var g=K.gameOf(id);K.theme(g.theme||'purple');promptTxt=prompt;
 show('<div class="top"><button class="icbtn" id="back">'+ico('back')+'</button><div class="chip">'+g.name+' · '+N(l+1)+'</div><button class="icbtn" id="rep">'+ico('sound')+'</button></div><div class="pbar"><i id="pg"></i></div><div class="ask" id="ask"><div class="o" id="ow">'+owl()+'</div><div class="say" id="say">'+prompt+'</div></div><div class="stage" id="stage"></div>');
 $('#back').onclick=function(){K.sTap();K.mapScreen(id)};
 $('#rep').onclick=function(){ac();K.say($('#say').textContent)};
};
K.setPrompt=function(t){promptTxt=t;var e=$('#say');if(e)e.innerHTML=t};
K.react=function(ok){var w=$('#ow'),s=$('#say');if(!w)return;w.className='o '+(ok?'happy':'sad');s.textContent=ok?pick(PRAISE):pick(TRY);K.later(function(){w.className='o';s.innerHTML=promptTxt},1200)};
K.setProg=function(f){var e=$('#pg');if(e)e.style.width=Math.round(f*100)+'%'};
K.play=function(id,l){K.clearAll();K.cur={id:id,l:l};K.gameOf(id).run(id,l)};
K.finish=function(id,l,stars,opts){
 K.clearAll();var p=prog(id);if(stars>p[l]){p[l]=stars;K.save()}
 var st='',i;for(i=0;i<3;i++)st+=starSvg(i<stars).replace('<svg ','<svg style="animation-delay:'+(.2+i*.3)+'s;" ');
 var msg=stars===3?'ممتاز! أنت بطل!':stars===2?'أحسنت! عمل رائع':'جيد! جرّب مرة أخرى لتجمع نجومًا أكثر';
 var extra=(opts&&opts.note)?'<p style="font-size:18px">'+opts.note+'</p>':'';
 var h='<div class="res"><div class="o happy">'+owl()+'</div><div class="st">'+st+'</div><h2>أحسنت!</h2><p>'+msg+'</p>'+extra;
 if(l<4)h+='<button class="bigbtn" id="nx">المستوى التالي</button>';
 h+='<button class="bigbtn b2" id="ag">العب مرة أخرى</button><button class="bigbtn b3" id="hm">الخريطة</button></div>';
 show(h);if(!(opts&&opts.quiet))K.sWin();
 var cols=['#ff6fa8','#ffd21f','#2d8cff','#34b84a','#ff8c1a','#9b4dde'];
 for(i=0;i<26;i++){var c=document.createElement('div');c.className='cf';c.style.cssText='left:'+rnd(96)+'%;background:'+pick(cols)+';animation-delay:'+(Math.random()*1.4)+'s;border-radius:'+(rnd(2)?'50%':'3px');document.body.appendChild(c);(function(c){setTimeout(function(){c.remove()},4500)})(c)}
 if(l<4)$('#nx').onclick=function(){K.sTap();K.play(id,l+1)};
 $('#ag').onclick=function(){K.sTap();K.play(id,l)};$('#hm').onclick=function(){K.sTap();K.mapScreen(id)};
 K.say('أحسنت');
};
K.opts=function(correct,pool){var o=[correct],i=0;pool=K.shuffle(pool);while(o.length<3&&i<pool.length){if(o.indexOf(pool[i])<0)o.push(pool[i]);i++}return K.shuffle(o)};
// generic question-game engine: gen(l) -> {p,v,o:[{h,ok,s}]}
K.qEngine=function(id,l,gen,count){
 var total=count||8,qi=0,mistakes=0;
 K.frame(id,l,'');
 function next(){
  var q=gen(l);K.setProg(qi/total);
  K.setPrompt(q.p);K.say(q.p);
  var cls=q.o.length>3?'opts c2':'opts';
  $('#stage').innerHTML=(q.v?'<div class="vis">'+q.v+'</div>':'')+'<div class="'+cls+'" id="op"></div>';
  var lock=false;
  q.o.forEach(function(o,i){var b=document.createElement('button');b.className='opt';b.style.setProperty('--i',i);b.innerHTML=o.h;b.setAttribute('data-ok',o.ok?'1':'0');
   b.onclick=function(){if(lock||b.classList.contains('bad'))return;
    if(o.ok){lock=true;b.classList.add('ok');K.sOk();K.react(true);qi++;K.setProg(qi/total);K.later(function(){qi>=total?K.finish(id,l,mistakes<=1?3:mistakes<=4?2:1):next()},900)}
    else{mistakes++;b.classList.add('bad');K.sBad();K.react(false)}};
   $('#op').appendChild(b)});
 }
 next();
};
K.boot=function(){buildBg();K.startScreen();var sp=$('#splash');setTimeout(function(){sp.classList.add('hide')},1200);setTimeout(function(){sp.remove()},1900);if(window.speechSynthesis){try{speechSynthesis.getVoices()}catch(e){}}};
document.querySelector('.sp-o').innerHTML=owl();
})();
