/* SPACE EXPLORER – behaviour for the supplied index.html.
   Planet and galaxy pictures are drawn on <canvas> at load time, so every planet gets its own
   correct, unique, offline-safe image (the remote photos were duplicated/unreliable). */
'use strict';
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];

/* ---------- Planet data (rounded NASA reference values) ---------- */
const PLANETS = {
 mercury:{n:'Mercury',type:'Terrestrial planet',pos:'1st',d:'4,879 km',dist:'57.9 million km (0.39 AU)',year:'88 Earth days',
  desc:'The smallest planet and the closest to the Sun. It has a heavily cratered surface and almost no atmosphere to hold in heat.',
  facts:['One solar day (sunrise to sunrise) lasts about 176 Earth days.','Surface temperatures swing from about 430 °C by day to about −180 °C at night.']},
 venus:{n:'Venus',type:'Terrestrial planet',pos:'2nd',d:'12,104 km',dist:'108.2 million km (0.72 AU)',year:'225 Earth days',
  desc:'A rocky planet wrapped in thick carbon-dioxide clouds that trap heat in a runaway greenhouse effect.',
  facts:['At about 465 °C, its surface is hotter than Mercury’s.','It rotates backwards compared with most planets, and a day is longer than its year.']},
 earth:{n:'Earth',type:'Terrestrial planet',pos:'3rd',d:'12,742 km',dist:'149.6 million km (1 AU)',year:'365.25 days',
  desc:'Our home and the only world currently known to support life, with liquid-water oceans and a protective magnetic field.',
  facts:['About 71% of its surface is covered by water.','Its average distance from the Sun defines one astronomical unit (AU).']},
 mars:{n:'Mars',type:'Terrestrial planet',pos:'4th',d:'6,779 km',dist:'227.9 million km (1.52 AU)',year:'687 Earth days',
  desc:'A cold desert world with a thin atmosphere and clear evidence of ancient rivers and lakes.',
  facts:['Olympus Mons, about 22 km high, is the tallest known volcano in the Solar System.','Its red colour comes from iron oxide in its dust.']},
 jupiter:{n:'Jupiter',type:'Gas giant',pos:'5th',d:'139,820 km',dist:'778.5 million km (5.2 AU)',year:'About 11.9 Earth years',
  desc:'The largest planet, made mostly of hydrogen and helium, with powerful storms and bands of clouds.',
  facts:['The Great Red Spot is a storm larger than Earth, observed for centuries.','Its mass is more than twice that of all other planets combined.']},
 saturn:{n:'Saturn',type:'Gas giant',pos:'6th',d:'116,460 km',dist:'1.43 billion km (9.58 AU)',year:'About 29.4 Earth years',
  desc:'A gas giant famous for its bright rings, made mostly of water-ice particles.',
  facts:['Its average density is lower than that of water.','Its moon Titan has a dense atmosphere and lakes of liquid methane.']},
 uranus:{n:'Uranus',type:'Ice giant',pos:'7th',d:'50,724 km',dist:'2.87 billion km (19.2 AU)',year:'About 84 Earth years',
  desc:'An ice giant whose methane-rich atmosphere gives it a pale cyan colour. It orbits tilted on its side.',
  facts:['Its axis is tilted about 98°.','Voyager 2 is the only spacecraft to have visited it, in 1986.']},
 neptune:{n:'Neptune',type:'Ice giant',pos:'8th',d:'49,244 km',dist:'4.50 billion km (30.1 AU)',year:'About 164.8 Earth years',
  desc:'The most distant planet, a cold blue ice giant with the fastest winds measured in the Solar System.',
  facts:['Winds reach about 2,000 km/h.','It was located in 1846 after mathematical predictions of its pull on Uranus.']}
};

/* ---------- Procedural artwork ---------- */
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function makeCanvas(w,h){ const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function starfield(x,w,h,r,n=160){
  const g = x.createRadialGradient(w*.6,h*.4,0,w/2,h/2,w*.8); g.addColorStop(0,'#0d1a44'); g.addColorStop(1,'#01030a');
  x.fillStyle = g; x.fillRect(0,0,w,h);
  for (let i=0;i<n;i++){ x.globalAlpha = r()*.8+.15; x.fillStyle = r()>.8 ? '#bcd4ff' : '#fff'; x.beginPath(); x.arc(r()*w,r()*h,r()*1.3+.2,0,7); x.fill(); }
  x.globalAlpha = 1;
}
function bands(x,cx,cy,R,cols,r,wob=6){
  let y = cy-R; while (y < cy+R){ const bh = 14 + r()*34; x.fillStyle = cols[Math.floor(r()*cols.length)]; x.globalAlpha = .55+r()*.4;
    x.beginPath(); x.moveTo(cx-R,y); for (let px=cx-R; px<=cx+R; px+=20) x.lineTo(px, y+Math.sin(px*.03+y)*wob); x.lineTo(cx+R,y+bh); x.lineTo(cx-R,y+bh); x.fill(); y += bh*.8; }
  x.globalAlpha = 1;
}
function blob(x,px,py,rad,col,r){ x.fillStyle = col; x.beginPath(); for (let a=0;a<6.3;a+=.5){ const q = rad*(.6+r()*.7); x.lineTo(px+Math.cos(a)*q, py+Math.sin(a)*q*.8); } x.fill(); }
function planetArt(key){
  const W=900,H=600,[c,x]=makeCanvas(W,H), r=rng(key.length*977+key.charCodeAt(0)), cx=W/2, cy=H/2;
  const R = {jupiter:240,saturn:165,mercury:170,mars:190,venus:205,earth:215,uranus:200,neptune:200}[key];
  starfield(x,W,H,r);
  const ring = (back) => { // Saturn / Uranus rings; back half is drawn before the planet, front half after
    const rings = key==='saturn' ? [[1.35,1.55,'rgba(210,190,150,.35)'],[1.6,1.95,'rgba(236,216,170,.75)'],[2.0,2.25,'rgba(200,180,140,.5)']] : [[1.5,1.58,'rgba(200,230,240,.3)']];
    x.save(); x.translate(cx,cy); x.rotate(key==='saturn' ? -.35 : -1.35);
    for (const [a,b,col] of rings){ x.strokeStyle = col; x.lineWidth = (b-a)*R; const m = (a+b)/2; x.beginPath(); x.ellipse(0,0,m*R,m*R*.28,0,back?Math.PI:0,back?2*Math.PI:Math.PI); x.stroke(); }
    x.restore();
  };
  if (key==='saturn'||key==='uranus') ring(true);
  x.save(); x.beginPath(); x.arc(cx,cy,R,0,7); x.clip();
  const base = {mercury:['#b9b0a6','#5a524b'],venus:['#f5d9a0','#a8692a'],earth:['#4aa3ff','#0a2a6e'],mars:['#e4885a','#6a2414'],jupiter:['#d9b28a','#7a4a2c'],saturn:['#ecd8a8','#9a7a42'],uranus:['#b0eef2','#3a8c99'],neptune:['#5b84ff','#13237f']}[key];
  const g = x.createRadialGradient(cx-R*.3,cy-R*.3,R*.1,cx,cy,R); g.addColorStop(0,base[0]); g.addColorStop(1,base[1]); x.fillStyle = g; x.fillRect(cx-R,cy-R,2*R,2*R);
  if (key==='mercury'||key==='mars'){ for (let i=0;i<(key==='mercury'?70:28);i++){ const px=cx+(r()-.5)*2*R, py=cy+(r()-.5)*2*R, cr=4+r()*(key==='mercury'?20:14);
    x.fillStyle='rgba(0,0,0,.28)'; x.beginPath(); x.arc(px,py,cr,0,7); x.fill(); x.strokeStyle='rgba(255,255,255,.22)'; x.lineWidth=1.5; x.beginPath(); x.arc(px-1,py-1,cr,3.4,5.6); x.stroke(); }
    if (key==='mars'){ for (let i=0;i<5;i++) blob(x,cx+(r()-.5)*R,cy+(r()-.3)*R,40+r()*40,'rgba(70,25,15,.4)',r); x.fillStyle='rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(cx,cy-R*.95,R*.38,R*.16,0,0,7); x.fill(); } }
  if (key==='venus'){ x.lineWidth=14; for (let i=0;i<26;i++){ x.strokeStyle=`rgba(${r()>.5?'255,240,200':'160,90,30'},.22)`; const y=cy-R+r()*2*R; x.beginPath(); x.moveTo(cx-R,y); x.bezierCurveTo(cx-R*.4,y-50+r()*100,cx+R*.3,y-50+r()*100,cx+R,y+r()*60-30); x.stroke(); } }
  if (key==='earth'){ for (let i=0;i<9;i++) blob(x,cx+(r()-.5)*1.4*R,cy+(r()-.5)*1.3*R,40+r()*55,r()>.35?'#3f8f4e':'#b59a62',r);
    x.fillStyle='rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(cx,cy-R*.97,R*.35,R*.12,0,0,7); x.fill(); x.beginPath(); x.ellipse(cx,cy+R*.98,R*.3,R*.1,0,0,7); x.fill();
    x.lineWidth=16; x.lineCap='round'; for (let i=0;i<22;i++){ x.strokeStyle=`rgba(255,255,255,${.25+r()*.4})`; const px=cx+(r()-.5)*2*R, py=cy+(r()-.5)*2*R; x.beginPath(); x.moveTo(px,py); x.quadraticCurveTo(px+40,py-20+r()*40,px+90+r()*60,py+r()*30-15); x.stroke(); } }
  if (key==='jupiter'){ bands(x,cx,cy,R,['#e8cfae','#b9835a','#f4e6d0','#8a5538','#c89c76'],r,8);
    x.fillStyle='rgba(190,70,40,.9)'; x.beginPath(); x.ellipse(cx+R*.28,cy+R*.3,46,26,0,0,7); x.fill(); x.strokeStyle='rgba(255,220,190,.5)'; x.lineWidth=4; x.stroke(); }
  if (key==='saturn') bands(x,cx,cy,R,['#f1deb0','#d4b57a','#e8cf9a','#b89658'],r,3);
  if (key==='uranus') bands(x,cx,cy,R,['#b0eef2','#9fe2e8','#c2f4f6'],r,2);
  if (key==='neptune'){ bands(x,cx,cy,R,['#4a73ee','#3558d4','#6e96ff','#27409f'],r,5); x.fillStyle='rgba(10,20,80,.65)'; x.beginPath(); x.ellipse(cx-R*.25,cy+R*.2,40,22,0,0,7); x.fill();
    x.strokeStyle='rgba(255,255,255,.55)'; x.lineWidth=5; x.beginPath(); x.moveTo(cx-R*.5,cy+R*.1); x.quadraticCurveTo(cx-R*.2,cy+R*.05,cx+R*.1,cy+R*.15); x.stroke(); }
  const sh = x.createRadialGradient(cx-R*.45,cy-R*.4,R*.2,cx,cy,R*1.05); sh.addColorStop(0,'rgba(0,0,0,0)'); sh.addColorStop(.6,'rgba(0,0,10,.25)'); sh.addColorStop(1,'rgba(0,0,10,.88)');
  x.fillStyle = sh; x.fillRect(cx-R,cy-R,2*R,2*R); x.restore();
  if (key==='saturn'||key==='uranus') ring(false);
  const glow = {earth:'#4aa3ff',venus:'#ffd28a',neptune:'#4a73ee',uranus:'#8fe6ee'}[key]; // thin atmospheric rim
  if (glow){ x.save(); x.shadowColor = glow; x.shadowBlur = 28; x.strokeStyle = glow; x.globalAlpha = .45; x.lineWidth = 2; x.beginPath(); x.arc(cx,cy,R,0,7); x.stroke(); x.restore(); }
  return c.toDataURL('image/jpeg',.88);
}
function galaxyArt(kind){
  const W=900,H=1100,[c,x]=makeCanvas(W,H), r=rng(kind.length*131); starfield(x,W,H,r,260);
  x.globalCompositeOperation='lighter';
  if (kind==='deep'){ for (let i=0;i<9;i++){ const px=r()*W,py=r()*H,rad=180+r()*260,hue=r()>.5?255:215; const g=x.createRadialGradient(px,py,0,px,py,rad); g.addColorStop(0,`hsla(${hue},80%,55%,.28)`); g.addColorStop(1,'transparent'); x.fillStyle=g; x.fillRect(0,0,W,H); } }
  else { const arms = kind==='milky'?2:4, squash = kind==='milky'?.55:.32, tilt = kind==='milky'?-.5:-.95, R = kind==='milky'?400:430, cx=W/2, cy=H/2;
    for (let i=0;i<26000;i++){ const t = Math.pow(r(),.7), rad = t*R, a = (i%arms)*(6.283/arms) + rad*.011*(kind==='milky'?1:.8) + (r()-.5)*(.25+t*.5);
      let px = Math.cos(a)*rad, py = Math.sin(a)*rad*squash; const qx = px*Math.cos(tilt)-py*Math.sin(tilt), qy = px*Math.sin(tilt)+py*Math.cos(tilt);
      const core = 1-t, col = `rgba(${Math.round(150+105*core)},${Math.round(160+70*core)},${Math.round(255-110*core)},${.22+.4*core})`;
      x.fillStyle = col; x.fillRect(cx+qx,cy+qy,1+r()*1.6,1+r()*1.6); }
    const g = x.createRadialGradient(cx,cy,0,cx,cy,120); g.addColorStop(0,'rgba(255,235,190,.85)'); g.addColorStop(1,'transparent'); x.fillStyle = g; x.fillRect(0,0,W,H); }
  return c.toDataURL('image/jpeg',.88);
}
function paintImages(){
  const cache = {};
  $$('.planet-card').forEach(card => { const k = card.dataset.planet; cache[k] = planetArt(k); $('img',card).src = cache[k]; });
  $$('.galaxy-card img').forEach((img,i) => { img.src = galaxyArt(['milky','andromeda','deep'][i] || 'deep'); });
  return cache;
}

/* ---------- Starfield background (appended into .stars-background) ---------- */
(function stars(){
  const host = $('.stars-background'), cv = document.createElement('canvas'), x = cv.getContext('2d'); host.appendChild(cv); let s = [];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size(){ const d = Math.min(devicePixelRatio||1,2); cv.width = innerWidth*d; cv.height = innerHeight*d; x.setTransform(d,0,0,d,0,0);
    s = Array.from({length:Math.min(260,innerWidth/4)},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.4+.2,v:Math.random()*.12+.02,t:Math.random()*7})); }
  function draw(){ x.clearRect(0,0,innerWidth,innerHeight);
    for (const p of s){ p.t += .02; if (!still){ p.y -= p.v; if (p.y < 0) p.y = innerHeight; } x.globalAlpha = .45+.45*Math.sin(p.t); x.fillStyle = p.r>1.1?'#bcd4ff':'#fff'; x.beginPath(); x.arc(p.x,p.y,p.r,0,7); x.fill(); }
    if (!still) requestAnimationFrame(draw); }
  addEventListener('resize',size); size(); draw();
})();

/* ---------- Navigation (works on iPad and phones) ---------- */
const header = $('.site-header'), toggle = $('.menu-toggle'), links = $('.nav-links');
function setMenu(open){ links.classList.toggle('open',open); document.body.classList.toggle('menu-open',open); toggle.setAttribute('aria-expanded',open); toggle.textContent = open ? '✕' : '☰'; }
toggle.addEventListener('click',()=>setMenu(!links.classList.contains('open')));
links.addEventListener('click',e=>{ if (e.target.closest('a')) setMenu(false); });
document.body.addEventListener('click',e=>{ if (document.body.classList.contains('menu-open') && !e.target.closest('.site-header')) setMenu(false); });
addEventListener('keydown',e=>{ if (e.key==='Escape') setMenu(false); });
addEventListener('resize',()=>{ if (innerWidth > 1024) setMenu(false); });

const navAnchors = $$('a',links), sections = navAnchors.map(a=>$(a.getAttribute('href')));
const topBtn = Object.assign(document.createElement('button'),{className:'back-to-top',textContent:'↑',ariaLabel:'Back to top'});
topBtn.setAttribute('aria-label','Back to top'); document.body.appendChild(topBtn);
topBtn.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
function onScroll(){
  header.classList.toggle('scrolled',scrollY>30); topBtn.classList.toggle('show',scrollY>700);
  let cur = 0; sections.forEach((s,i)=>{ if (s && s.getBoundingClientRect().top < innerHeight*.4) cur = i; });
  navAnchors.forEach((a,i)=>a.classList.toggle('active',i===cur));
}
addEventListener('scroll',onScroll,{passive:true}); onScroll();

/* ---------- Planet modal (<dialog id="planet-modal">) ---------- */
const modal = $('#planet-modal'); let art = {}, lastFocus = null;
function openPlanet(key){
  const p = PLANETS[key]; if (!p) return; lastFocus = document.activeElement;
  $('#modal-title').textContent = p.n; $('#modal-description').textContent = p.desc;
  const box = $('.modal-content',modal); $$('.modal-art,.modal-stats,.modal-facts',modal).forEach(n=>n.remove());
  const img = Object.assign(document.createElement('img'),{className:'modal-art',alt:p.n+' illustration',src:art[key]||''});
  modal.insertBefore(img,box);
  const stats = [['Type',p.type],['Position from Sun',p.pos+' planet'],['Diameter',p.d],['Distance from Sun',p.dist],['Orbital period',p.year]];
  box.insertAdjacentHTML('beforeend',`<dl class="modal-stats">${stats.map(s=>`<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('')}</dl><ul class="modal-facts">${p.facts.map(f=>`<li>${f}</li>`).join('')}</ul>`);
  modal.showModal ? modal.showModal() : modal.setAttribute('open','');
  $('.modal-close',modal).focus();
}
function closeModal(){ modal.close ? modal.close() : modal.removeAttribute('open'); lastFocus && lastFocus.focus && lastFocus.focus(); }
$$('.planet-card').forEach(card=>{
  card.addEventListener('click',e=>{ e.stopPropagation(); openPlanet(card.dataset.planet); });
  card.tabIndex = 0; card.setAttribute('role','button'); card.setAttribute('aria-label','Open '+card.dataset.planet+' details');
  card.addEventListener('keydown',e=>{ if (e.target===card && (e.key==='Enter'||e.key===' ')){ e.preventDefault(); openPlanet(card.dataset.planet); } });
  // subtle 3D tilt for mouse users
  if (matchMedia('(hover:hover)').matches){
    card.addEventListener('mousemove',e=>{ const b = card.getBoundingClientRect(); card.style.setProperty('--ry',((e.clientX-b.left)/b.width-.5)*8+'deg'); card.style.setProperty('--rx',(-((e.clientY-b.top)/b.height-.5))*8+'deg'); });
    card.addEventListener('mouseleave',()=>{ card.style.setProperty('--rx','0deg'); card.style.setProperty('--ry','0deg'); });
  }
});
$('.modal-close',modal).addEventListener('click',closeModal);
modal.addEventListener('click',e=>{ if (e.target===modal) closeModal(); }); // click on backdrop

/* ---------- Scroll reveal (classes added here so the page is never hidden without JS) ---------- */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const io = new IntersectionObserver(es=>es.forEach(en=>{ if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); setTimeout(()=>{ en.target.style.transitionDelay=''; },1200); } }),{threshold:.12});
  $$('.section-heading,.fact-card,.planet-card,.galaxy-card,.mission-card,.solar-visual,.blackhole-content>*,.about-section .container').forEach((el,i)=>{ el.classList.add('reveal'); el.style.transitionDelay = (i%4)*80+'ms'; io.observe(el); });
}

/* ---------- Start ---------- */
addEventListener('DOMContentLoaded',()=>{ art = paintImages(); });
if (document.readyState !== 'loading') art = paintImages();
