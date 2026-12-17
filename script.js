/* SPACE EXPLORER – data, rendering and interactions. Figures are rounded reference values (NASA/ESA). */
'use strict';

/* ---------- Data ---------- */
// Planets: position from the Sun, diameter (km), mean distance from the Sun (million km / AU)
const PLANETS = [
 {n:'Mercury',pos:1,d:'4,879 km',dist:'57.9 million km (0.39 AU)',c:['#cfc3b5','#4a4039'],
  desc:'The smallest planet and the closest to the Sun, with a heavily cratered surface and almost no atmosphere.',
  facts:['One Mercury solar day (sunrise to sunrise) lasts about 176 Earth days.','Its year is only 88 Earth days long.','Temperatures swing from about 430 °C by day to about −180 °C at night.']},
 {n:'Venus',pos:2,d:'12,104 km',dist:'108.2 million km (0.72 AU)',c:['#f3d9a0','#8a5a22'],
  desc:'A rocky planet wrapped in thick carbon-dioxide clouds that trap heat in a runaway greenhouse effect.',
  facts:['The surface is about 465 °C, hotter than Mercury.','It rotates backwards (retrograde) compared with most planets.','A Venus day is longer than its year.']},
 {n:'Earth',pos:3,d:'12,742 km',dist:'149.6 million km (1 AU)',c:['#6fb7ff','#0b2c6b'],
  desc:'The only world known to host life, with liquid water oceans and a protective magnetic field.',
  facts:['About 71% of its surface is covered by water.','It has one natural satellite, the Moon.','Its orbit defines 1 astronomical unit (AU).']},
 {n:'Mars',pos:4,d:'6,779 km',dist:'227.9 million km (1.52 AU)',c:['#f09a6b','#5a1e12'],
  desc:'A cold, dry desert planet with a thin atmosphere and signs of ancient rivers and lakes.',
  facts:['Olympus Mons, about 22 km high, is the tallest known volcano in the Solar System.','It has two small moons, Phobos and Deimos.','Its red colour comes from iron oxide in the dust.']},
 {n:'Jupiter',pos:5,d:'139,820 km',dist:'778.5 million km (5.2 AU)',c:['#e8c9a0','#7b4a2a'],
  desc:'The largest planet, a gas giant made mostly of hydrogen and helium.',
  facts:['Its Great Red Spot is a storm larger than Earth that has been observed for centuries.','Its mass is more than twice that of all other planets combined.','It has 95 confirmed moons, including Ganymede, the largest moon in the Solar System.']},
 {n:'Saturn',pos:6,d:'116,460 km',dist:'1.43 billion km (9.58 AU)',c:['#f1deb0','#8c6d36'],ring:1,
  desc:'A gas giant best known for its bright ring system made mostly of water-ice particles.',
  facts:['Its average density is lower than water.','The main rings span hundreds of thousands of km but are often only about 10 m thick.','Its moon Titan has a dense atmosphere and liquid methane lakes.']},
 {n:'Uranus',pos:7,d:'50,724 km',dist:'2.87 billion km (19.2 AU)',c:['#a9ecf0','#2a6f7c'],
  desc:'An ice giant whose atmosphere of hydrogen, helium and methane gives it a pale cyan colour.',
  facts:['Its axis is tilted about 98°, so it orbits almost on its side.','It was the first planet found with a telescope, by William Herschel in 1781.','Voyager 2 is the only spacecraft to have visited it (1986).']},
 {n:'Neptune',pos:8,d:'49,244 km',dist:'4.50 billion km (30.1 AU)',c:['#6f8dff','#16227a'],
  desc:'The most distant planet, a cold ice giant with powerful winds and dark storm systems.',
  facts:['Winds reach about 2,000 km/h, the fastest measured on any planet.','It was located in 1846 after mathematical predictions of its gravitational pull on Uranus.','One Neptune year lasts about 165 Earth years.']}
];
const FACTS = [
 'Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.',
 'A teaspoon of neutron-star material would weigh billions of tonnes.',
 'The Milky Way and Andromeda are expected to merge in roughly 4–5 billion years.',
 'Voyager 1, launched in 1977, is the most distant human-made object.'];
const GALAXIES = [
 ['Milky Way','Our home galaxy is a barred spiral about 100,000 light-years across, with an estimated 100–400 billion stars. The Solar System sits in a spiral arm roughly 26,000 light-years from the centre.'],
 ['Andromeda Galaxy (M31)','The nearest large galaxy, about 2.5 million light-years away and roughly 220,000 light-years across. It is visible to the naked eye in dark skies and is approaching the Milky Way at about 110 km/s.'],
 ['Triangulum Galaxy (M33)','The third-largest member of the Local Group, about 2.7 million light-years away and around 60,000 light-years wide. It is a spiral galaxy with active star-forming regions.'],
 ['Whirlpool Galaxy (M51)','A grand-design spiral about 23 million light-years away in Canes Venatici, interacting with its smaller companion NGC 5195. Its well-defined arms make it a classic target for astronomers.']];
const BH = [
 ['What is a black hole?','A region of space where gravity is so strong that nothing, not even light, can escape once it crosses the boundary.'],
 ['How they form','Stellar-mass black holes form when a very massive star runs out of fuel, its core collapses, and it ends its life in a supernova.'],
 ['Event horizon','The boundary of no return. It is not a physical surface: it marks where the escape speed equals the speed of light.'],
 ['Supermassive black holes','Found at the centres of most large galaxies, with millions to billions of solar masses. How they grew so large is still an active research question.'],
 ['Sagittarius A*','The supermassive black hole at the centre of the Milky Way, about 4 million solar masses and ~26,000 light-years away. The Event Horizon Telescope published its first image in 2022.']];
const DISC = [
 ['NASA','Founded in 1958, NASA leads U.S. space exploration, from the Apollo programme to robotic missions across the Solar System.'],
 ['James Webb Space Telescope','Launched 25 December 2021. Its 6.5 m mirror observes infrared light from near the Sun–Earth L2 point, about 1.5 million km from Earth, studying early galaxies and exoplanet atmospheres.'],
 ['Hubble Space Telescope','Launched in 1990 and orbiting about 540 km above Earth, Hubble’s 2.4 m mirror has produced decades of visible and ultraviolet observations, refining the expansion rate of the universe.'],
 ['Apollo missions','Apollo 11 landed the first humans on the Moon in July 1969. Between 1969 and 1972, six landings put twelve astronauts on its surface.'],
 ['Mars exploration','Curiosity (2012) explores Gale Crater. Perseverance (2021) collects samples in Jezero Crater, and the Ingenuity helicopter made the first powered flight on another planet.']];

/* ---------- Rendering helpers ---------- */
const $ = s => document.querySelector(s);
const planetStyle = p => `--c1:${p.c[0]};--c2:${p.c[1]}`;
const card = (t, d, extra='') => `<article class="card"><h3>${t}</h3><p>${d}</p>${extra}</article>`;

$('#facts').innerHTML = FACTS.map(f => `<article class="card"><p>${f}</p></article>`).join('');
$('#galaxy-grid').innerHTML = GALAXIES.map(g => card(g[0], g[1])).join('');
$('#bh-grid').innerHTML = BH.map(b => card(b[0], b[1])).join('');
$('#disc-grid').innerHTML = DISC.map(x => card(x[0], x[1])).join('');
$('#planet-grid').innerHTML = PLANETS.map((p,i) => `
 <article class="card" data-i="${i}">
  <div class="planet${p.ring?' ring':''}" style="${planetStyle(p)}"></div>
  <span class="tag">Planet ${p.pos} from the Sun</span><h3>${p.n}</h3><p>${p.desc}</p>
  <p>Diameter: ${p.d}</p>
  <button class="btn ghost" data-open="${i}">DISCOVER MORE</button>
 </article>`).join('');
$('#order').innerHTML = '<button data-sun aria-label="Sun" tabindex="-1"><div class="planet" style="--s:70px;--c1:#ffd36b;--c2:#c2410c"></div>Sun</button>' +
 PLANETS.map((p,i) => `<button data-open="${i}"><div class="planet${p.ring?' ring':''}" style="--s:${Math.max(18,Math.min(60,p.d.replace(/\D/g,'')/2400))}px;${planetStyle(p)}"></div>${p.n}</button>`).join('');

/* ---------- Modal ---------- */
const modal = $('#modal'); let lastFocus;
function openPlanet(i){
  const p = PLANETS[i]; lastFocus = document.activeElement;
  $('#m-planet').className = 'planet mid' + (p.ring ? ' ring' : '');
  $('#m-planet').style.cssText = planetStyle(p);
  $('#m-title').textContent = p.n; $('#m-desc').textContent = p.desc;
  $('#m-stats').innerHTML = `<dt>Position</dt><dd>${p.pos} of 8 from the Sun</dd><dt>Diameter</dt><dd>${p.d}</dd><dt>Distance</dt><dd>${p.dist}</dd>`;
  $('#m-facts').innerHTML = p.facts.map(f => `<li>${f}</li>`).join('');
  modal.hidden = false; $('#close').focus();
}
function closeModal(){ modal.hidden = true; lastFocus && lastFocus.focus(); }
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) openPlanet(+o.dataset.open);
  if (e.target === modal) closeModal();
});
$('#close').onclick = closeModal;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

/* ---------- Navigation: mobile menu, sticky style, active link, back-to-top ---------- */
const menu = $('#menu'), burger = $('#burger');
burger.onclick = () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); };
menu.addEventListener('click', () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); });
const links = [...menu.querySelectorAll('a')];
const secs = links.map(a => document.querySelector(a.getAttribute('href')));
addEventListener('scroll', () => {
  $('#nav').classList.toggle('solid', scrollY > 40);
  $('#top').classList.toggle('show', scrollY > 600);
  let cur = 0; secs.forEach((s,i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
  links.forEach((a,i) => a.classList.toggle('active', i === cur));
}, {passive:true});
$('#top').onclick = () => scrollTo({top:0, behavior:'smooth'});

/* ---------- Search: filters every card by its text ---------- */
$('#search').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase(); let hits = 0;
  document.querySelectorAll('.card').forEach(c => {
    const m = !q || c.textContent.toLowerCase().includes(q);
    c.classList.toggle('hide', !m); if (m) hits++;
  });
  $('#noresults').hidden = hits > 0;
  if (q && hits) $('#planets').scrollIntoView({behavior:'smooth'});
});

/* ---------- Animated starfield (canvas) ---------- */
const cv = $('#stars'), ctx = cv.getContext('2d'); let stars = [];
function sizeStars(){
  cv.width = innerWidth; cv.height = innerHeight;
  stars = Array.from({length: Math.min(220, innerWidth/6)}, () => ({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.3+.2,s:Math.random()*.15+.02,t:Math.random()*6}));
}
function drawStars(){
  ctx.clearRect(0,0,cv.width,cv.height);
  for (const s of stars){
    s.t += .02; s.y -= s.s; if (s.y < 0) s.y = cv.height;
    ctx.globalAlpha = .5 + .5*Math.sin(s.t);
    ctx.fillStyle = s.r > 1 ? '#bcd4ff' : '#fff';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(drawStars);
}
addEventListener('resize', sizeStars); sizeStars(); drawStars();

/* ---------- Misc ---------- */
$('#year').textContent = new Date().getFullYear();
addEventListener('load', () => setTimeout(() => $('#loader').classList.add('done'), 400));
