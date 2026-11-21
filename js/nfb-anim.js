(function(){
'use strict';
const canvas=document.getElementById('nfb-nc');
if(!canvas)return;
const ctx=canvas.getContext('2d');
const W=620,H=400;

const GOLD=[201,169,110],BLUE=[100,160,255],GREEN=[80,220,140],AMBER=[220,160,70],PURP=[180,100,255];
const STAGE_DUR=260,NUM_STAGES=5;
const LABELS=[
  'საფ. 1 — EEG: სიგნალის წაკითხვა',
  'საფ. 2 — ტვინის ტალღების ანალიზი',
  'საფ. 3 — ოპტიმალური პატერნი → ჯილდო',
  'საფ. 4 — სინაფსური კავშირები მყარდება',
  'საფ. 5 — ნეიროპლასტიურობა: ბალანსი მიღწეულია',
];
let t=0,stage=0,sT=0;

function rgb(c,a){return `rgba(${c[0]},${c[1]},${c[2]},${a})`;}
function ease(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;}
function glow(c,b){ctx.shadowColor=rgb(c,.9);ctx.shadowBlur=b;}
function noGlow(){ctx.shadowBlur=0;}

function brainPath(side){
  ctx.beginPath();
  if(side==='L'){
    ctx.moveTo(-4,-88);ctx.bezierCurveTo(-28,-92,-72,-72,-88,-38);
    ctx.bezierCurveTo(-105,-6,-100,34,-84,64);
    ctx.bezierCurveTo(-68,92,-36,102,-4,97);ctx.closePath();
  }else{
    ctx.moveTo(4,-88);ctx.bezierCurveTo(28,-92,72,-72,88,-38);
    ctx.bezierCurveTo(105,-6,100,34,84,64);
    ctx.bezierCurveTo(68,92,36,102,4,97);ctx.closePath();
  }
}
function drawBrain(cx,cy,sc,oa,gc,gs){
  ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc);
  if(gc)glow(gc,(gs||18)/sc);
  ['L','R'].forEach(s=>{
    brainPath(s);
    ctx.fillStyle='rgba(22,18,42,0.96)';ctx.fill();
    ctx.strokeStyle=rgb(GOLD,oa);ctx.lineWidth=1.6/sc;ctx.stroke();
  });
  const sulci=['M-18,-88 C-16,-60,-14,-30,-16,0 C-18,30,-20,60,-18,97','M-40,-82 C-38,-55,-36,-25,-38,5 C-40,35,-42,65,-40,95','M-88,10 C-65,8,-40,7,-18,7 C-4,7,4,7,18,7 C40,7,65,8,88,10','M-85,35 C-62,33,-38,32,-18,32 C-4,32,4,32,18,32 C38,32,62,33,85,35','M18,-88 C16,-60,14,-30,16,0 C18,30,20,60,18,97','M40,-82 C38,-55,36,-25,38,5 C40,35,42,65,40,95'];
  ctx.strokeStyle=rgb(GOLD,.15);ctx.lineWidth=.9/sc;
  sulci.forEach(d=>{ctx.stroke(new Path2D(d));});
  ctx.fillStyle='#07070e';ctx.fillRect(-4,-90,8,192);
  ctx.beginPath();ctx.moveTo(0,-88);ctx.lineTo(0,100);
  ctx.strokeStyle=rgb(GOLD,.2);ctx.lineWidth=.8/sc;
  ctx.setLineDash([3,3]);ctx.stroke();ctx.setLineDash([]);
  noGlow();ctx.restore();
}

function waveL(x,y,w,freq,amp,phase,col,a){
  ctx.beginPath();
  for(let i=0;i<=w;i++){const wy=y+Math.sin((i/w)*freq*Math.PI*2+phase)*amp;i?ctx.lineTo(x+i,wy):ctx.moveTo(x+i,wy);}
  ctx.strokeStyle=rgb(col,a);ctx.lineWidth=1.4;ctx.stroke();
}

const parts=[];
function burst(x,y,col,n){
  for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2+Math.random()*.4,s=1.2+Math.random()*2;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,life:1,col});}
}
function tickP(){
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.04;p.life-=.022;if(p.life<=0){parts.splice(i,1);continue;}ctx.beginPath();ctx.arc(p.x,p.y,2.4*p.life,0,Math.PI*2);ctx.fillStyle=rgb(p.col,p.life*.9);ctx.fill();}
}

let nodes=[],conns=[];
function initNet(cx,cy){
  nodes=[];conns=[];
  [[-52,-32],[-20,-55],[22,-55],[54,-32],[-64,8],[-24,4],[0,16],[24,4],[64,8],[-42,52],[-10,46],[10,46],[42,52]].forEach(([x,y])=>nodes.push({x:cx+x,y:cy+y,str:0}));
  nodes.forEach((a,i)=>nodes.forEach((b,j)=>{if(j<=i)return;const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<95)conns.push({i,j,str:0,spd:.008+Math.random()*.008});}));
}

const eegPts=[{rx:-.52,ry:-.88,lbl:'Fz'},{rx:.52,ry:-.88,lbl:null},{rx:-.83,ry:-.40,lbl:'F3'},{rx:.83,ry:-.40,lbl:'F4'},{rx:-.95,ry:.08,lbl:'C3'},{rx:.95,ry:.08,lbl:'C4'},{rx:-.65,ry:.60,lbl:'P3'},{rx:.65,ry:.60,lbl:'P4'},{rx:0,ry:-.86,lbl:'Cz'}];
const BR=96;

function s0(p){
  const a=Math.min(1,p*3);
  drawBrain(W/2,H/2-8,.92,a*.7,null);
  const nA=Math.floor(ease(p)*eegPts.length*1.2);
  eegPts.forEach(({rx,ry,lbl},i)=>{
    const ea=Math.min(1,(a-i*.08)*4);if(ea<=0)return;
    const ex=W/2+rx*BR,ey=H/2-8+ry*BR;
    ctx.save();ctx.globalAlpha=ea;
    const ac=i<nA;if(ac)glow(GOLD,10);
    ctx.beginPath();ctx.arc(ex,ey,ac?5:3.5,0,Math.PI*2);
    ctx.fillStyle=ac?rgb(GOLD,.9):rgb(GOLD,.25);ctx.fill();noGlow();
    if(lbl){ctx.fillStyle=rgb(GOLD,.55);ctx.font='8px system-ui';ctx.textAlign='center';ctx.fillText(lbl,ex,ey-9);}
    ctx.restore();
  });
  if(p>.45){
    const fa=(p-.45)/.55,sx=W/2+.95*BR,sy=H/2-8+.08*BR,len=130*fa;
    ctx.beginPath();for(let i=0;i<=len;i++){const wy=sy+Math.sin(i*.22+t*.14)*9;i?ctx.lineTo(sx+i,wy):ctx.moveTo(sx+i,wy);}
    ctx.strokeStyle=rgb(GOLD,fa*.7);ctx.lineWidth=1.4;ctx.stroke();
    ctx.fillStyle=rgb(GOLD,fa*.5);ctx.font='9px system-ui';ctx.textAlign='left';ctx.fillText('EEG სიგნალი →',sx+len-60,sy-14);
  }
  lbl('EEG — 9 ელექტროდი ტვინის ელექტრულ აქტივობას კითხულობს',a*.7);
}

const WAVES=[{n:'δ Delta',f:1.8,amp:13,col:AMBER,yo:0},{n:'θ Theta',f:5,amp:11,col:[220,120,60],yo:1},{n:'α Alpha',f:10,amp:7,col:GREEN,yo:2},{n:'β Beta',f:20,amp:5,col:BLUE,yo:3},{n:'γ Gamma',f:35,amp:3,col:PURP,yo:4}];
function s1(p){
  const a=Math.min(1,p*3);
  drawBrain(156,H/2,.56,a*.55,null);
  const wx=265,ww=260,wy0=90,wG=52;
  WAVES.forEach((w,i)=>{
    const wa=Math.min(1,(p-i*.11)*4);if(wa<=0)return;
    const wy=wy0+i*wG;
    ctx.fillStyle=`rgba(16,14,32,${wa*.45})`;ctx.fillRect(wx,wy-20,ww,40);
    ctx.fillStyle=rgb(w.col,wa*.75);ctx.font='9px system-ui';ctx.textAlign='right';ctx.fillText(w.n,wx-8,wy+4);
    waveL(wx,wy,ww*Math.min(1,p*1.8),w.f,w.amp*wa,t*.07,w.col,wa*.85);
  });
  if(p>.6){
    const ha=(p-.6)/.4;
    ctx.strokeStyle=rgb(AMBER,ha*.7);ctx.lineWidth=1.2;ctx.strokeRect(wx,wy0+wG-20,ww,40);
    ctx.fillStyle=rgb(AMBER,ha*.55);ctx.font='8px system-ui';ctx.textAlign='left';ctx.fillText('↑ Theta — ჭარბი (ADHD)',wx+ww+6,wy0+wG+4);
    ctx.strokeStyle=rgb(BLUE,ha*.7);ctx.strokeRect(wx,wy0+3*wG-20,ww,40);
    ctx.fillStyle=rgb(BLUE,ha*.55);ctx.fillText('↓ Beta — ნაკლები (ADHD)',wx+ww+6,wy0+3*wG+4);
  }
  lbl('QEEG-ის შემდეგ ვიცით — რომელი ტალღა სჭარბობს, რომელი — ნაკლია',a*.7);
}

let rwCount=0;
function s2(p){
  const a=Math.min(1,p*3);
  drawBrain(W/2,H/2,.88,a*.75,p>.3?GREEN:null,20*(p-.3));
  const sx=448,sy=H/2-72,sw=130,sh=96;
  ctx.fillStyle='rgba(10,8,24,.95)';ctx.strokeStyle=rgb(GOLD,a*.5);ctx.lineWidth=1.5;
  ctx.beginPath();ctx.roundRect(sx,sy,sw,sh,8);ctx.fill();ctx.stroke();
  if(p>.25){
    const fa=(p-.25)/.75,bw=(sw-20)*Math.min(1,ease(fa)*1.5);
    ctx.fillStyle=rgb(GREEN,.12);ctx.fillRect(sx+10,sy+sh-24,sw-20,14);
    ctx.fillStyle=rgb(GREEN,.85);ctx.fillRect(sx+10,sy+sh-24,bw,14);
    if(p>.5){const ta=(p-.5)/.5;ctx.fillStyle=rgb(GREEN,ta*.9);ctx.font=`bold ${11+ta*2}px system-ui`;ctx.textAlign='center';ctx.fillText('✓ ჯილდო!',sx+sw/2,sy+42);}
  }
  if(p>.2){
    const la=(p-.2)/.8,x0=W/2+90,x1=sx,y0=H/2,len=x1-x0;
    for(let i=0;i<len;i+=14){const pr=(t*.06-i/len)%1;ctx.beginPath();ctx.arc(x0+i,y0+Math.sin(i*.04)*5,1.8,0,Math.PI*2);ctx.fillStyle=rgb(GREEN,la*(pr>.5?.9:.3));ctx.fill();}
    const px=x0+(((t*.04)%1)*len);glow(GREEN,12);ctx.beginPath();ctx.arc(px,y0+Math.sin((px-x0)*.04)*5,3.5,0,Math.PI*2);ctx.fillStyle=rgb(GREEN,.9);ctx.fill();noGlow();
  }
  if(p>.35){const ca=(p-.35)/.65;rwCount=Math.floor(ease(ca)*500);ctx.fillStyle=rgb(GOLD,ca*.6);ctx.font='9px system-ui';ctx.textAlign='center';ctx.fillText(`${rwCount} ჯილდო სესიაზე ≈ 400–500`,W/2,H-22);}
  if(p>.5&&Math.random()<.18)burst(W/2,H/2,GREEN,8);
  tickP();
  lbl('ოპტიმალური ტალღა → ეკრანი გამოეხმაურება → ტვინი სწავლობს',a*.7);
}

function s3(p){
  const a=Math.min(1,p*3);
  if(!nodes.length)initNet(W/2,H/2-5);
  conns.forEach((c,i)=>{if(p>i*.018)c.str=Math.min(1,c.str+c.spd);});
  nodes.forEach((n,i)=>{if(p>i*.04)n.str=Math.min(1,n.str+.014);});
  drawBrain(W/2,H/2-5,.9,a*.35,null);
  conns.forEach(c=>{if(c.str<=0)return;const a=nodes[c.i],b=nodes[c.j];ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=rgb(BLUE,c.str*.55);ctx.lineWidth=c.str*2.5;ctx.stroke();});
  nodes.forEach(n=>{if(n.str<=0)return;if(n.str>.6)glow(BLUE,10+n.str*8);ctx.beginPath();ctx.arc(n.x,n.y,2.5+n.str*4,0,Math.PI*2);ctx.fillStyle=rgb(BLUE,n.str*.85);ctx.fill();noGlow();});
  if(p>.55){const qa=(p-.55)/.45;ctx.fillStyle=rgb(BLUE,qa*.55);ctx.font='italic 9px system-ui';ctx.textAlign='center';ctx.fillText('"Neurons that fire together, wire together" — Hebb, 1949',W/2,H-22);}
  lbl('სინაფსური კავშირები მყარდება — ნეიროპლასტიურობა',a*.7);
}

function s4(p){
  const a=Math.min(1,p*3);
  const gs=(.25+Math.sin(t*.055)*.12)*a;
  drawBrain(W/2,H/2-8,.88,a*.85,GOLD,gs*30);
  if(p>.15)pBefore(60,(p-.15)/.85);
  if(p>.45)pAfter(W-60,(p-.45)/.55);
  if(p>.38){const aa=(p-.38)/.62;ctx.fillStyle=rgb(GOLD,aa*.6);ctx.font='22px system-ui';ctx.textAlign='center';ctx.fillText('→',W/2,H/2+115);}
  if(p>.82&&Math.random()<.15){burst(W/2,H/2-8,GOLD,6);burst(W/2,H/2-8,GREEN,4);}
  tickP();
  lbl('ახალი ნეიროლოგიური ნიმუში — გრძელვადიანი, სტაბილური',a*.7);
}
function pBefore(cx,a){
  ctx.fillStyle=rgb(GOLD,a*.35);ctx.font='8.5px system-ui';ctx.textAlign='center';ctx.fillText('მანამდე',cx,75);
  waveL(cx-65,110,130,4.8,16,t*.09,[220,120,60],a*.75);waveL(cx-65,150,130,18,3,t*.09,BLUE,a*.75);
  ctx.fillStyle=rgb(AMBER,a*.6);ctx.font='8px system-ui';ctx.textAlign='center';ctx.fillText('Theta ↑',cx,100);ctx.fillStyle=rgb(BLUE,a*.6);ctx.fillText('Beta ↓',cx,140);
}
function pAfter(cx,a){
  ctx.fillStyle=rgb(GREEN,a*.35);ctx.font='8.5px system-ui';ctx.textAlign='center';ctx.fillText('შემდეგ',cx,75);
  waveL(cx-65,110,130,5,8,t*.09,AMBER,a*.75);waveL(cx-65,150,130,19,9,t*.09,BLUE,a*.75);
  ctx.fillStyle=rgb(AMBER,a*.6);ctx.font='8px system-ui';ctx.textAlign='center';ctx.fillText('Theta ↓',cx,100);ctx.fillStyle=rgb(BLUE,a*.6);ctx.fillText('Beta ↑',cx,140);
  if(a>.65){const ca=(a-.65)/.35;glow(GREEN,14);ctx.fillStyle=rgb(GREEN,ca*.9);ctx.font=`bold ${12+ca*3}px system-ui`;ctx.textAlign='center';ctx.fillText('✓ ბალანსი',cx,195);noGlow();}
}

function lbl(txt,a){ctx.fillStyle=rgb(GOLD,a*.55);ctx.font='9px system-ui';ctx.textAlign='center';ctx.fillText(txt,W/2,H-8);}

const STAGES=[s0,s1,s2,s3,s4];

function updateUI(){
  for(let i=0;i<NUM_STAGES;i++){const d=document.getElementById(`nd${i}`);if(d)d.className='nfb-dot'+(i===stage?' active':'');}
  const el=document.getElementById('nfb-lbl');if(el)el.textContent=LABELS[stage];
}

function loop(){
  ctx.fillStyle='#07070e';ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(201,169,110,.025)';ctx.lineWidth=1;
  for(let x=0;x<W;x+=50){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
  for(let y=0;y<H;y+=50){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  ctx.fillStyle=rgb(GOLD,.2);ctx.font='bold 9px system-ui';ctx.textAlign='right';ctx.fillText(`${stage+1}/${NUM_STAGES}`,W-12,18);
  STAGES[stage](Math.min(1,sT/STAGE_DUR));
  ctx.fillStyle=rgb(GOLD,.08);ctx.fillRect(0,H-2,W,2);
  ctx.fillStyle=rgb(GOLD,.55);ctx.fillRect(0,H-2,W*((stage+Math.min(1,sT/STAGE_DUR))/NUM_STAGES),2);
  t++;sT++;
  if(sT>=STAGE_DUR){sT=0;stage=(stage+1)%NUM_STAGES;if(stage===3)initNet(W/2,H/2-5);rwCount=0;updateUI();}
  requestAnimationFrame(loop);
}
updateUI();loop();
})();
