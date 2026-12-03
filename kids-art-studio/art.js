/* Hand-built line art. All drawings are in a 1000x1000 box. */
(function(){
const TAU=Math.PI*2;
const E=(c,x,y,rx,ry,rot=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU)};
const PL=(c,pts)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()};
const D=(c,d)=>{c._p=new Path2D(d);return c._p};
const F=c=>{c.fillStyle='#fff';c.fill();c.stroke()};       // white fill + outline (hides what is behind)
const S=c=>c.stroke();
const FP=(c,d)=>{const p=new Path2D(d);c.fillStyle='#fff';c.fill(p);c.stroke(p)};
const SP=(c,d)=>c.stroke(new Path2D(d));
const DOT=(c,x,y,r)=>{c.fillStyle='#000';c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const STAR=(c,x,y,R,r,n=5,rot=-Math.PI/2)=>{c.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,k=i%2?r:R;c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}c.closePath()};
const HEART=(c,x,y,s)=>{c.beginPath();c.moveTo(x,y+s*.9);c.bezierCurveTo(x-s*1.6,y-s*.2,x-s*.8,y-s*1.1,x,y-s*.35);c.bezierCurveTo(x+s*.8,y-s*1.1,x+s*1.6,y-s*.2,x,y+s*.9);c.closePath()};
const mirror=(c,fn)=>{fn(1);c.save();c.translate(1000,0);c.scale(-1,1);fn(-1);c.restore()};
const eye=(c,x,y,r=34)=>{E(c,x,y,r,r*1.1);F(c);DOT(c,x+r*.15,y+r*.1,r*.55);c.fillStyle='#fff';c.beginPath();c.arc(x+r*.3,y-r*.15,r*.18,0,TAU);c.fill()};
const cloud=(c,x,y,s)=>{c.beginPath();c.moveTo(x-s,y);c.bezierCurveTo(x-s*1.1,y-s*.55,x-s*.4,y-s*.7,x-s*.3,y-s*.4);c.bezierCurveTo(x-s*.1,y-s*.9,x+s*.6,y-s*.8,x+s*.55,y-s*.3);c.bezierCurveTo(x+s*1.2,y-s*.4,x+s*1.3,y+s*.1,x+s*.9,y);c.closePath();F(c)};

const ART={};
ART.cat=c=>{
  SP(c,'M690 800 C860 800 900 640 820 560 C790 530 760 560 790 600 C830 650 800 720 690 720');
  E(c,500,720,190,220);F(c);
  mirror(c,()=>{E(c,330,900,70,45);F(c)});
  E(c,500,760,110,150);F(c);
  mirror(c,()=>{FP(c,'M335 330 L300 120 L470 230 Z');FP(c,'M345 290 L325 190 L420 245 Z')});
  E(c,500,420,230,190);F(c);
  mirror(c,()=>{eye(c,400,410,36)});
  FP(c,'M475 480 L525 480 L500 515 Z');
  SP(c,'M500 515 L500 545 M500 545 C480 575 440 570 425 545 M500 545 C520 575 560 570 575 545');
  mirror(c,()=>{SP(c,'M330 500 L200 480 M330 525 L195 535 M335 550 L215 590')});
  SP(c,'M470 250 L480 300 M500 245 L500 305 M530 250 L520 300');
  SP(c,'M410 700 L440 700 M560 700 L590 700 M420 780 L460 780 M540 780 L580 780')};
ART.fox=c=>{
  FP(c,'M700 760 C900 780 980 560 880 440 C860 560 780 620 690 640 Z');
  FP(c,'M840 520 C880 470 900 440 880 440 C860 470 830 500 800 560 Z');
  E(c,500,700,170,230);F(c);
  FP(c,'M500 520 C420 560 400 700 420 820 C460 900 540 900 580 820 C600 700 580 560 500 520Z');
  mirror(c,()=>{E(c,380,920,62,38);F(c)});
  mirror(c,()=>{FP(c,'M270 380 L250 110 L440 260 Z');FP(c,'M285 330 L275 190 L385 270 Z')});
  FP(c,'M500 560 C300 560 230 460 230 400 C230 300 330 250 500 250 C670 250 770 300 770 400 C770 460 700 560 500 560Z');
  FP(c,'M230 400 C300 470 400 440 500 520 C600 440 700 470 770 400 C740 520 650 570 500 570 C350 570 260 520 230 400Z');
  mirror(c,()=>{eye(c,390,400,30)});
  E(c,500,520,38,28);c.fillStyle='#000';c.fill();c.stroke();
  SP(c,'M500 548 L500 580 M500 580 C480 600 450 600 438 580 M500 580 C520 600 550 600 562 580')};
ART.owl=c=>{
  mirror(c,()=>{FP(c,'M330 500 C180 520 150 700 220 820 C330 780 360 640 330 500Z');SP(c,'M270 620 C250 690 250 740 260 790')});
  E(c,500,560,230,320);F(c);
  mirror(c,()=>{FP(c,'M300 290 L260 120 L420 230 Z')});
  E(c,500,360,240,200);F(c);
  mirror(c,()=>{E(c,385,360,100,100);F(c);E(c,385,360,66,66);F(c);DOT(c,395,365,34);c.fillStyle='#fff';c.beginPath();c.arc(408,350,10,0,TAU);c.fill()});
  FP(c,'M450 420 L550 420 L500 510 Z');
  E(c,500,640,130,170);F(c);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){SP(c,`M${420+j*80-i*0} ${580+i*60} q20 30 40 0`)}
  mirror(c,()=>{SP(c,'M420 880 L390 940 M420 880 L420 945 M420 880 L450 940')});
  SP(c,'M300 210 L320 280 M700 210 L680 280')};
ART.fish=c=>{
  FP(c,'M760 500 L930 350 C960 450 960 550 930 650 Z');
  FP(c,'M330 330 C400 220 560 200 620 280 C560 300 500 320 470 360Z');
  FP(c,'M400 650 C430 760 540 800 590 720 C540 700 500 680 470 640Z');
  c.beginPath();c.moveTo(100,500);c.bezierCurveTo(250,260,620,250,780,500);c.bezierCurveTo(620,750,250,740,100,500);c.closePath();F(c);
  E(c,235,455,32,32);F(c);DOT(c,243,457,15);
  SP(c,'M170 540 C200 560 215 560 240 545');
  SP(c,'M540 320 C480 400 480 600 540 690 M640 330 C580 420 580 590 640 680');
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){SP(c,`M${330+j*60} ${430+i*50} q20 20 40 0`)}
  [[150,250,34],[210,150,24],[100,150,18]].forEach(([x,y,r])=>{E(c,x,y,r,r);S(c)});
  SP(c,'M20 880 C150 820 250 940 400 880 S650 820 800 880 S900 920 980 870');
  SP(c,'M60 940 C180 890 300 980 440 930 S700 890 900 950')};
ART.butterfly=c=>{
  mirror(c,()=>{
    FP(c,'M495 470 C400 250 220 120 110 240 C40 330 150 520 495 500Z');
    FP(c,'M495 520 C300 560 150 700 220 820 C300 900 450 780 495 560Z');
    E(c,240,300,50,50,0.4);S(c);E(c,260,730,34,34);S(c);
    SP(c,'M300 330 C360 380 420 440 480 480');
    STAR(c,180,420,28,12);S(c)});
  E(c,500,520,28,230);F(c);
  E(c,500,290,40,44);F(c);
  SP(c,'M485 255 C450 160 400 120 350 130 M515 255 C550 160 600 120 650 130');
  [[350,130],[650,130]].forEach(([x,y])=>{E(c,x,y,16,16);S(c)});
  SP(c,'M480 330 L520 330 M476 410 L524 410 M476 490 L524 490 M478 570 L522 570')};
ART.duck=c=>{
  SP(c,'M30 800 C150 760 250 850 400 800 S650 760 800 810 S920 840 980 790');
  FP(c,'M170 600 C150 760 300 830 520 830 C760 830 860 700 800 580 C760 500 690 560 600 540 C480 520 430 450 400 560 C330 620 230 540 170 600Z');
  c.beginPath();c.arc(430,290,170,0,TAU);F(c);
  FP(c,'M330 520 C310 620 380 640 430 600 C470 560 520 470 560 480 C600 500 600 530 520 560 C460 600 440 640 400 620');
  c.save();c.beginPath();c.rect(0,0,1000,1000);c.restore();
  FP(c,'M270 330 C150 320 130 400 250 410 C330 420 340 360 270 330Z');
  SP(c,'M170 375 L330 375');
  eye(c,400,250,28);
  FP(c,'M620 620 C700 650 720 740 640 760 C560 750 540 650 620 620Z');SP(c,'M580 680 C620 700 650 690 680 670');
  SP(c,'M380 120 C360 80 410 70 400 40 M430 115 C440 80 470 80 460 50')};
ART.turtle=c=>{
  mirror(c,()=>{FP(c,'M270 660 C230 700 230 800 300 820 C360 830 380 760 350 690Z')});
  FP(c,'M720 560 C830 540 900 600 940 640 C900 700 800 700 720 650Z');SP(c,'M830 640 L900 640');
  E(c,895,545,70,60);F(c);eye(c,915,530,18);SP(c,'M920 580 C935 590 950 585 960 575');
  E(c,500,560,330,250);F(c);
  FP(c,'M500 360 L610 420 L610 540 L500 600 L390 540 L390 420Z');
  FP(c,'M610 420 L720 390 L790 470 L730 570 L610 540Z');
  FP(c,'M390 420 L280 390 L210 470 L270 570 L390 540Z');
  FP(c,'M500 600 L610 540 L690 650 L620 730 L520 730Z');
  FP(c,'M500 600 L390 540 L310 650 L380 730 L480 730Z');
  SP(c,'M610 420 L580 350 M390 420 L420 350 M730 570 L790 600 M270 570 L210 600');
  SP(c,'M180 720 C300 800 700 800 820 720')};
ART.rabbit=c=>{
  E(c,500,730,200,230);F(c);E(c,500,770,110,140);F(c);
  mirror(c,()=>{E(c,370,930,70,42);F(c)});
  mirror(c,()=>{FP(c,'M400 330 C300 200 300 0 380 20 C450 40 470 220 470 340Z');FP(c,'M400 300 C350 200 345 80 375 75 C410 90 430 220 435 310Z')});
  E(c,500,420,200,170);F(c);
  mirror(c,()=>{eye(c,425,400,32);E(c,400,490,25,18);S(c)});
  FP(c,'M475 450 L525 450 L500 482 Z');
  SP(c,'M500 482 L500 520 C480 545 450 540 440 520 M500 520 C520 545 550 540 560 520');
  FP(c,'M475 520 L525 520 L520 600 L480 600Z');
  c.beginPath();c.arc(710,800,60,0,TAU);F(c)};
ART.house=c=>{
  FP(c,'M150 500 L500 180 L850 500Z');
  FP(c,'M200 480 L200 880 L800 880 L800 480 L500 230Z');
  FP(c,'M150 500 L500 180 L850 500 L800 520 L500 260 L200 520Z');
  FP(c,'M640 220 L640 330 L720 400 L720 200 Z');
  E(c,500,360,60,60);F(c);SP(c,'M500 300 L500 420 M440 360 L560 360');
  FP(c,'M400 880 L400 650 C400 600 600 600 600 650 L600 880Z');DOT(c,565,770,12);
  [[260,560],[640,560]].forEach(([x,y])=>{FP(c,`M${x} ${y} h110 v110 h-110Z`);SP(c,`M${x+55} ${y} v110 M${x} ${y+55} h110`)});
  SP(c,'M80 880 L920 880');
  cloud(c,200,170,90);cloud(c,820,130,70);
  c.beginPath();c.arc(870,320,50,0,TAU);F(c);
  FP(c,'M330 880 q-30-60 0-100 q30 40 0 100 M300 880 q-20-40 10-70');
  SP(c,'M0 940 L1000 940')};
ART.rocket=c=>{
  FP(c,'M500 120 C650 230 680 480 650 700 L350 700 C320 480 350 230 500 120Z');
  mirror(c,()=>{FP(c,'M350 560 C250 600 200 700 200 800 C300 770 340 740 360 700Z')});
  E(c,500,400,80,80);F(c);E(c,500,400,52,52);F(c);
  FP(c,'M350 700 L650 700 L610 760 L390 760Z');
  FP(c,'M420 760 C380 860 430 920 500 980 C570 920 620 860 580 760Z');FP(c,'M470 770 C450 840 480 880 500 910 C520 880 550 840 530 770Z');
  SP(c,'M355 290 L645 290 M345 560 L655 560');
  [[130,160,38],[860,260,30],[150,520,26],[870,600,40]].forEach(([x,y,r])=>{STAR(c,x,y,r,r*.45);F(c)});
  c.beginPath();c.arc(820,110,60,0,TAU);F(c);c.beginPath();c.arc(845,95,50,0,TAU);c.fillStyle='#fff';c.fill()};
ART.flower=c=>{
  SP(c,'M500 520 C480 700 520 800 500 980');
  FP(c,'M500 760 C380 720 300 760 260 840 C380 860 460 830 500 760Z');
  FP(c,'M500 700 C620 650 700 690 740 770 C620 790 540 760 500 700Z');
  for(let i=0;i<8;i++){c.save();c.translate(500,360);c.rotate(i*TAU/8);FP(c,'M0 -70 C-90 -130 -90 -260 0 -300 C90 -260 90 -130 0 -70Z');SP(c,'M0 -100 L0 -240');c.restore()}
  E(c,500,360,90,90);F(c);
  for(let i=0;i<6;i++){c.save();c.translate(500,360);c.rotate(i*TAU/6);DOT(c,0,-45,9);c.restore()}
  SP(c,'M150 980 L850 980');
  c.beginPath();c.arc(150,200,60,0,TAU);F(c);cloud(c,820,140,80)};
ART.sun=c=>{
  for(let i=0;i<14;i++){c.save();c.translate(500,430);c.rotate(i*TAU/14);FP(c,i%2?'M-30 -290 L0 -400 L30 -290Z':'M-40 -290 L0 -430 L40 -290Z');c.restore()}
  c.beginPath();c.arc(500,430,260,0,TAU);F(c);
  eye(c,420,390,34);eye(c,580,390,34);
  mirror(c,()=>{E(c,330,500,36,24);c.setLineDash([8,10]);S(c);c.setLineDash([])});
  SP(c,'M370 500 C420 620 580 620 630 500');
  FP(c,'M300 900 C300 780 700 780 700 900Z');
  cloud(c,200,850,90);cloud(c,800,880,80)};
ART.tree=c=>{
  FP(c,'M430 980 C450 800 450 700 440 560 L560 560 C550 700 550 800 570 980Z');
  SP(c,'M470 700 L440 660 M530 800 L560 760');
  [[500,260,230],[330,400,190],[670,400,190],[420,520,170],[590,520,170]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);F(c)});
  [[450,200],[620,330],[320,420],[560,510],[430,520]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,34,0,TAU);F(c)});
  SP(c,'M20 980 L980 980');
  c.beginPath();c.arc(120,110,60,0,TAU);F(c);
  FP(c,'M730 960 C760 900 820 900 850 960Z')};
ART.car=c=>{
  FP(c,'M120 600 L120 520 C120 480 160 460 210 450 L330 330 C350 310 380 300 410 300 L620 300 C660 300 690 320 710 350 L790 450 C860 460 890 490 890 540 L890 600Z');
  FP(c,'M350 350 L420 350 L420 450 L280 450Z');FP(c,'M470 350 L610 350 L670 450 L470 450Z');
  SP(c,'M420 450 L470 450 M440 520 L500 520');
  mirror(c,()=>{});
  [[300,610],[700,610]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,100,0,TAU);F(c);c.beginPath();c.arc(x,y,48,0,TAU);F(c);DOT(c,x,y,10)});
  FP(c,'M860 520 L900 520 L900 560 L860 560Z');FP(c,'M100 520 L135 520 L135 560 L100 560Z');
  SP(c,'M20 735 L980 735');cloud(c,200,170,100);cloud(c,780,150,90);
  c.beginPath();c.arc(500,100,0,0,0)};
ART.castle=c=>{
  FP(c,'M200 900 L200 450 L800 450 L800 900Z');
  [[120,300],[760,300],[440,200]].forEach(([x,w],i)=>{});
  [[130,520],[740,520]].forEach(([x,y])=>{FP(c,`M${x} 900 L${x} 320 L${x+130} 320 L${x+130} 900Z`);FP(c,`M${x-20} 320 L${x+65} 140 L${x+150} 320Z`);FP(c,`M${x+30} 500 q35 -40 70 0 v80 h-70Z`)});
  FP(c,'M400 450 L400 230 L600 230 L600 450Z');FP(c,'M380 230 L500 60 L620 230Z');
  SP(c,'M500 60 L500 10');FP(c,'M500 10 L580 30 L500 55Z');
  FP(c,'M400 900 L400 700 C400 600 600 600 600 700 L600 900Z');SP(c,'M500 640 L500 900 M400 760 H600');
  for(let i=0;i<5;i++)FP(c,`M${200+i*120} 450 v-50 h60 v50Z`);
  FP(c,'M450 330 q50 -60 100 0 v60 h-100Z');
  STAR(c,500,150,0,0);
  SP(c,'M0 900 L1000 900');cloud(c,880,160,80)};

/* Shapes */
ART.circle=c=>{E(c,500,500,380,380);F(c);E(c,500,500,230,230);F(c);E(c,500,500,90,90);F(c)};
ART.square=c=>{FP(c,'M140 140 h720 v720 h-720Z');FP(c,'M290 290 h420 v420 h-420Z');FP(c,'M420 420 h160 v160 h-160Z');SP(c,'M140 140 L290 290 M860 140 L710 290 M140 860 L290 710 M860 860 L710 710')};
ART.triangle=c=>{FP(c,'M500 110 L910 860 L90 860Z');FP(c,'M500 330 L730 760 L270 760Z');FP(c,'M500 520 L600 700 L400 700Z')};
ART.star=c=>{STAR(c,500,520,440,190);F(c);STAR(c,500,520,230,100);F(c);STAR(c,500,520,70,32);F(c)};
ART.heart=c=>{HEART(c,500,420,330);F(c);HEART(c,500,440,190);F(c);HEART(c,500,450,80);F(c)};
ART.diamond=c=>{FP(c,'M500 100 L880 500 L500 900 L120 500Z');FP(c,'M500 250 L730 500 L500 750 L270 500Z');SP(c,'M500 100 L500 250 M880 500 L730 500 M500 900 L500 750 M120 500 L270 500')};
ART.moon=c=>{FP(c,'M640 150 C380 180 220 360 270 620 C320 860 600 930 780 780 C560 800 440 620 520 440 C560 340 620 260 640 150Z');STAR(c,760,300,70,30);F(c);STAR(c,850,560,45,20);F(c);STAR(c,300,200,40,18);F(c)};
ART.hexagon=c=>{const h=(r)=>{c.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6-Math.PI/2;c.lineTo(500+Math.cos(a)*r,500+Math.sin(a)*r)}c.closePath();F(c)};h(430);h(290);h(150)};

const LET='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const ARL='أبتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
const NUM='0123456789'.split('');
const glyph=(ch,ar)=>c=>{
  c.font=(ar?'400 780px ':'900 800px ')+'"Arial Rounded MT Bold","Trebuchet MS","Segoe UI",Tahoma,Arial,sans-serif';
  c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#fff';c.lineWidth=ar?16:12;
  c.save();c.translate(500,500);
  const m=c.measureText(ch);const h=(m.actualBoundingBoxAscent||600)+(m.actualBoundingBoxDescent||0);const s=Math.min(1,800/h,860/Math.max(1,m.width));
  c.scale(s,s);c.translate(0,((m.actualBoundingBoxAscent||600)-(m.actualBoundingBoxDescent||0))/2);
  c.lineJoin='round';c.fillText(ch,0,0);c.strokeText(ch,0,0);c.restore();
  STAR(c,120,140,50,22);F(c);STAR(c,880,860,40,18);F(c)};
const PAGES=[];
const add=(id,cat,en,ar)=>PAGES.push({id,cat,en,ar,draw:ART[id]});
[['cat','Cat','قطة'],['fox','Fox','ثعلب'],['owl','Owl','بومة'],['fish','Fish','سمكة'],['butterfly','Butterfly','فراشة'],['duck','Duck','بطة'],['turtle','Turtle','سلحفاة'],['rabbit','Rabbit','أرنب']].forEach(a=>add(a[0],'animals',a[1],a[2]));
[['house','House','بيت'],['rocket','Rocket','صاروخ'],['flower','Flower','زهرة'],['sun','Sunny day','شمس'],['tree','Tree','شجرة'],['car','Car','سيارة'],['castle','Castle','قلعة']].forEach(a=>add(a[0],'scenes',a[1],a[2]));
[['circle','Circle','دائرة'],['square','Square','مربع'],['triangle','Triangle','مثلث'],['star','Star','نجمة'],['heart','Heart','قلب'],['diamond','Diamond','معين'],['moon','Moon','قمر'],['hexagon','Hexagon','سداسي']].forEach(a=>add(a[0],'shapes',a[1],a[2]));
LET.forEach(l=>{ART['L'+l]=glyph(l);add('L'+l,'letters',l,l)});

NUM.forEach(n=>{ART['N'+n]=glyph(n);add('N'+n,'numbers',n,n)});
window.PAGES=PAGES;
window.renderArt=function(id,w,h,opts){ // draws on a white canvas of w x h and returns canvas
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');
  c.fillStyle='#fff';c.fillRect(0,0,w,h);
  const p=PAGES.find(p=>p.id===id);const s=Math.min(w,h)/1000;
  c.save();c.translate((w-1000*s)/2,(h-1000*s)/2);c.scale(s,s);
  c.lineWidth=(opts&&opts.lw)||10;c.lineJoin='round';c.lineCap='round';c.strokeStyle='#000';c.fillStyle='#fff';
  p.draw(c);c.restore();return cv};
})();
