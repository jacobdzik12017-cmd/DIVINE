<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="UTF-8">
<title>DIE GLOCKE — SYS.07 SEQUENCE MODE</title>
<style>
  html,body{margin:0;height:100%;background:#05060a;overflow:hidden;font-family:'Courier New',monospace}
  #c{display:block;width:100vw;height:100vh}
  .panel{position:fixed;color:#d8b56a;background:rgba(5,8,14,.82);border:1px solid #6a5420;
         border-radius:6px;padding:10px 12px;font-size:12px;letter-spacing:1px}
  #left{top:14px;left:14px;width:238px;line-height:1.75}
  #left h2{margin:0 0 6px;font-size:14px;color:#f0cf7e;letter-spacing:3px}
  .row{display:flex;justify-content:space-between}
  .on{color:#ffb347;text-shadow:0 0 6px #ff8c1a}
  #op{margin-top:8px;padding:5px 8px;border:1px solid #ffb347;border-radius:4px;
      color:#ffb347;background:rgba(255,150,40,.12);text-align:center;font-weight:bold}
  #right{top:14px;right:14px;width:210px}
  #right h2{margin:0 0 8px;font-size:13px;color:#f0cf7e;letter-spacing:2px;text-align:center}
  .orb{display:flex;align-items:center;gap:8px;padding:4px 6px;border-radius:4px;cursor:pointer}
  .orb.sel{background:rgba(240,207,126,.15);border:1px solid #f0cf7e}
  .dot{width:16px;height:16px;border-radius:50%;flex:0 0 16px;box-shadow:0 0 8px currentColor}
  #start{margin-top:8px;width:100%;padding:6px;background:#151005;color:#f0cf7e;
         border:1px solid #6a5420;border-radius:4px;cursor:pointer;font-family:inherit;letter-spacing:2px}
  #start:hover{background:#2a2008}
  #bottom{bottom:14px;left:50%;transform:translateX(-50%);text-align:center;font-size:12px;color:#8a7440}
  #legend{color:#c96a3a;letter-spacing:2px;margin-top:4px}
  #glocke{position:fixed;top:14px;left:50%;transform:translateX(-50%);cursor:pointer}
</style>
</head>
<body>
<canvas id="c"></canvas>

<div class="panel" id="left">
  <h2>SYS.07 // DIE GLOCKE</h2>
  <div class="row"><span>00 LISTEN_MODE</span><span>PASSIVE</span></div>
  <div class="row"><span>01 GRID_REF</span><span>LOCKED</span></div>
  <div class="row"><span>02 HARMONIC_7X</span><span>TUNE_LOCK</span></div>
  <div class="row"><span>03 CHALICE_RX</span><span>PASSIVE_COIL</span></div>
  <div class="row"><span>04 PRISM_OUT</span><span>SPLIT_SPECTRUM</span></div>
  <div class="row"><span>05 PLANET_BUS</span><span>COUPLED</span></div>
  <div class="row"><span>06 FLORAL_SYNC</span><span id="fs">—</span></div>
  <div class="row"><span>07 HOLO_EARTH</span><span>PROJECTED</span></div>
  <div id="op">08 OPERATOR: SLOW_DOWN &#9208;</div>
  <div id="status" style="margin-top:8px;color:#9db8d8">STAN: DRYF</div>
</div>

<div class="panel" id="glocke">GLOCKE (G): OFF</div>

<div class="panel" id="right">
  <h2>SEQUENCE 0–7</h2>
  <div id="orbs"></div>
  <button id="start">START SEQUENCE</button>
</div>

<div class="panel" id="bottom">
  STEROWANIE: &#8592;&#8594; skr&#281;t &nbsp; &#8593;&#8595; pr&#281;dko&#347;&#263; &nbsp; SPACJA = CATCH &nbsp; 0–7 = barwa
  <div id="legend">NOGI TRWA&#321;O NA ZIEMI — TO TYLKO SCIFI</div>
</div>

<script>
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let W,H;function fit(){W=cv.width=innerWidth;H=cv.height=innerHeight;}fit();onresize=fit;

// ---- SEKWENCJA 0-7 : barwa = parametry oceanu ----
const SEQ=[
 {n:'CISZA',        c:'#c8c8c8', a:0.15, k:0.030, spd:0.35, hz:0},
 {n:'CZERWONY',     c:'#e03a2a', a:0.45, k:0.038, spd:0.55, hz:130.8},
 {n:'POMARA\u0143CZOWY',c:'#f07f1a', a:0.60, k:0.046, spd:0.75, hz:146.8},
 {n:'\u017b\u00d3\u0141TY',     c:'#f0c820', a:0.75, k:0.054, spd:0.95, hz:164.8},
 {n:'ZIELONY',      c:'#3ac85a', a:0.90, k:0.062, spd:1.15, hz:196.0},
 {n:'NIEBIESKI',    c:'#3a7ae0', a:1.05, k:0.072, spd:1.35, hz:220.0},
 {n:'INDYGO',       c:'#7a3ae0', a:1.20, k:0.084, spd:1.60, hz:246.9},
 {n:'BIA\u0141Y HOLOGRAM',c:'#ffffff', a:1.35, k:0.098, spd:1.90, hz:329.6}
];
let seq=0;
const orbsEl=document.getElementById('orbs');
SEQ.forEach((s,i)=>{
  const d=document.createElement('div');d.className='orb';d.dataset.i=i;
  d.innerHTML='<span class="dot" style="background:'+s.c+';color:'+s.c+'"></span>'+
              '<span style="color:'+s.c+'">'+i+'</span><span style="color:#cbb27a;flex:1">'+s.n+'</span>';
  d.onclick=()=>setSeq(i);orbsEl.appendChild(d);
});
function setSeq(i){
  seq=i;
  [...orbsEl.children].forEach(o=>o.classList.toggle('sel',+o.dataset.i===i));
  document.getElementById('fs').textContent = i===7?'COHERENT':'—';
  if(glocke&&SEQ[i].hz)note(SEQ[i].hz,i===7);
}
setSeq(0);

// ---- start sequence: powoli 0 -> 7 ----
let seqTimer=null;
document.getElementById('start').onclick=()=>{
  clearInterval(seqTimer);let i=0;setSeq(0);
  seqTimer=setInterval(()=>{i++;if(i>7){clearInterval(seqTimer);return;}setSeq(i);},1500); // SLOW_DOWN
};

// ---- GLOCKE ----
let glocke=false;
const gEl=document.getElementById('glocke');
function toggleG(){glocke=!glocke;gEl.textContent='GLOCKE (G): '+(glocke?'ON':'OFF');}
gEl.onclick=toggleG;
let AC=null;
function note(f,chord){
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    const fs=chord?[f,f*1.25,f*1.5]:[f];
    fs.forEach(fr=>{
      const o=AC.createOscillator(),g=AC.createGain();
      o.type='sine';o.frequency.value=fr;
      g.gain.setValueAtTime(0.001,AC.currentTime);
      g.gain.exponentialRampToValueAtTime(0.06,AC.currentTime+0.03);
      g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+1.2);
      o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+1.25);
    });
  }catch(e){}
}

// ---- OCEAN: fale STA\u0141E (teren), Glocke tylko pulsuje ich wysoko\u015b\u0107 ----
const RIDGES=5,ridge=[];
for(let i=0;i<RIDGES;i++)ridge.push({z:(i+0.5)/RIDGES,ph:i*1.7,w:0.10+0.03*i,a:1-0.12*i});
function field(x,z,t){ // x,z w [0,1]; t tylko przy Glocke
  let h=0;
  for(const r of ridge){
    let amp=r.a;
    if(glocke){const p=(t*0.6)%1;amp*=Math.exp(-3*p)*Math.sin(2*Math.PI*p);} // puls + wygaszanie
    h+=amp*Math.sin((x*6+r.ph)*Math.PI*2+ (glocke?t*0.4:0))*Math.exp(-Math.pow((z-r.z)/r.w,2));
  }
  return h*SEQ[seq].a;
}
function slope(x,z,t){const e=0.004;return{dx:(field(x+e,z,t)-field(x-e,z,t))/(2*e),dz:(field(x,z+e,t)-field(x,z-e,t))/(2*e)};}

// ---- RIDER ----
const R={x:0.3,z:0.5,th:0,v:0.08,riding:false,trail:[],res:0};
const keys={};
addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();
  keys[e.key]=true;
  if(e.key===' ')catchKey=true;
  if(e.key==='g'||e.key==='G')toggleG();
  if(/^[0-7]$/.test(e.key))setSeq(+e.key);
});
addEventListener('keyup',e=>{keys[e.key]=false;if(e.key===' ')catchKey=false;});
let catchKey=false;

function step(dt,t){
  if(keys.ArrowLeft)R.th-=1.6*dt;
  if(keys.ArrowRight)R.th+=1.6*dt;
  if(keys.ArrowUp)R.v=Math.min(0.30,R.v+0.10*dt);
  if(keys.ArrowDown)R.v=Math.max(0.02,R.v-0.12*dt);
  R.x+=Math.cos(R.th)*R.v*dt;R.z+=Math.sin(R.th)*R.v*dt;
  R.x=(R.x+1)%1;R.z=Math.min(0.97,Math.max(0.03,R.z));

  const s=slope(R.x,R.z,t),n=Math.hypot(s.dx,s.dz)||1e-9;
  const crest=Math.atan2(s.dz,s.dx); // kierunek grzbietu (wzd\u0142\u0107 poziomic)
  R.res=Math.cos(angDiff(R.th,crest))* Math.exp(-Math.pow((R.v-SEQ[seq].spd*0.5)/0.25,2)/2);
  if(catchKey&&R.res>0.85){R.riding=true;R.th=crest;R.v=SEQ[seq].spd*0.5;}
  if(R.riding){R.trail.push([R.x,R.z]);if(R.trail.length>90)R.trail.shift();
    if(!catchKey||R.res<0.6){R.riding=false;R.trail=[];}}
  R.h=field(R.x,R.z,t);
}
function angDiff(a,b){let d=(a-b)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d;}

// ---- RENDER ----
function draw(t){
  ctx.fillStyle='#05060a';ctx.fillRect(0,0,W,H);
  const horizon=H*0.30,depth=H*0.68,cols=90,rows=26;
  // gwiazdy
  for(let i=0;i<60;i++){const sx=(i*7919%W),sy=(i*104729%horizon);
    ctx.fillStyle='rgba(220,200,160,'+(0.15+0.5*Math.abs(Math.sin(i+t)))+')';ctx.fillRect(sx,sy,1.4,1.4);}
  const col=SEQ[seq].c;
  for(let r=rows;r>=0;r--){
    const zr=r/rows, y0=horizon+depth*Math.pow(zr,1.35), scale=depth*Math.pow(zr,1.35)/zr/ (depth+1e-9);
    ctx.beginPath();
    for(let cI=0;cI<=cols;cI++){
      const xr=cI/cols;
      const px=W*(0.5+(xr-0.5)*(0.25+0.75*zr));
      const h=field(xr,zr,glocke?t:0);
      const py=y0-h*H*0.045*(0.4+zr);
      cI?ctx.lineTo(px,py):ctx.moveTo(px,py);
    }
    ctx.strokeStyle=col;ctx.globalAlpha=0.10+0.5*zr;ctx.lineWidth=1+1.4*zr;ctx.stroke();ctx.globalAlpha=1;
  }
  // rider
  const px=W*(0.5+(R.x-0.5)*(0.25+0.75*R.z));
  const py=horizon+depth*Math.pow(R.z,1.35)-R.h*H*0.045*(0.4+R.z);
  if(R.riding){ctx.strokeStyle=col;ctx.globalAlpha=0.7;ctx.lineWidth=2;ctx.beginPath();
    R.trail.forEach((p,i)=>{const tx=W*(0.5+(p[0]-0.5)*(0.25+0.75*p[1]));
      const ty=horizon+depth*Math.pow(p[1],1.35)-field(p[0],p[1],glocke?t:0)*H*0.045*(0.4+p[1]);
      i?ctx.lineTo(tx,ty):ctx.moveTo(tx,ty);});ctx.stroke();ctx.globalAlpha=1;}
  const glow=ctx.createRadialGradient(px,py,0,px,py,R.riding?26:16);
  glow.addColorStop(0,'#fff8d8');glow.addColorStop(0.4,col);glow.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=glow;ctx.beginPath();ctx.arc(px,py,R.riding?26:16,0,7);ctx.fill();
  // pasek rezonansu
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(W/2-80,H-58,160,8);
  ctx.fillStyle=R.res>0.85?'#7fe07f':col;ctx.fillRect(W/2-80,H-58,160*Math.max(0,R.res),8);
}

let last=0;
function loop(ts){
  const t=ts/1000,dt=Math.min(0.05,t-last||0.016);last=t;
  step(dt,t);draw(t);
  const st=document.getElementById('status');
  st.textContent='STAN: '+(R.riding?'RIDING THE CREST':'DRYF')+'  |  BARWA: '+SEQ[seq].n;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
</script>
</body>
</html>