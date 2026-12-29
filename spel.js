'use strict';
const $ = id => document.getElementById(id);
const AANTAL = WEZENS.length, TIKKEN = 3, SLEUTEL = 'glimmerjacht';
const standaard = () => ({ gevangen: [], uit: [], namen: {}, hints: {}, plaatjes: {}, slot: 'Hoera! Vraag nu aan een groot mens waar de schat ligt.' });
let staat = standaard();
try { staat = Object.assign(staat, JSON.parse(localStorage.getItem(SLEUTEL) || '{}')); } catch { }
const bewaar = () => { try { localStorage.setItem(SLEUTEL, JSON.stringify(staat)); return true; } catch { return false; } };
const naam = i => staat.namen[i] || WEZENS[i].naam;
const doen = () => [...WEZENS.keys()].filter(i => !staat.uit.includes(i));
const heb = i => staat.gevangen.includes(i);
function plaat(i) {
  const d = document.createElement('div'); d.className = 'plaat';
  if (staat.plaatjes[i]) { const im = new Image(); im.src = staat.plaatjes[i]; im.alt = ''; d.append(im); } else d.innerHTML = wezenSVG(i);
  return d;
}

// ---------- geluid en stem ----------
let ac;
function piep(noten, soort = 'triangle', stap = .11) {
  if (!ac) return;
  noten.forEach((f, n) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n * stap; o.type = soort; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .3); });
}
function zeg(tekst) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(tekst); u.lang = 'nl-NL'; u.rate = .92; speechSynthesis.speak(u);
}

// ---------- schermen ----------
let scherm = 'start';
function toon(s) {
  scherm = s; for (const x of ['start', 'boek', 'feest', 'instel']) $(x).hidden = x !== s;
  $('hud').hidden = s !== 'spel'; $('ouder').hidden = s === 'spel' || s === 'instel'; verberg();
  $('teller').textContent = doen().filter(heb).length + '/' + doen().length;
  if (s === 'start') $('stoet').replaceChildren(...doen().slice(0, 4).map(plaat));
  if (s === 'boek') $('rooster').replaceChildren(...doen().map(i => {
    const b = document.createElement('button'), t = document.createElement('span'); b.className = heb(i) ? '' : 'zoek'; t.textContent = heb(i) ? naam(i) : '???';
    b.append(plaat(i), t); b.onclick = () => zeg(heb(i) ? naam(i) : staat.hints[i] || 'Deze heb je nog niet. Zoek maar goed!'); return b;
  }));
  if (s === 'feest') { $('feeststoet').replaceChildren(...doen().map(plaat)); $('slot').textContent = staat.slot; }
}
$('verder').onclick = () => cameraAan ? toon('spel') : toon('start');
$('lantaarn').onclick = () => toon('boek'); $('naarboek').onclick = () => toon('boek'); $('lees').onclick = () => zeg(staat.slot);

// ---------- camera ----------
const video = $('video'); let cameraAan = false;
$('go').onclick = async () => {
  ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); $('fout').textContent = '';
  try {
    if (!navigator.mediaDevices) throw { name: 'Onveilig' };
    if (!cameraAan) {
      video.srcObject = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
      await video.play(); cameraAan = true;
      video.srcObject.getVideoTracks()[0].onended = () => { cameraAan = false; toon('start'); };
    }
    toon('spel'); bericht('Zoek een kaart!'); zeg('Zoek een kaart!'); wakker();
  } catch (e) {
    $('fout').textContent = { NotAllowedError: 'De camera mag nog niet. Tik in Chrome op het icoon links van het adres en sta de camera toe.', Onveilig: 'De camera werkt alleen op een adres dat met https begint.', NotFoundError: 'Er is geen camera gevonden.', NotReadableError: 'Een andere app gebruikt de camera. Sluit die en probeer het nog eens.' }[e.name] || 'De camera start niet. Laad de pagina opnieuw.';
  }
};
const wakker = () => navigator.wakeLock?.request('screen').catch(() => { });
document.addEventListener('visibilitychange', () => { if (!document.hidden && cameraAan) { wakker(); video.play().catch(() => { }); } });
let berichtTot = 0;
function bericht(t, ms = 3500) { $('bericht').textContent = t; berichtTot = performance.now() + ms; }

// ---------- kaarten herkennen ----------
const klein = document.createElement('canvas'), kc = klein.getContext('2d', { willReadFrequently: true });
const zoeker = new AR.Detector({ dictionaryName: 'ARUCO_MIP_36h12', maxHammingDistance: 4 });
let actief = null, kandidaat = -1, gezien = 0, laatst = 0, tikken = 0, bezig = false, vorige = 0;
const zijde = h => Math.max(...h.map((p, i) => Math.hypot(p.x - h[(i + 1) % 4].x, p.y - h[(i + 1) % 4].y)));
function verberg() { actief = null; kandidaat = -1; gezien = 0; bezig = false; $('wezen').hidden = true; $('wezen').className = ''; }
function herken(nu) {
  const vw = video.videoWidth, vh = video.videoHeight; if (!vw) return;
  const f = Math.min(1, 800 / Math.max(vw, vh)), w = Math.round(vw * f), h = Math.round(vh * f);
  if (klein.width !== w || klein.height !== h) { klein.width = w; klein.height = h; }
  kc.drawImage(video, 0, 0, w, h);
  const s = Math.max(innerWidth / w, innerHeight / h), ox = (innerWidth - w * s) / 2, oy = (innerHeight - h * s) / 2;
  const gevonden = zoeker.detect(kc.getImageData(0, 0, w, h)).filter(m => doen().includes(m.id))
    .map(m => ({ id: m.id, h: m.corners.map(p => ({ x: p.x * s + ox, y: p.y * s + oy })) })).sort((a, b) => zijde(b.h) - zijde(a.h));
  const m = (actief && gevonden.find(g => g.id === actief.id)) || gevonden.find(g => !heb(g.id));
  if (!m) {
    if (!actief) { gezien = 0; if (gevonden[0]) bericht(naam(gevonden[0].id) + ' heb je al!', 1200); }
    else if (nu - laatst > 1500) verberg();
    return;
  }
  if (actief) {
    if (m.id === actief.id) { laatst = nu; actief.doel = m.h; }
    else if (nu - laatst > 700) verberg();
    return;
  }
  // twee beelden achter elkaar dezelfde kaart, zodat een toevallige vlek niet telt
  if (m.id === kandidaat) gezien++; else { kandidaat = m.id; gezien = 1; }
  if (gezien >= 2) {
    actief = { id: m.id, doel: m.h, h: m.h.map(p => ({ ...p })) }; laatst = nu; tikken = 0;
    $('wezen').querySelector('.hop').replaceChildren(plaat(m.id)); sterren(); $('wezen').hidden = false;
    piep([392, 523, 659]); bericht('Kietel ' + naam(m.id) + '!', 6000); zeg('Een ' + naam(m.id) + '! Kietelen!');
  }
}
function sterren() { $('wezen').querySelector('.sterren').innerHTML = '<b>' + '★'.repeat(tikken) + '</b>' + '★'.repeat(TIKKEN - tikken); }

// ---------- tekenen ----------
const laag = $('laag'), lc = laag.getContext('2d'), conf = $('confetti'), cc = conf.getContext('2d'); let snippers = [];
const maat = () => { for (const c of [laag, conf]) { c.width = innerWidth; c.height = innerHeight; } }; addEventListener('resize', maat); maat();
let grootte = 0, px = 0, py = 0;
function teken(nu) {
  lc.clearRect(0, 0, laag.width, laag.height);
  if (actief && !bezig) {
    const h = actief.h; h.forEach((p, i) => { p.x += (actief.doel[i].x - p.x) * .35; p.y += (actief.doel[i].y - p.y) * .35; });
    const mx = h.reduce((a, p) => a + p.x, 0) / 4, my = h.reduce((a, p) => a + p.y, 0) / 4;
    // gloeiende poort die plat op de kaart ligt
    lc.save(); lc.transform((h[1].x - h[0].x + h[2].x - h[3].x) / 4, (h[1].y - h[0].y + h[2].y - h[3].y) / 4, (h[3].x - h[0].x + h[2].x - h[1].x) / 4, (h[3].y - h[0].y + h[2].y - h[1].y) / 4, mx, my);
    const g = lc.createRadialGradient(0, 0, 0, 0, 0, 1.6); g.addColorStop(0, '#fff'); g.addColorStop(.5, WEZENS[actief.id].kleur); g.addColorStop(1, WEZENS[actief.id].kleur + '00');
    lc.fillStyle = g; lc.beginPath(); lc.arc(0, 0, 1.6, 0, 7); lc.fill(); lc.rotate(nu / 900); lc.strokeStyle = '#fff'; lc.lineWidth = .07; lc.setLineDash([.4, .25]); lc.beginPath(); lc.arc(0, 0, 1.25, 0, 7); lc.stroke(); lc.restore();
    grootte = Math.min(Math.max(zijde(h) * 2.2, 190), Math.min(innerWidth, innerHeight) * .75);
    px = Math.min(Math.max(mx - grootte / 2, 0), innerWidth - grootte); py = Math.min(Math.max(my - grootte * .88, 40), innerHeight - grootte);
    const w = $('wezen'); w.style.width = w.style.height = grootte + 'px'; w.style.transform = `translate(${px}px,${py}px)`;
  }
  cc.clearRect(0, 0, conf.width, conf.height); snippers = snippers.filter(s => s.y < conf.height + 20);
  for (const s of snippers) { s.vy += .22; s.x += s.vx; s.y += s.vy; s.r += .15; cc.save(); cc.translate(s.x, s.y); cc.rotate(s.r); cc.fillStyle = s.k; cc.fillRect(-7, -4, 14, 8); cc.restore(); }
}
function strooi(x, y, n) { const k = ['#ffd23e', '#ff7db4', '#5ff0d0', '#fff', '#a6e24a', '#7fd6ff']; for (let i = 0; i < n; i++) snippers.push({ x, y, vx: (Math.random() - .5) * 16, vy: -Math.random() * 13 - 2, r: Math.random() * 6, k: k[i % 6] }); }
function lus(nu) {
  if (scherm === 'spel') { if (!bezig && nu - vorige > 60) { vorige = nu; herken(nu); } if (berichtTot && nu > berichtTot) { $('bericht').textContent = ''; berichtTot = 0; } }
  teken(nu); requestAnimationFrame(lus);
}
requestAnimationFrame(lus);

// ---------- vangen ----------
$('wezen').onpointerdown = e => {
  e.preventDefault(); if (!actief || bezig) return;
  const w = $('wezen'); tikken++; laatst = performance.now(); sterren(); w.classList.remove('kietel'); void w.offsetWidth; w.classList.add('kietel');
  strooi(e.clientX, e.clientY, 10); piep([500 + tikken * 130, 700 + tikken * 130], 'sine', .07);
  if (tikken >= TIKKEN) vang(actief.id);
};
function vang(i) {
  bezig = true; staat.gevangen.push(i); bewaar();
  const w = $('wezen'), r = $('lantaarn').getBoundingClientRect();
  strooi(px + grootte / 2, py + grootte / 2, 90); piep([523, 659, 784, 1047]); bericht(naam(i) + ' gaat mee!', 4000); zeg(naam(i) + ' gaat mee!');
  setTimeout(() => { w.classList.add('weg'); w.style.transform = `translate(${r.left + r.width / 2 - grootte / 2}px,${r.top + r.height / 2 - grootte * .88}px) scale(.05)`; }, 450);
  setTimeout(() => {
    if (scherm !== 'spel') return;
    if (doen().every(heb)) { toon('feest'); piep([523, 523, 659, 784, 659, 784, 1047]); zeg('Alle Glimmers gevonden! ' + staat.slot); for (let n = 0; n < 5; n++) setTimeout(() => strooi(Math.random() * innerWidth, innerHeight * .4, 70), n * 400); }
    else toon('spel');
  }, 1400);
}

// ---------- ouders ----------
let houd; const los = () => clearTimeout(houd);
$('ouder').onpointerdown = () => { houd = setTimeout(() => { bouwLijst(); toon('instel'); }, 2000); };
$('ouder').onpointerup = $('ouder').onpointerleave = $('ouder').onpointercancel = los; $('ouder').oncontextmenu = e => e.preventDefault();
$('klaar').onclick = () => toon('start');
$('slottekst').oninput = e => { staat.slot = e.target.value; bewaar(); };
let wisTijd; $('wis').onclick = e => {
  const b = e.currentTarget;
  if (b.dataset.zeker) { staat.gevangen = []; bewaar(); delete b.dataset.zeker; clearTimeout(wisTijd); b.textContent = 'Gewist'; }
  else { b.dataset.zeker = 1; b.textContent = 'Zeker weten? Tik nog eens'; wisTijd = setTimeout(() => { delete b.dataset.zeker; b.textContent = 'Nieuw spel (vangsten wissen)'; }, 4000); }
};
function bouwLijst() {
  $('slottekst').value = staat.slot;
  $('lijst').replaceChildren(...WEZENS.map((z, i) => {
    const r = document.createElement('div'); r.className = 'rij';
    r.innerHTML = `<input type="checkbox" aria-label="Kaart ${i + 1} doet mee"><div></div><div class="velden"><b>Kaart ${i + 1}</b><input type="text" class="n" maxlength="24" aria-label="Naam"><input type="text" class="h" maxlength="160" aria-label="Aanwijzing" placeholder="Aanwijzing, bijv. zoek waar het koud is"></div><div class="knop"><label class="kies">Eigen plaatje<input type="file" accept="image/*"></label><button>Terugzetten</button></div>`;
    const [aan, bestand] = [r.querySelector('[type=checkbox]'), r.querySelector('[type=file]')], n = r.querySelector('.n'), h = r.querySelector('.h');
    const ververs = () => r.children[1].replaceChildren(plaat(i)); ververs();
    aan.checked = !staat.uit.includes(i); n.value = naam(i); h.value = staat.hints[i] || '';
    aan.onchange = () => { staat.uit = staat.uit.filter(x => x !== i); if (!aan.checked) staat.uit.push(i); if (!doen().length) { staat.uit = staat.uit.filter(x => x !== i); aan.checked = true; } bewaar(); };
    n.oninput = () => { staat.namen[i] = n.value.trim(); bewaar(); }; h.oninput = () => { staat.hints[i] = h.value.trim(); bewaar(); };
    bestand.onchange = async () => {
      const f = bestand.files[0]; if (!f) return; const kop = r.querySelector('b'), oud = staat.plaatjes[i];
      try {
        const b = await createImageBitmap(f), s = Math.min(1, 420 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, b.width * s); c.height = Math.max(1, b.height * s);
        c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); staat.plaatjes[i] = c.toDataURL('image/webp', .85);
        if (!bewaar()) throw 0; kop.textContent = 'Kaart ' + (i + 1);
      } catch { if (oud) staat.plaatjes[i] = oud; else delete staat.plaatjes[i]; kop.textContent = 'Dit plaatje lukt niet, kies een ander'; }
      bestand.value = ''; ververs();
    };
    r.querySelector('button').onclick = () => { delete staat.plaatjes[i]; delete staat.namen[i]; n.value = naam(i); bewaar(); ververs(); };
    return r;
  }));
}
toon('start');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
