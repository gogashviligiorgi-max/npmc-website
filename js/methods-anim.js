(function(){
  var canvas = document.getElementById('nfb-loop-c');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var W = 510, H = 380, cx = 255, cy = 180;
  var GOLD = '#C9A84C', LIGHT = '#e8d8a0';
  var R = 118;      // loop radius
  var NR = 40;      // node circle radius
  var LOFF = 55;    // label offset from node center

  var NODES = [
    { a: -Math.PI/2, label: 'ტვინი',   sub: 'EEG ტალღები',     phase: 'ტვინი გამოსცემს EEG ტალღებს',           color: '#4a9eff', draw: drawBrain  },
    { a: 0,          label: 'ანალიზი', sub: 'კომპიუტერი',       phase: 'კომპიუტერი ანალიზს ატარებს',            color: '#7c5cbf', draw: drawChip   },
    { a: Math.PI/2,  label: 'ჯილდო',  sub: 'ეკრანი ეხმიანება', phase: 'ეკრანი ჩნდება — ტვინი იღებს ჯილდოს', color: '#3dbb6e', draw: drawScreen },
    { a: Math.PI,    label: 'სწავლა',  sub: 'ნეიროპლასტიკა',   phase: 'ტვინი ახალ ნიმუშს იმახსოვრებს',        color: GOLD,      draw: drawNeural },
  ];
  NODES.forEach(function(n){ n.x = cx + R*Math.cos(n.a); n.y = cy + R*Math.sin(n.a); });

  var t = 0, SPEED = 0.0028, lastSeg = -1;
  var glow = [0,0,0,0];
  var phaseEl = document.getElementById('nfb-phase');

  function hexRgb(h){ return parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16); }

  function drawBrain(x,y,r,bright){
    ctx.save(); ctx.translate(x,y);
    ctx.strokeStyle = bright ? '#80c4ff' : 'rgba(74,158,255,.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r*.55,r*.1);
    ctx.bezierCurveTo(-r*.9,-r*.5,-r*.1,-r*.9,r*.15,-r*.75);
    ctx.bezierCurveTo(r*.5,-r*.9,r*.9,-r*.4,r*.7,r*.05);
    ctx.bezierCurveTo(r*.9,r*.5,r*.4,r*.8,r*.1,r*.6);
    ctx.bezierCurveTo(-r*.1,r*.8,-r*.7,r*.7,-r*.55,r*.1);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,-r*.6); ctx.bezierCurveTo(r*.05,-r*.2,-r*.05,r*.2,0,r*.55); ctx.stroke();
    ctx.restore();
  }

  function drawChip(x,y,r,bright){
    ctx.save(); ctx.translate(x,y);
    ctx.strokeStyle = bright ? '#b89de8' : 'rgba(124,92,191,.6)';
    ctx.lineWidth = 1.8;
    var s=r*.65, pin=r*.22;
    ctx.strokeRect(-s,-s,s*2,s*2);
    [-s*.5,0,s*.5].forEach(function(p){
      ctx.beginPath(); ctx.moveTo(-s,p); ctx.lineTo(-s-pin,p); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s,p);  ctx.lineTo(s+pin,p);  ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p,-s); ctx.lineTo(p,-s-pin); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p,s);  ctx.lineTo(p,s+pin);  ctx.stroke();
    });
    if(bright){ ctx.strokeStyle='rgba(180,150,255,.8)'; ctx.beginPath(); ctx.moveTo(-s*.4,0); ctx.lineTo(s*.4,0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0,-s*.4); ctx.lineTo(0,s*.4); ctx.stroke(); }
    ctx.restore();
  }

  function drawScreen(x,y,r,bright){
    ctx.save(); ctx.translate(x,y);
    ctx.strokeStyle = bright ? '#7be8a0' : 'rgba(61,187,110,.55)';
    ctx.lineWidth = 1.8;
    var w=r*.85,h=r*.62;
    ctx.strokeRect(-w,-h,w*2,h*2);
    ctx.beginPath(); ctx.moveTo(0,h); ctx.lineTo(0,h+r*.28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r*.32,h+r*.28); ctx.lineTo(r*.32,h+r*.28); ctx.stroke();
    if(bright){ ctx.fillStyle='rgba(120,235,155,.85)'; ctx.beginPath(); ctx.moveTo(-r*.18,-r*.32); ctx.lineTo(-r*.18,r*.22); ctx.lineTo(r*.32,-r*.05); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }

  function drawNeural(x,y,r,bright){
    ctx.save(); ctx.translate(x,y);
    ctx.strokeStyle = bright ? LIGHT : 'rgba(201,168,76,.5)';
    ctx.lineWidth = 1.6;
    var pts=[[-r*.5,-r*.3],[r*.4,-r*.5],[r*.6,r*.1],[-r*.1,r*.6],[-r*.6,r*.2]];
    pts.forEach(function(p,i){
      [1,2].forEach(function(d){
        var q=pts[(i+d)%pts.length];
        ctx.globalAlpha=bright?.7:.3;
        ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(q[0],q[1]); ctx.stroke();
      });
    });
    ctx.globalAlpha=1;
    pts.forEach(function(p){ ctx.fillStyle=bright?GOLD:'rgba(201,168,76,.45)'; ctx.beginPath(); ctx.arc(p[0],p[1],bright?3.5:2.2,0,Math.PI*2); ctx.fill(); });
    ctx.restore();
  }

  function drawNodeCircle(n,g){
    if(g>0.01){
      var grd=ctx.createRadialGradient(n.x,n.y,NR*.5,n.x,n.y,NR*2);
      grd.addColorStop(0,n.color+Math.round(g*120).toString(16).padStart(2,'0'));
      grd.addColorStop(1,'transparent');
      ctx.fillStyle=grd; ctx.beginPath(); ctx.arc(n.x,n.y,NR*2,0,Math.PI*2); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(n.x,n.y,NR,0,Math.PI*2);
    ctx.strokeStyle=g>.4?n.color:'rgba(255,255,255,.15)';
    ctx.lineWidth=g>.4?2.2:1.5;
    ctx.fillStyle=g>.4?'rgba('+hexRgb(n.color)+','+(g*.18).toFixed(2)+')':'rgba(255,255,255,.04)';
    ctx.fill(); ctx.stroke();
  }

  function drawLabel(n,g){
    var dx=n.x-cx, dy=n.y-cy, len=Math.sqrt(dx*dx+dy*dy);
    var lx=n.x+(dx/len)*LOFF, ly=n.y+(dy/len)*LOFF;
    ctx.textAlign='center';
    ctx.fillStyle=g>.4?n.color:'rgba(255,255,255,.55)';
    ctx.font="600 12px 'Segoe UI',sans-serif"; ctx.fillText(n.label,lx,ly);
    ctx.fillStyle='rgba(255,255,255,.35)';
    ctx.font="10px 'Segoe UI',sans-serif"; ctx.fillText(n.sub,lx,ly+15);
  }

  function drawArrow(angle,color,alpha){
    var ax=cx+R*Math.cos(angle), ay=cy+R*Math.sin(angle);
    var tx=-Math.sin(angle), ty=Math.cos(angle), s=7;
    ctx.save(); ctx.globalAlpha=alpha; ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(ax+tx*s,ay+ty*s);
    ctx.lineTo(ax-tx*s*.5-ty*s*.6,ay-ty*s*.5+tx*s*.6);
    ctx.lineTo(ax-tx*s*.5+ty*s*.6,ay-ty*s*.5-tx*s*.6);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  function frame(){
    ctx.clearRect(0,0,W,H);
    t=(t+SPEED)%1;
    var seg=Math.floor(t*4)%4;
    var ballAngle=-Math.PI/2+t*Math.PI*2;

    NODES.forEach(function(n,i){ glow[i]=i===seg?Math.min(1,glow[i]+.06):Math.max(0,glow[i]-.025); });

    if(seg!==lastSeg){ lastSeg=seg; if(phaseEl) phaseEl.textContent=NODES[seg].phase; }

    // base ring
    ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2);
    ctx.strokeStyle='rgba(255,255,255,.07)'; ctx.lineWidth=1; ctx.stroke();

    // faded completed arcs
    for(var i=0;i<4;i++){
      if(i===seg) continue;
      var a1=NODES[i].a, a2=NODES[(i+1)%4].a;
      ctx.beginPath(); ctx.arc(cx,cy,R,a1,a2);
      ctx.strokeStyle=NODES[i].color; ctx.lineWidth=1.5; ctx.globalAlpha=.18; ctx.stroke(); ctx.globalAlpha=1;
    }

    // active trail arc
    ctx.beginPath(); ctx.arc(cx,cy,R,NODES[seg].a,ballAngle);
    ctx.strokeStyle=NODES[seg].color; ctx.lineWidth=2.5; ctx.globalAlpha=.65; ctx.stroke(); ctx.globalAlpha=1;

    // arrow indicators
    NODES.forEach(function(n,i){
      var a1=n.a, a2=NODES[(i+1)%4].a;
      drawArrow(a1+(a2-a1)*.5,n.color,i===seg?.8:.2);
    });

    // center text
    ctx.textAlign='center'; ctx.fillStyle='rgba(255,255,255,.12)';
    ctx.font="600 10px 'Segoe UI',sans-serif";
    ctx.fillText('ოპერანტული',cx,cy-9); ctx.fillText('კონდიციონირება',cx,cy+7);

    // nodes
    NODES.forEach(function(n,i){ drawNodeCircle(n,glow[i]); n.draw(n.x,n.y,20,glow[i]>.5); drawLabel(n,glow[i]); });

    // signal ball
    var bx=cx+R*Math.cos(ballAngle), by=cy+R*Math.sin(ballAngle);
    var grd=ctx.createRadialGradient(bx,by,0,bx,by,16);
    grd.addColorStop(0,NODES[seg].color); grd.addColorStop(1,'transparent');
    ctx.fillStyle=grd; ctx.globalAlpha=.45; ctx.beginPath(); ctx.arc(bx,by,16,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(bx,by,4,0,Math.PI*2); ctx.fill();

    requestAnimationFrame(frame);
  }
  var nfbStarted = false;
  var nfbPanel = document.getElementById('tab-nfb');
  function tryStartNfb() {
    if (!nfbStarted && nfbPanel && nfbPanel.classList.contains('active')) {
      nfbStarted = true;
      requestAnimationFrame(frame);
    }
  }
  if (nfbPanel) {
    new MutationObserver(tryStartNfb).observe(nfbPanel, { attributes: true, attributeFilter: ['class'] });
  }
  window.addEventListener('npmc-tab-open', function(e) {
    if (e.detail === 'nfb') tryStartNfb();
  });
  tryStartNfb();
})();

/* ── QEEG Psychotherapy Brain Animation ─────────────────────── */
(function(){
  var cv = document.getElementById('psycho-brain-c');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  var W=510, H=380, CX=255, CY=185, GOLD='#C9A84C', DT=1/60;
  var elapsed=0, lastIdx=-1;
  var phaseEl = document.getElementById('psycho-phase');

  var REGIONS = [
    { id:'pfc', label:'PFC', sub:'Prefrontal Cortex', x:CX,       y:CY-82,  r:34, color:'#4a9eff', therapy:'CBT',  phaseLabel:'CBT — PFC კორექცია' },
    { id:'amy', label:'AMY', sub:'Amygdala',          x:CX-90,    y:CY+42,  r:29, color:'#e07070', therapy:'EMDR', phaseLabel:'EMDR — Amygdala რეგულაცია' },
    { id:'acc', label:'ACC', sub:'Ant. Cingulate',    x:CX+82,    y:CY+28,  r:29, color:'#3fcca0', therapy:'ACT',  phaseLabel:'ACT — ACC სტაბილიზაცია' },
  ];
  var st = REGIONS.map(function(){ return { chaos:0.8, glow:0, wOff:Math.random()*10 }; });
  var PHASE_DUR = 4.5;

  function hexRgb(h){ return parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16); }

  function getPhase(){
    var total = PHASE_DUR*REGIONS.length;
    var tMod  = elapsed % total;
    var idx   = Math.floor(tMod/PHASE_DUR);
    var phaseT= (tMod%PHASE_DUR)/PHASE_DUR;
    return {idx:idx, phaseT:phaseT};
  }

  function roundRect(x,y,w,h,r){
    ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
    ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
    ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
    ctx.closePath();
  }

  function drawBrain(){
    ctx.beginPath();
    ctx.ellipse(CX,CY,148,130,0,0,Math.PI*2);
    var bg=ctx.createRadialGradient(CX,CY-20,20,CX,CY,155);
    bg.addColorStop(0,'rgba(22,18,50,.95)'); bg.addColorStop(1,'rgba(8,8,20,.98)');
    ctx.fillStyle=bg; ctx.fill();
    ctx.strokeStyle='rgba(201,169,110,.38)'; ctx.lineWidth=1.6; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(CX-2,CY-122); ctx.bezierCurveTo(CX+8,CY-55,CX-8,CY+55,CX-2,CY+122);
    ctx.strokeStyle='rgba(201,169,110,.18)'; ctx.lineWidth=1; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(CX-148,CY+5); ctx.bezierCurveTo(CX-80,CY-20,CX-30,CY-40,CX,CY-50);
    ctx.strokeStyle='rgba(201,169,110,.08)'; ctx.lineWidth=1; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(CX+148,CY+5); ctx.bezierCurveTo(CX+80,CY-20,CX+30,CY-40,CX,CY-50);
    ctx.strokeStyle='rgba(201,169,110,.08)'; ctx.lineWidth=1; ctx.stroke();
  }

  function drawWaveStrip(reg,s,isActive){
    var dx=reg.x-CX, dy=reg.y-CY;
    var len=Math.sqrt(dx*dx+dy*dy)||1;
    var nx=dx/len, ny=dy/len;
    var px=-ny, py=nx;
    var sx=reg.x+nx*(reg.r+5), sy=reg.y+ny*(reg.r+5);
    var wLen=48, amp=isActive?(8+s.chaos*10):4, steps=38;
    ctx.save();
    ctx.globalAlpha=isActive?0.88:0.28;
    ctx.strokeStyle=reg.color; ctx.lineWidth=1.6;
    ctx.beginPath();
    for(var i=0;i<=steps;i++){
      var frac=i/steps;
      var wx=sx+nx*wLen*frac, wy=sy+ny*wLen*frac;
      var angle=frac*Math.PI*5+s.wOff;
      var chaos=Math.sin(angle*2.1+1.2)*s.chaos*amp*0.6;
      var smooth=Math.sin(angle)*amp*0.5;
      var yOff=smooth+(isActive?chaos:0);
      var fx=wx+px*yOff, fy=wy+py*yOff;
      if(i===0) ctx.moveTo(fx,fy); else ctx.lineTo(fx,fy);
    }
    ctx.stroke(); ctx.restore();
  }

  function drawRegion(reg,s,isActive){
    var x=reg.x, y=reg.y, r=reg.r, color=reg.color;
    if(s.glow>0.02){
      var gr=ctx.createRadialGradient(x,y,r*0.4,x,y,r*2.6);
      gr.addColorStop(0,color+Math.round(s.glow*100).toString(16).padStart(2,'0'));
      gr.addColorStop(1,'transparent');
      ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(x,y,r*2.6,0,Math.PI*2); ctx.fill();
    }
    if(isActive&&s.chaos>0.25){
      var pulsR=r+7+Math.sin(elapsed*9)*3.5*s.chaos;
      ctx.beginPath(); ctx.arc(x,y,pulsR,0,Math.PI*2);
      ctx.strokeStyle=color+'55'; ctx.lineWidth=1.5; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=isActive?'rgba('+hexRgb(color)+','+(0.07+s.glow*0.15).toFixed(2)+')':'rgba(255,255,255,0.025)';
    ctx.fill();
    ctx.strokeStyle=isActive?color:'rgba(255,255,255,0.20)';
    ctx.lineWidth=isActive?2.2:1.3; ctx.stroke();
    ctx.textAlign='center';
    ctx.fillStyle=isActive?color:'rgba(255,255,255,0.5)';
    ctx.font='700 12px Segoe UI'; ctx.fillText(reg.label,x,y+4);
    ctx.fillStyle=isActive?'rgba(255,255,255,.65)':'rgba(255,255,255,.25)';
    ctx.font='9.5px Segoe UI'; ctx.fillText(reg.sub,x,y+r+15);
  }

  function drawConnections(activeIdx){
    for(var i=0;i<REGIONS.length;i++){
      for(var j=i+1;j<REGIONS.length;j++){
        var a=REGIONS[i], b=REGIONS[j];
        ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
        var isInv=i===activeIdx||j===activeIdx;
        ctx.strokeStyle=isInv?'rgba(255,255,255,0.10)':'rgba(255,255,255,0.04)';
        ctx.lineWidth=1; ctx.stroke();
      }
    }
  }

  function drawTherapyPulse(reg,phaseT){
    if(phaseT<0.22||phaseT>0.78) return;
    var prog=(phaseT-0.22)/0.56;
    var srcX=CX, srcY=28;
    var bx=srcX+(reg.x-srcX)*prog, by=srcY+(reg.y-srcY)*prog;
    var gr=ctx.createRadialGradient(bx,by,0,bx,by,15);
    gr.addColorStop(0,reg.color); gr.addColorStop(1,'transparent');
    ctx.fillStyle=gr; ctx.globalAlpha=0.55*Math.sin(prog*Math.PI);
    ctx.beginPath(); ctx.arc(bx,by,15,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1; ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.arc(bx,by,3.8,0,Math.PI*2); ctx.fill();
  }

  function drawHeader(reg,phaseT){
    var alpha=Math.min(1,phaseT*5);
    ctx.save(); ctx.globalAlpha=alpha;
    roundRect(CX-44,8,88,24,12);
    ctx.fillStyle='rgba('+hexRgb(reg.color)+',0.12)'; ctx.fill();
    ctx.strokeStyle='rgba('+hexRgb(reg.color)+',0.35)'; ctx.lineWidth=1; ctx.stroke();
    ctx.textAlign='center'; ctx.fillStyle=reg.color;
    ctx.font='700 13px Segoe UI'; ctx.fillText(reg.therapy,CX,25);
    ctx.restore();
  }

  function drawCenter(){
    ctx.textAlign='center'; ctx.fillStyle='rgba(255,255,255,.07)';
    ctx.font='600 10px Segoe UI';
    ctx.fillText('QEEG-Based',CX,CY+6); ctx.fillText('Psychotherapy',CX,CY+20);
  }

  function frame(){
    ctx.clearRect(0,0,W,H);
    elapsed+=DT;
    var p=getPhase(), idx=p.idx, phaseT=p.phaseT;
    if(idx!==lastIdx){ lastIdx=idx; if(phaseEl) phaseEl.textContent=REGIONS[idx].phaseLabel; }
    REGIONS.forEach(function(reg,i){
      var s=st[i], isActive=i===idx;
      s.wOff+=isActive?0.09:0.03;
      if(isActive){
        var target=phaseT<0.28?1.0:phaseT>0.80?0.05:1-(phaseT-0.28)/0.52;
        s.chaos+=(target-s.chaos)*0.06;
        s.glow+=(0.92-s.glow)*0.05;
      } else {
        s.chaos+=(0.55-s.chaos)*0.02;
        s.glow+=(0-s.glow)*0.05;
      }
    });
    drawBrain();
    drawConnections(idx);
    REGIONS.forEach(function(reg,i){ drawWaveStrip(reg,st[i],i===idx); });
    drawTherapyPulse(REGIONS[idx],phaseT);
    drawCenter();
    drawHeader(REGIONS[idx],phaseT);
    REGIONS.forEach(function(reg,i){ drawRegion(reg,st[i],i===idx); });
    requestAnimationFrame(frame);
  }
  var psychoStarted = false;
  var psychoPanel = document.getElementById('tab-psycho');
  function tryStartPsycho() {
    if (!psychoStarted && psychoPanel && psychoPanel.classList.contains('active')) {
      psychoStarted = true;
      requestAnimationFrame(frame);
    }
  }
  if (psychoPanel) {
    new MutationObserver(tryStartPsycho).observe(psychoPanel, { attributes: true, attributeFilter: ['class'] });
  }
  window.addEventListener('npmc-tab-open', function(e) {
    if (e.detail === 'psycho') tryStartPsycho();
  });
  tryStartPsycho();
})();
