(function(){
var K=window.K,$=K.$;
var R=12,GRAV=38,JUMPV=15.4,RUN=5.4;
var PAL=[
 {n:'المرج',s1:'#6ecbff',s2:'#d8f4ff',hill:'#8fe07a',hill2:'#6fcf62',grass:'#58c24a',dirt:'#b8794a',dirt2:'#a2653b',slime:'#9a5cf0'},
 {n:'الصحراء',s1:'#ff9a5c',s2:'#ffe3a0',hill:'#f5c26b',hill2:'#e8a850',grass:'#e9b04d',dirt:'#c98a4b',dirt2:'#b3733a',slime:'#e0457b'},
 {n:'الجليد',s1:'#8fc8ff',s2:'#f0fbff',hill:'#dff3ff',hill2:'#bfe3fa',grass:'#e8f8ff',dirt:'#7fb3d9',dirt2:'#6a9cc4',slime:'#2fb7c9'},
 {n:'الليل',s1:'#251c5c',s2:'#6a55c9',hill:'#43358f',hill2:'#35297a',grass:'#5fcf8a',dirt:'#4a3a7a',dirt2:'#3d2f68',slime:'#ff8a3d'},
 {n:'قلعة الزعيم',s1:'#4a1530',s2:'#c23a4a',hill:'#6a2038',hill2:'#521a2e',grass:'#e0603a',dirt:'#5a2a38',dirt2:'#4a2030',slime:'#37d27a'}];
var WIDTHS=[96,112,128,144,110];
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function buildLevel(l){
 var r=rng(l*7919+13),W=WIDTHS[l],tiles=[],i,x,y;
 for(y=0;y<R;y++){tiles.push(new Array(W).fill(0))}
 var coins=[],enemies=[],deco=[],hearts=[],checkpoint=Math.floor(W/2),boss=null,gt=R-3,goalX=W-6,arenaX=-1;
 function ground(x0,x1,top){for(var xx=x0;xx<x1;xx++)for(var yy=top;yy<R;yy++)tiles[yy][xx]=1}
 function spikes(x0,x1,top){for(var xx=x0;xx<x1;xx++)tiles[top-1][xx]=3}
 function coinRow(x0,n,yy){for(var k=0;k<n;k++)coins.push({x:x0+k+.5,y:yy+.5,got:false})}
 function slime(x0,x1,top,spiky){var sp=1.1+l*.28+r()*.6;enemies.push({type:spiky?'spiny':'slime',x:(x0+x1)/2,y:top-.8,w:.9,h:.8,vx:(r()<.5?-1:1)*sp,sp:sp,min:x0,max:x1,alive:true,t:r()*5,dead:0})}
 var last=Math.floor(W-14);
 x=0;ground(0,9,gt);x=9;
 var cpDone=false;
 var bossLevel=l===4;
 if(bossLevel)last=W-30;
 while(x<last){
  if(!cpDone&&x>=checkpoint){ground(x,x+6,gt);checkpoint=x+3;cpDone=true;x+=6;continue}
  var roll=r(),gmax=l<1?2:l<2?3:3;
  if(roll<.28){ // flat with enemy
   var len=5+Math.floor(r()*4);ground(x,x+len,gt);
   if(r()<.45+l*.1){slime(x+1,x+len-1,gt,l>=2&&r()<.35)}
   if(r()<.7)coinRow(x+1,Math.min(4,len-2),gt-2);
   if(r()<.25){var dx=x+1+Math.floor(r()*(len-2));deco.push({x:dx+.5,y:gt,k:r()<.5?'bush':'tree'})}
   x+=len}
  else if(roll<.5){ // gap
   var gl=2+(r()<.5+l*.1?1:0);gl=Math.min(gl,gmax);if(l===0)gl=2;
   for(var xx=x;xx<x+gl;xx++);
   coins.push({x:x+gl/2,y:gt-2.4,got:false},{x:x+gl/2-.9,y:gt-1.7,got:false},{x:x+gl/2+.9,y:gt-1.7,got:false});
   x+=gl;var land=4+Math.floor(r()*3);ground(x,x+land,gt);x+=land}
  else if(roll<.66){ // step up and down
   var sh=1+(r()<.4?1:0),sl=4;ground(x,x+2,gt);ground(x+2,x+2+sl,gt-sh);ground(x+2+sl,x+4+sl,gt);
   coinRow(x+2,sl,gt-sh-2);if(r()<.5)slime(x+2,x+2+sl,gt-sh,false);x+=4+sl}
  else if(roll<.84){ // floating platforms over ground
   var pl=5+Math.floor(r()*3);ground(x,x+pl+2,gt);
   var py=gt-3-(r()<.4?1:0);for(var q=x+1;q<x+1+Math.min(4,pl-1);q++)tiles[py][q]=2;
   coinRow(x+1,Math.min(4,pl-1),py-1);
   if(l>=1&&r()<.5)slime(x+1,x+pl+1,gt,false);
   x+=pl+2}
  else if(l>=2){ // spikes
   var sl2=1+(r()<.4?1:0);ground(x,x+3,gt);ground(x+3,x+3+sl2,gt);spikes(x+3,x+3+sl2,gt);ground(x+3+sl2,x+6+sl2,gt);
   coinRow(x+2,sl2+2,gt-3);x+=6+sl2}
  else{var len2=4;ground(x,x+len2,gt);coinRow(x+1,2,gt-1);x+=len2}
  if(!hearts.length&&x>W*.3&&r()<.3)hearts.push({x:x-2.5,y:gt-2.5,got:false});
 }
 if(!hearts.length)hearts.push({x:W*.4,y:gt-2.5,got:false});
 // make sure ground under heart exists
 if(bossLevel){ground(x,W,gt);arenaX=W-24;
  boss={x:W-8,y:gt-3,w:3,h:2.6,vx:-2.2,vy:0,hp:3,inv:0,alive:true,t:0,dead:0}}
 else{ground(x,W,gt)}
 if(!bossLevel)goalX=W-6;else goalX=W-3;
 return {W:W,tiles:tiles,coins:coins,enemies:enemies,deco:deco,hearts:hearts,checkpoint:checkpoint,goalX:goalX,gt:gt,boss:boss,arenaX:arenaX,pal:PAL[l],l:l}
}

K.reg({id:'platformer',name:'المغامر',theme:'orange',main:'#ff8a1f',col:'linear-gradient(160deg,#ff9a4d,#ff5e3a)',
 icon:function(){return '<div style="position:absolute;inset:0"><svg viewBox="0 0 96 76" style="width:100%;height:100%"><rect x="0" y="58" width="96" height="18" rx="6" fill="#58c24a"/><rect x="0" y="66" width="96" height="10" fill="#b8794a"/><circle cx="30" cy="40" r="17" fill="#ff8a3d" stroke="rgba(0,0,0,.2)" stroke-width="2"/><polygon points="19,28 20,12 32,24" fill="#ff8a3d"/><polygon points="41,28 40,12 28,24" fill="#ff8a3d"/><ellipse cx="30" cy="46" rx="10" ry="8" fill="#ffe6c9"/><circle cx="24" cy="36" r="4" fill="#fff"/><circle cx="36" cy="36" r="4" fill="#fff"/><circle cx="25" cy="37" r="2" fill="#222"/><circle cx="37" cy="37" r="2" fill="#222"/><path d="M62 58a12 9 0 0 1 24 0z" fill="#9a5cf0"/><circle cx="70" cy="52" r="2.5" fill="#fff"/><circle cx="78" cy="52" r="2.5" fill="#fff"/><circle cx="62" cy="14" r="6" fill="#ffc21f" stroke="#e08a00" stroke-width="2"/><circle cx="76" cy="24" r="6" fill="#ffc21f" stroke="#e08a00" stroke-width="2"/></svg></div>'},
 run:run});

var cameFromClear=false;
function run(id,l){
 K.theme('orange');
 var pal=PAL[l],lv=buildLevel(l);
 var h='<canvas id="pc" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none"></canvas>'+
  '<div class="top" style="position:absolute;top:calc(8px + env(safe-area-inset-top));left:12px;right:12px;pointer-events:none"><button class="icbtn" id="back" style="pointer-events:auto">'+K.ico('back')+'</button><div class="chip" id="hud" style="display:flex;justify-content:center;gap:16px;font-size:24px;direction:rtl"></div><span style="width:54px"></span></div>'+
  '<div id="banner" style="position:absolute;top:30%;left:0;right:0;text-align:center;font-size:44px;font-weight:900;color:#fff;-webkit-text-stroke:2px #5a2ec7;paint-order:stroke fill;text-shadow:0 5px 0 #4a22b0;pointer-events:none;transition:opacity .6s,transform .6s">المستوى '+K.N(l+1)+'<div style="font-size:26px;margin-top:6px">'+pal.n+'</div></div>'+
  '<div id="ctl" style="position:absolute;left:0;right:0;bottom:calc(10px + env(safe-area-inset-bottom));display:flex;justify-content:space-between;padding:0 14px;pointer-events:none;direction:ltr">'+
  '<div style="display:flex;gap:12px"><button class="cb" id="bl" style="pointer-events:auto">◀</button><button class="cb" id="br" style="pointer-events:auto">▶</button></div>'+
  '<button class="cb jb" id="bj" style="pointer-events:auto">قفز</button></div>'+
  '<div id="ovl" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:12px;background:rgba(40,20,80,.55)"></div>';
 K.show(h);
 var scr=document.querySelector('.scr');scr.style.padding='0';
 var st=document.createElement('style');st.textContent='.cb{width:86px;height:86px;border-radius:50%;border:0;font:inherit;font-size:34px;font-weight:900;color:#fff;background:rgba(40,20,90,.55);box-shadow:0 6px 0 rgba(0,0,0,.25),inset 0 0 0 4px rgba(255,255,255,.5);touch-action:none}.cb.on{background:rgba(255,160,40,.85);transform:translateY(4px)}.jb{width:104px;height:104px;font-size:26px;background:rgba(30,170,90,.75)}.jb.on{background:rgba(255,160,40,.9)}';
 scr.appendChild(st);
 var cv=$('#pc'),ctx=cv.getContext('2d'),W,H,T,wx0,wy0,dpr;
 function size(){dpr=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  var portrait=H>W;T=portrait?Math.min((H-130)/R,W/9):H/R;wy0=portrait?(H-130)-T*R:H-T*R;if(portrait&&wy0<60)wy0=60;if(!portrait){T=Math.min(T,H/R)}}
 size();var onR=function(){size()};window.addEventListener('resize',onR);
 var keys={l:0,r:0,j:0},ctl={l:0,r:0,j:0};
 function press(el,k){var on=function(e){e.preventDefault();ctl[k]=1;el.classList.add('on');K.ac()},off=function(e){e.preventDefault();ctl[k]=0;el.classList.remove('on')};el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('pointerleave',off);el.addEventListener('contextmenu',function(e){e.preventDefault()})}
 press($('#bl'),'l');press($('#br'),'r');press($('#bj'),'j');
 var kd=function(e){var k=e.key;if(k==='ArrowLeft'||k==='a'||k==='A')keys.l=1;else if(k==='ArrowRight'||k==='d'||k==='D')keys.r=1;else if(k==='ArrowUp'||k==='w'||k==='W'||k===' ')keys.j=1;else return;e.preventDefault()};
 var ku=function(e){var k=e.key;if(k==='ArrowLeft'||k==='a'||k==='A')keys.l=0;else if(k==='ArrowRight'||k==='d'||k==='D')keys.r=0;else if(k==='ArrowUp'||k==='w'||k==='W'||k===' ')keys.j=0};
 window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);
 K.onClear(function(){window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('resize',onR);K.cur=null});
 $('#back').onclick=function(){K.sTap();K.mapScreen(id)};
 // state
 var hero={x:2,y:lv.gt-1,w:.7,h:.92,vx:0,vy:0,on:false,face:1,inv:0,coy:0,jb:0,run:0,sq:0},hp=3,coinsGot=0,coinTotal=lv.coins.length,state='play',cam=0,time=0,cp={x:2,y:lv.gt-1.2},bossOn=false,parts=[],floats=[],clearT=0,pickN=0,wasJ=0,goalOn=!lv.boss;
 hero.y=lv.gt-hero.h-.01;
 function hud(){var s='',i;for(i=0;i<3;i++)s+='<span style="color:'+(i<hp?'#ff5a7a':'#8a7fb0')+';text-shadow:0 2px 0 rgba(0,0,0,.3)">♥</span>';s+='<span style="color:#ffe45c">● '+K.N(coinsGot)+'</span>';$('#hud').innerHTML=s}
 hud();
 if(cameFromClear&&l>0){K.voice('clear2');cameFromClear=false}
 K.later(function(){var b=$('#banner');if(b){b.style.opacity=0;b.style.transform='translateY(-20px)'}},1400);
 K.musicDuck(.55);
 function tileAt(x,y){if(x<0||x>=lv.W)return 1;if(y<0)return 0;if(y>=R)return 0;return lv.tiles[y][x]}
 function solidBox(b,oneWayFrom){ // type1 overlap
  var x0=Math.floor(b.x),x1=Math.floor(b.x+b.w-1e-6),y0=Math.floor(b.y),y1=Math.floor(b.y+b.h-1e-6);
  for(var yy=y0;yy<=y1;yy++)for(var xx=x0;xx<=x1;xx++)if(tileAt(xx,yy)===1)return true;return false}
 function move(b,dt){
  b.x+=b.vx*dt;
  if(solidBox(b)){if(b.vx>0)b.x=Math.floor(b.x+b.w)-b.w-1e-4;else if(b.vx<0)b.x=Math.floor(b.x)+1+1e-4;b.hitX=true}else b.hitX=false;
  if(b.x<0){b.x=0;b.hitX=true}
  var prev=b.y+b.h;b.y+=b.vy*dt;b.on=false;
  if(b.vy>=0){var x0=Math.floor(b.x+.02),x1=Math.floor(b.x+b.w-.02),yy=Math.floor(b.y+b.h);
   for(var xx=x0;xx<=x1;xx++){var t=tileAt(xx,yy);if(t===1||(t===2&&prev<=yy+.02)){b.y=yy-b.h-1e-4;b.vy=0;b.on=true;break}}}
  else if(solidBox(b)){b.y=Math.floor(b.y)+1+1e-4;b.vy=0}
 }
 function burst(x,y,col,n){for(var i=0;i<(n||10);i++){var a=Math.random()*6.28,s=2+Math.random()*5;parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,l:.7,c:col})}}
 function flo(x,y,t,c){floats.push({x:x,y:y,t:t,c:c,l:.9})}
 function hurt(){
  if(hero.inv>0||state!=='play')return;
  hp--;hud();K.sHurt();hero.inv=1.8;hero.vy=-9;hero.vx=-hero.face*5;burst(hero.x+.35,hero.y+.4,'#ff5a7a',12);
  if(navigator.vibrate)navigator.vibrate(80);
  if(hp<=0){lose()}
 }
 function respawn(){hero.x=cp.x;hero.y=cp.y-hero.h;hero.vx=0;hero.vy=0;hero.inv=2}
 function lose(){state='dead';K.sFail();K.voice('fail1');K.musicDuck(.2);
  var o=$('#ovl');o.style.display='flex';o.innerHTML='<div style="font-size:44px;font-weight:900;color:#fff;text-shadow:0 4px 0 rgba(0,0,0,.35)">حاول مرة أخرى!</div><button class="bigbtn" id="rt">إعادة المحاولة</button><button class="bigbtn b3" id="mp">الخريطة</button>';
  $('#rt').onclick=function(){K.sTap();K.play(id,l)};$('#mp').onclick=function(){K.sTap();K.mapScreen(id)}}
 function win(){
  if(state!=='play')return;state='clear';clearT=0;K.sClear();K.voice(l===4?'win1':'clear1');burst(hero.x+.35,hero.y,'#ffd21f',24);
  var stars=hp>=3?3:hp===2?2:1;if(coinsGot<coinTotal*.4&&stars>1)stars--;
  K.later(function(){if(l<4)cameFromClear=true;K.finish(id,l,stars,{quiet:true,note:'العملات: '+K.N(coinsGot)+' / '+K.N(coinTotal)})},2200)}
 function pickup(){pickN++;if(pickN%5===0)K.voice(pickN%10===0?'pick2':'pick1')}
 var last=performance.now(),myT=K.token();
 function step(dt){
  time+=dt;
  var ax=((keys.l||ctl.l)?-1:0)+((keys.r||ctl.r)?1:0),jh=keys.j||ctl.j;
  if(state==='play'){
   var tv=ax*RUN;hero.vx+=(tv-hero.vx)*Math.min(1,dt*(ax?14:10));
   if(ax)hero.face=ax;
   if(hero.on)hero.coy=.1;else hero.coy-=dt;
   if(jh&&!wasJ)hero.jb=.12;else hero.jb-=dt;
   if(hero.jb>0&&hero.coy>0){hero.vy=-JUMPV;hero.jb=0;hero.coy=0;hero.on=false;K.sJump();hero.sq=-1}
   if(!jh&&hero.vy<-4)hero.vy*=.55;
   wasJ=jh;
   hero.vy=Math.min(hero.vy+GRAV*dt,22);
   var prevB=hero.y+hero.h;
   move(hero,dt);
   if(hero.on&&hero.sq<0)hero.sq=1;
   hero.sq*=.85;
   hero.run+=Math.abs(hero.vx)*dt*1.6;
   if(hero.inv>0)hero.inv-=dt;
   if(hero.y>R+1.5){hp--;hud();K.sHurt();if(hp<=0){lose()}else respawn()}
   if(hero.x+hero.w/2>lv.checkpoint&&cp.x<lv.checkpoint){cp.x=lv.checkpoint;cp.y=lv.gt-.2;flo(lv.checkpoint,lv.gt-2,'نقطة حفظ','#fff');K.sCoin()}
   // hazards
   var tx=Math.floor(hero.x+hero.w/2),ty=Math.floor(hero.y+hero.h-.2);
   if(tileAt(tx,ty)===3)hurt();
   // coins
   lv.coins.forEach(function(c){if(!c.got&&Math.abs(c.x-(hero.x+hero.w/2))<.65&&Math.abs(c.y-(hero.y+hero.h/2))<.75){c.got=true;coinsGot++;K.sCoin();burst(c.x,c.y,'#ffd21f',6);hud();pickup()}});
   lv.hearts.forEach(function(c){if(!c.got&&Math.abs(c.x-(hero.x+hero.w/2))<.7&&Math.abs(c.y-(hero.y+hero.h/2))<.8){c.got=true;if(hp<3){hp++;hud()}K.voice('pick2');K.sOk();burst(c.x,c.y,'#ff5a7a',12);flo(c.x,c.y-1,'+♥','#ff5a7a')}});
   // enemies
   lv.enemies.forEach(function(e){
    if(!e.alive){e.dead+=dt;return}
    e.t+=dt;e.vx=(e.vx>0?1:-1)*e.sp;e.x+=e.vx*dt;
    var front=Math.floor(e.x+(e.vx>0?e.w:0)),gy=Math.floor(e.y+e.h+.1);
    if(e.x<e.min||e.x+e.w>e.max||tileAt(front,gy)===0||tileAt(front,Math.floor(e.y+e.h/2))===1){e.vx=-e.vx;e.x+=e.vx*dt*2}
    if(Math.abs(e.x+e.w/2-(hero.x+hero.w/2))<(e.w+hero.w)/2&&Math.abs(e.y+e.h/2-(hero.y+hero.h/2))<(e.h+hero.h)/2){
     if(hero.vy>1&&prevB<=e.y+e.h*.55&&e.type==='slime'){e.alive=false;hero.vy=-11;K.sStomp();burst(e.x+e.w/2,e.y+.4,lv.pal.slime,12);flo(e.x,e.y-.5,'+١','#fff');coinsGot++;hud()}
     else hurt()}
   });
   // boss
   var b=lv.boss;
   if(b&&b.alive){
    if(!bossOn&&hero.x>lv.arenaX){bossOn=true;flo(hero.x,lv.gt-4,'الزعيم!','#ffe45c')}
    if(bossOn){
     b.t+=dt;if(b.inv>0)b.inv-=dt;
     b.vy+=GRAV*dt;b.y+=b.vy*dt;if(b.y+b.h>=lv.gt){b.y=lv.gt-b.h;b.vy=0}
     var sp=2.2+(3-b.hp)*.9;b.vx=(b.vx>0?1:-1)*sp;b.x+=b.vx*dt;
     if(b.x<lv.arenaX+1){b.x=lv.arenaX+1;b.vx=Math.abs(b.vx)}if(b.x+b.w>lv.W-1){b.x=lv.W-1-b.w;b.vx=-Math.abs(b.vx)}
     if(b.y+b.h>=lv.gt-.01&&Math.random()<dt*.7)b.vy=-13;
     if(hero.x<lv.arenaX){hero.x=lv.arenaX;hero.vx=0}
     if(Math.abs(b.x+b.w/2-(hero.x+hero.w/2))<(b.w+hero.w)/2-.2&&Math.abs(b.y+b.h/2-(hero.y+hero.h/2))<(b.h+hero.h)/2-.1){
      if(hero.vy>1&&prevB<=b.y+b.h*.4&&b.inv<=0){b.hp--;b.inv=1.2;hero.vy=-13;K.sStomp();burst(b.x+b.w/2,b.y,lv.pal.slime,20);if(b.hp<=0){b.alive=false;burst(b.x+b.w/2,b.y+1,'#ffd21f',40);K.sOk();goalOn=true;flo(b.x,b.y-1,'هزمته!','#ffe45c')}}
      else if(b.inv<=0)hurt()}
    }
   }else if(b&&!b.alive)b.dead+=dt;
   // goal
   if(goalOn&&hero.x+hero.w>lv.goalX&&hero.x<lv.goalX+1.2)win();
   if(hero.x>lv.goalX+3)hero.x=lv.goalX+3;
  }else if(state==='clear'){clearT+=dt;hero.vx*=.9;hero.vy=Math.min(hero.vy+GRAV*dt,22);move(hero,dt);if(hero.on&&clearT%.7<.05)hero.vy=-8}
  else if(state==='dead'){hero.vy+=GRAV*dt;hero.y+=hero.vy*dt;}
  for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=20*dt;p.l-=dt;if(p.l<=0)parts.splice(i,1)}
  for(i=floats.length-1;i>=0;i--){var f=floats[i];f.y-=1.2*dt;f.l-=dt;if(f.l<=0)floats.splice(i,1)}
  var vis=W/T,tgt=hero.x-vis*.4;cam+=(tgt-cam)*Math.min(1,dt*6);cam=Math.max(0,Math.min(lv.W-vis,cam));
 }
 // ---- drawing
 function X(x){return (x-cam)*T}
 function Y(y){return wy0+y*T}
 function hills(){
  ctx.fillStyle=lv.pal.hill2;ctx.beginPath();ctx.moveTo(0,H);for(var x=0;x<=W;x+=10){ctx.lineTo(x,wy0+T*7.2-Math.sin((x+cam*T*.25)/(T*3.2))*T*1.1-Math.sin((x+cam*T*.25)/(T*1.3))*T*.3)}ctx.lineTo(W,H);ctx.fill();
  ctx.fillStyle=lv.pal.hill;ctx.beginPath();ctx.moveTo(0,H);for(x=0;x<=W;x+=10){ctx.lineTo(x,wy0+T*8.2-Math.sin((x+cam*T*.5)/(T*2.4)+2)*T*.9)}ctx.lineTo(W,H);ctx.fill()}
 function clouds(){ctx.fillStyle='rgba(255,255,255,'+(l===3?.18:l===4?.15:.85)+')';for(var i=0;i<6;i++){var cx=((i*T*7.5-cam*T*.15)%(W+T*8)+W+T*8)%(W+T*8)-T*3,cy=wy0+T*(1.4+(i%3)*1.2);ctx.beginPath();ctx.ellipse(cx,cy,T*1.1,T*.4,0,0,6.3);ctx.ellipse(cx-T*.7,cy+T*.1,T*.7,T*.32,0,0,6.3);ctx.ellipse(cx+T*.8,cy+T*.1,T*.8,T*.34,0,0,6.3);ctx.fill()}
  if(l===3){ctx.fillStyle='#fff';for(i=0;i<30;i++){ctx.globalAlpha=.4+.5*Math.abs(Math.sin(time*2+i));ctx.fillRect((i*97.3)%W,(i*53.7)%(wy0+T*6),2,2)}ctx.globalAlpha=1}}
 function drawTiles(){
  var x0=Math.floor(cam)-1,x1=Math.ceil(cam+W/T)+1;
  for(var y=0;y<R;y++)for(var x=Math.max(0,x0);x<Math.min(lv.W,x1);x++){
   var t=lv.tiles[y][x];if(!t)continue;var px=X(x),py=Y(y);
   if(t===1){
    var above=y>0?lv.tiles[y-1][x]:0;
    ctx.fillStyle=lv.pal.dirt;ctx.fillRect(px,py,T+1,T+1);
    ctx.fillStyle=lv.pal.dirt2;ctx.fillRect(px+T*.15,py+T*.35,T*.18,T*.14);ctx.fillRect(px+T*.6,py+T*.65,T*.2,T*.14);
    if(above!==1){ctx.fillStyle=lv.pal.grass;ctx.fillRect(px,py,T+1,T*.3);ctx.beginPath();for(var k=0;k<4;k++){ctx.moveTo(px+k*T*.25,py+T*.28);ctx.lineTo(px+k*T*.25+T*.125,py+T*.45);ctx.lineTo(px+(k+1)*T*.25,py+T*.28)}ctx.fill();ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(px,py,T+1,T*.07)}
   }else if(t===2){
    ctx.fillStyle='#c98a4b';ctx.fillRect(px,py,T+1,T*.35);ctx.fillStyle='#e0a966';ctx.fillRect(px,py,T+1,T*.1);ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(px+T*.5,py+T*.1,2,T*.25);ctx.fillRect(px,py+T*.33,T+1,3)
   }else if(t===3){
    ctx.fillStyle='#d9e2ea';ctx.strokeStyle='#7d8a96';ctx.lineWidth=2;for(k=0;k<2;k++){ctx.beginPath();ctx.moveTo(px+k*T*.5+2,py+T);ctx.lineTo(px+k*T*.5+T*.25,py+T*.45);ctx.lineTo(px+(k+1)*T*.5-2,py+T);ctx.closePath();ctx.fill();ctx.stroke()}
   }
  }
 }
 function drawDeco(){lv.deco.forEach(function(d){var px=X(d.x),py=Y(d.y);if(px<-80||px>W+80)return;
  if(d.k==='bush'){ctx.fillStyle='#3fa83d';ctx.beginPath();ctx.arc(px-T*.3,py-T*.25,T*.3,0,6.3);ctx.arc(px,py-T*.35,T*.38,0,6.3);ctx.arc(px+T*.32,py-T*.25,T*.3,0,6.3);ctx.fill()}
  else{ctx.fillStyle='#8a5a2b';ctx.fillRect(px-T*.1,py-T*1.1,T*.2,T*1.1);ctx.fillStyle='#37a84a';ctx.beginPath();ctx.arc(px,py-T*1.4,T*.6,0,6.3);ctx.arc(px-T*.4,py-T*1.1,T*.4,0,6.3);ctx.arc(px+T*.4,py-T*1.1,T*.4,0,6.3);ctx.fill()}})}
 function drawCoins(){lv.coins.forEach(function(c){if(c.got)return;var px=X(c.x),py=Y(c.y)+Math.sin(time*4+c.x)*T*.05;if(px<-30||px>W+30)return;var w=Math.abs(Math.cos(time*3+c.x*.7));ctx.fillStyle='#e08a00';ctx.beginPath();ctx.ellipse(px,py,T*.3*w+2,T*.33,0,0,6.3);ctx.fill();ctx.fillStyle='#ffd21f';ctx.beginPath();ctx.ellipse(px,py,T*.22*w+1,T*.26,0,0,6.3);ctx.fill();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(px-T*.05*w,py-T*.1,T*.05*w+1,T*.08,0,0,6.3);ctx.fill()});
  lv.hearts.forEach(function(c){if(c.got)return;var px=X(c.x),py=Y(c.y)+Math.sin(time*3)*T*.08;ctx.fillStyle='#ff5a7a';ctx.font='900 '+T*.9+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('♥',px,py)})}
 function eyes(px,py,r,look,angry){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px-r,py,r*.9,0,6.3);ctx.arc(px+r,py,r*.9,0,6.3);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(px-r+look*r*.3,py,r*.45,0,6.3);ctx.arc(px+r+look*r*.3,py,r*.45,0,6.3);ctx.fill();if(angry){ctx.strokeStyle='#222';ctx.lineWidth=Math.max(2,r*.4);ctx.beginPath();ctx.moveTo(px-r*2,py-r*1.5);ctx.lineTo(px-r*.2,py-r*.9);ctx.moveTo(px+r*2,py-r*1.5);ctx.lineTo(px+r*.2,py-r*.9);ctx.stroke()}}
 function drawEnemy(e){
  var px=X(e.x+e.w/2),bot=Y(e.y+e.h);if(px<-80||px>W+80)return;
  var sq=e.alive?1+Math.sin(e.t*8)*.08:0.25;
  ctx.save();ctx.translate(px,bot);ctx.scale(1+(1-sq)*.5,e.alive?sq:.25);
  ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(0,0,T*.45,T*.1,0,0,6.3);ctx.fill();
  ctx.fillStyle=e.type==='spiny'?'#e0455a':lv.pal.slime;ctx.beginPath();ctx.moveTo(-T*.5,0);ctx.bezierCurveTo(-T*.55,-T*.95,T*.55,-T*.95,T*.5,0);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(0,0,0,.2)';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(-T*.22,-T*.55,T*.1,T*.06,-.5,0,6.3);ctx.fill();
  if(e.type==='spiny'){ctx.fillStyle='#fff';for(var k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(k*T*.18-T*.07,-T*.75+Math.abs(k)*T*.08);ctx.lineTo(k*T*.18,-T*1.0+Math.abs(k)*T*.08);ctx.lineTo(k*T*.18+T*.07,-T*.75+Math.abs(k)*T*.08);ctx.fill()}}
  eyes(0,-T*.38,T*.1,e.vx>0?1:-1,true);
  ctx.restore()}
 function drawBoss(){var b=lv.boss;if(!b||(!b.alive&&b.dead>1))return;
  var px=X(b.x+b.w/2),bot=Y(b.y+b.h),w=b.w*T,hh=b.h*T;if(b.inv>0&&Math.floor(time*14)%2)return;
  ctx.save();ctx.translate(px,bot);var sq=1+Math.sin(b.t*6)*.04;ctx.scale(1/sq,sq);if(!b.alive)ctx.globalAlpha=Math.max(0,1-b.dead);
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,0,w*.55,T*.15,0,0,6.3);ctx.fill();
  ctx.fillStyle=lv.pal.slime;ctx.beginPath();ctx.moveTo(-w/2,0);ctx.bezierCurveTo(-w*.6,-hh*1.35,w*.6,-hh*1.35,w/2,0);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.ellipse(-w*.22,-hh*.75,w*.1,w*.06,-.5,0,6.3);ctx.fill();
  eyes(0,-hh*.5,T*.28,b.vx>0?1:-1,true);
  ctx.fillStyle='#ffd21f';ctx.strokeStyle='#e08a00';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-w*.25,-hh*.88);ctx.lineTo(-w*.25,-hh*1.1);ctx.lineTo(-w*.12,-hh*.98);ctx.lineTo(0,-hh*1.15);ctx.lineTo(w*.12,-hh*.98);ctx.lineTo(w*.25,-hh*1.1);ctx.lineTo(w*.25,-hh*.88);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='900 '+T*.5+'px system-ui';ctx.textAlign='center';ctx.fillText('♥'.repeat(Math.max(0,b.hp)),0,-hh*1.3);
  ctx.restore()}
 function drawGoal(){var px=X(lv.goalX+.5),by=Y(lv.gt);if(px<-80||px>W+80)return;
  ctx.fillStyle='#e8e8f0';ctx.fillRect(px-3,by-T*4,6,T*4);ctx.fillStyle='#ffd21f';ctx.beginPath();ctx.arc(px,by-T*4,T*.18,0,6.3);ctx.fill();
  if(!goalOn){ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(px-T*.6,by-T*2.2,T*1.2,T*.5)}
  var wv=Math.sin(time*5)*T*.1;ctx.fillStyle=goalOn?'#ff5a7a':'#777';ctx.beginPath();ctx.moveTo(px+3,by-T*3.8);ctx.quadraticCurveTo(px+T*.8,by-T*3.8+wv,px+T*1.5,by-T*3.4);ctx.quadraticCurveTo(px+T*.8,by-T*3.2-wv,px+3,by-T*2.7);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='900 '+T*.5+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★',px+T*.55,by-T*3.3);
  // cp
  var cx=X(lv.checkpoint+.5);ctx.fillStyle=cp.x>=lv.checkpoint?'#4cd37b':'#bbb';ctx.fillRect(cx-2,by-T*1.6,4,T*1.6);ctx.beginPath();ctx.arc(cx,by-T*1.7,T*.2,0,6.3);ctx.fill()}
 function drawHero(){
  if(hero.inv>0&&state==='play'&&Math.floor(time*16)%2)return;
  var px=X(hero.x+hero.w/2),bot=Y(hero.y+hero.h);
  var air=!hero.on,sq=air?(hero.vy<0?1.12:.95):1+Math.sin(hero.run*3)*.05*(Math.abs(hero.vx)>.5?1:0);sq*=1+hero.sq*.1;
  ctx.save();ctx.translate(px,bot);ctx.scale(hero.face>0?1:-1,1);
  ctx.fillStyle='rgba(0,0,0,.2)';if(!air){ctx.beginPath();ctx.ellipse(0,0,T*.35,T*.08,0,0,6.3);ctx.fill()}
  ctx.scale(1/sq*.98+.02,sq);
  var leg=Math.sin(hero.run*3)*T*.12*(Math.abs(hero.vx)>.5&&!air?1:0);
  ctx.fillStyle='#d9631a';ctx.beginPath();ctx.ellipse(-T*.14+leg,-T*.05,T*.13,T*.09,0,0,6.3);ctx.ellipse(T*.14-leg,-T*.05,T*.13,T*.09,0,0,6.3);ctx.fill();
  // tail
  ctx.fillStyle='#ff8a3d';ctx.beginPath();ctx.ellipse(-T*.42,-T*.35+Math.sin(time*8)*T*.04,T*.2,T*.1,-.6,0,6.3);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-T*.58,-T*.45+Math.sin(time*8)*T*.04,T*.07,0,6.3);ctx.fill();
  // body
  ctx.fillStyle='#ff8a3d';ctx.beginPath();ctx.ellipse(0,-T*.42,T*.4,T*.4,0,0,6.3);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.2)';ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.moveTo(-T*.34,-T*.62);ctx.lineTo(-T*.3,-T*.98);ctx.lineTo(-T*.08,-T*.78);ctx.fill();ctx.beginPath();ctx.moveTo(T*.34,-T*.62);ctx.lineTo(T*.3,-T*.98);ctx.lineTo(T*.08,-T*.78);ctx.fill();
  ctx.fillStyle='#ffd1a6';ctx.beginPath();ctx.moveTo(-T*.28,-T*.66);ctx.lineTo(-T*.27,-T*.88);ctx.lineTo(-T*.15,-T*.76);ctx.fill();
  ctx.fillStyle='#ffe6c9';ctx.beginPath();ctx.ellipse(T*.06,-T*.3,T*.27,T*.22,0,0,6.3);ctx.fill();
  var blink=Math.floor(time*10)%40===0;
  ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(T*.04,-T*.5,T*.11,blink?T*.02:T*.13,0,0,6.3);ctx.ellipse(T*.28,-T*.5,T*.1,blink?T*.02:T*.12,0,0,6.3);ctx.fill();
  if(!blink){ctx.fillStyle='#222';ctx.beginPath();ctx.arc(T*.08,-T*.49,T*.06,0,6.3);ctx.arc(T*.31,-T*.49,T*.055,0,6.3);ctx.fill()}
  ctx.fillStyle='#222';ctx.beginPath();ctx.ellipse(T*.38,-T*.38,T*.05,T*.04,0,0,6.3);ctx.fill();
  ctx.fillStyle='#ff6f91';ctx.beginPath();ctx.arc(T*.18,-T*.33,T*.06,0,6.3);ctx.fill();
  // scarf
  ctx.fillStyle='#3a8bff';ctx.fillRect(-T*.3,-T*.22,T*.6,T*.1);ctx.beginPath();ctx.moveTo(-T*.3,-T*.2);ctx.lineTo(-T*.5,-T*.08+Math.sin(time*10)*T*.03);ctx.lineTo(-T*.28,-T*.1);ctx.fill();
  ctx.restore()}
 function draw(){
  var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,lv.pal.s1);g.addColorStop(1,lv.pal.s2);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  clouds();hills();
  ctx.save();
  drawDeco();drawTiles();drawGoal();drawCoins();lv.enemies.forEach(drawEnemy);drawBoss();drawHero();
  parts.forEach(function(p){ctx.globalAlpha=Math.max(0,p.l/.7);ctx.fillStyle=p.c;ctx.fillRect(X(p.x)-3,Y(p.y)-3,6,6)});ctx.globalAlpha=1;
  ctx.font='900 '+Math.max(18,T*.5)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  floats.forEach(function(f){ctx.globalAlpha=Math.min(1,f.l*2);ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.4)';ctx.strokeText(f.t,X(f.x),Y(f.y));ctx.fillStyle=f.c;ctx.fillText(f.t,X(f.x),Y(f.y))});ctx.globalAlpha=1;
  ctx.restore()}
 function loop(n){if(myT!==K.token())return;var dt=Math.min(.04,(n-last)/1000);last=n;step(dt);draw();K.raf(loop)}
 K.raf(loop);
 window.__plat={hero:hero,lv:lv,keys:keys,get hp(){return hp},get coins(){return coinsGot},get state(){return state}};
}
})();
