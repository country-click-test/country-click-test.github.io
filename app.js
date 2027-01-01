import { NAMES, THE, ZONES } from './countries.js?17f8de67';
const ROOT = new URL('./', import.meta.url), $ = s => document.querySelector(s), stage = $('#stage'), LENGTH = 10, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const keep = (k, v) => { try { return v === undefined ? localStorage.getItem('clicktest.' + k) : localStorage.setItem('clicktest.' + k, v); } catch { return null; } };
const the = c => (THE.includes(c) ? 'the ' : '') + NAMES[c], The = c => { const s = the(c); return s[0].toUpperCase() + s.slice(1); }, rate = n => (n / LENGTH).toFixed(1);

// ---- who plays, and against whom. A challenge is /rs/?s=84: 84 clicks for Serbia
const page = document.body.dataset.page, sent = +new URLSearchParams(location.search).get('s'), rival = NAMES[page] && Number.isInteger(sent) && sent > 0 && sent <= 400 ? { c: page, n: sent } : null;
const guess = () => { try { const z = ZONES[Intl.DateTimeFormat().resolvedOptions().timeZone]; if (NAMES[z]) return z; } catch { } for (const l of navigator.languages || []) { const r = l.split('-').pop().toUpperCase(); if (l.includes('-') && NAMES[r]) return r; } return 'US'; };
const saved = keep('country'); let country = !rival && NAMES[page] ? page : NAMES[saved] ? saved : guess();

// ---- the country: grey, with its colours rising from below
const cv = $('#piece canvas'), g = cv.getContext('2d'), SIDE = 12; let art = null, level = 0, shown = 0;
async function load(c) {
  const img = new Image(); img.src = new URL(`pieces/${c.toLowerCase()}.webp`, ROOT); try { await img.decode(); } catch { return; } if (c !== country) return;
  const w = img.naturalWidth, h = img.naturalHeight, grey = blank(w, h), q = grey.getContext('2d', { willReadFrequently: true }); q.drawImage(img, 0, 0); const d = q.getImageData(0, 0, w, h), p = d.data, src = p.slice(); let top = h, low = 0;
  for (let i = 0; i < p.length; i += 4) { if (p[i + 3] > 200) { const y = i / 4 / w | 0; if (y < top) top = y; if (y > low) low = y; } const k = (95 + (p[i] * .299 + p[i + 1] * .587 + p[i + 2] * .114) * .42) / 255; p[i] = 20 + 194 * k; p[i + 1] = 52 + 174 * k; p[i + 2] = 74 + 158 * k; }
  q.putImageData(d, 0, 0); cv.width = w; cv.height = h; art = { img, grey, src, w, h, top, low }; draw();
}
function blank(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function draw() {
  if (!art) return; const { img, grey, w, h, top, low } = art; g.clearRect(0, 0, w, h); if (shown >= 1) { g.drawImage(img, 0, 0); return; } g.drawImage(grey, 0, 0); if (shown <= 0) return;
  const edge = low - (low - top) * shown; g.save(); g.beginPath(); for (let x = 0, n = 0; x < w; x += SIDE, n++) { const y = edge + ((n * 7919) % 5 - 2) * SIDE * Math.min(1, (1 - shown) * 6, shown * 6); g.rect(x, y, SIDE, h - y); } g.clip(); g.drawImage(img, 0, 0); g.restore();
}

// ---- bits that fly off, only while there are some
const fx = $('#bits'), f = fx.getContext('2d'); let bits = [], flying = 0, last = 0, scale = 1;
const fit = () => { scale = Math.min(1.5, devicePixelRatio || 1); fx.width = stage.clientWidth * scale; fx.height = stage.clientHeight * scale; }; addEventListener('resize', fit);
const where = () => { const r = cv.getBoundingClientRect(), s = stage.getBoundingClientRect(), k = Math.min(r.width / cv.width, r.height / cv.height); return { k, x: r.left - s.left + (r.width - cv.width * k) / 2, y: r.top - s.top + (r.height - cv.height * k) / 2 }; };
function burst(px, py) { // from where you hit it, or from somewhere on the country
  if (!art || calm) return; const o = where(); let x = Math.round((px - o.x) / o.k), y = Math.round((py - o.y) / o.k); const at = () => (y * art.w + x) * 4, on = () => x >= 0 && y >= 0 && x < art.w && y < art.h && art.src[at() + 3] > 200; for (let t = 0; t < 60 && !on(); t++) { x = Math.random() * art.w | 0; y = art.top + Math.random() * (art.low - art.top) | 0; } if (!on()) return;
  const i = at(), c = [art.src[i], art.src[i + 1], art.src[i + 2]], X = o.x + x * o.k, Y = o.y + y * o.k; for (let n = 0; n < 3; n++) bits.push({ x: X, y: Y, vx: (Math.random() - .5) * 620, vy: -260 - Math.random() * 420, z: 9 + Math.random() * 13, c, t: 0 }); bits.push({ x: X, y: Y - 10, vx: (Math.random() - .5) * 90, vy: -190, t: 0, one: 1 });
  if (bits.length > 90) bits.splice(0, bits.length - 90); if (!flying) { last = performance.now(); flying = requestAnimationFrame(fly); }
}
const tone = (c, k) => `rgb(${c.map(v => Math.min(255, v * k) | 0)})`, face = (c, p) => { f.fillStyle = c; f.beginPath(); p.forEach(([x, y], n) => n ? f.lineTo(x, y) : f.moveTo(x, y)); f.fill(); };
function fly(now) {
  const d = Math.min(.05, (now - last) / 1000); last = now; f.setTransform(scale, 0, 0, scale, 0, 0); f.clearRect(0, 0, fx.width, fx.height); f.font = '800 44px Bricolage,sans-serif'; f.textAlign = 'center'; f.lineJoin = 'round';
  bits = bits.filter(b => { b.t += d; b.x += b.vx * d; b.y += b.vy * d; if (!b.one) b.vy += 1500 * d; const life = b.one ? .55 : .95; if (b.t > life) return false; f.globalAlpha = Math.min(1, (life - b.t) * 5);
    if (b.one) { f.lineWidth = 11; f.strokeStyle = '#171a2e'; f.strokeText('+1', b.x, b.y); f.fillStyle = '#ffc93c'; f.fillText('+1', b.x, b.y); } else { const { x, y, z } = b, h = z * .5; face(tone(b.c, 1.12), [[x, y - z], [x + z, y - h], [x, y], [x - z, y - h]]); face(tone(b.c, .8), [[x - z, y - h], [x, y], [x, y + z], [x - z, y + h]]); face(tone(b.c, .58), [[x + z, y - h], [x, y], [x, y + z], [x + z, y + h]]); } return true; });
  f.globalAlpha = 1; flying = bits.length ? requestAnimationFrame(fly) : 0;
}

// ---- the 10 seconds
let count = 0, began = 0, timer = 0, goal = 60, ticking = 0; const number = $('#number'), line = $('#line'), bar = $('#clock i'), state = s => { stage.dataset.state = s; document.body.classList.toggle('busy', s === 'play'); };
const best = () => +keep('best') || 0;
function ready() {
  count = 0; began = 0; shown = 0; clearTimeout(timer); cancelAnimationFrame(ticking); scrollTo(0, 0); goal = Math.max(10, rival ? rival.n + 1 : best() ? best() + 1 : 60); // full colour means you beat it
  number.textContent = '0'; line.textContent = 'Go! The clock starts with your first click'; $('#hint').textContent = `Click anywhere on ${the(country)}`; bar.style.transform = ''; state('play'); fit(); draw(); document.activeElement?.blur();
}
function tick() { const t = (performance.now() - began) / 1000, left = Math.max(0, LENGTH - t); bar.style.transform = `scaleX(${left / LENGTH})`; const pace = rival && Math.floor(rival.n * Math.min(1, t / LENGTH)), lead = count - pace, them = rival && (rival.c === country ? 'your friend' : the(rival.c)); line.textContent = !rival ? left.toFixed(1) + ' seconds left' : lead > 0 ? `${lead} ahead of ${them}` : lead < 0 ? `${-lead} behind ${them}` : `Level with ${them}`; if (left > 0) ticking = requestAnimationFrame(tick); }
function hit(x, y) {
  if (stage.dataset.state !== 'play') return; const now = performance.now(); if (!began) { began = now; timer = setTimeout(finish, LENGTH * 1000); ticking = requestAnimationFrame(tick); } else if (now - began >= LENGTH * 1000) return;
  number.textContent = ++count; shown = Math.min(1, count / goal); draw(); burst(x, y); if (!calm) cv.animate([{ transform: 'scale(1)' }, { transform: 'scale(.965,.93)' }, { transform: 'scale(1)' }], { duration: 130 });
}
function finish() {
  cancelAnimationFrame(ticking); const old = best(), mine = rate(count); if (count > old) keep('best', count); number.textContent = mine; line.textContent = `clicks a second for ${the(country)}`;
  const same = rival?.c === country, theirs = rival && rate(rival.n); $('#verdict').textContent = rival ? count > rival.n ? `You beat ${same ? 'your friend' : the(rival.c)}, who got ${theirs}` : count < rival.n ? `${same ? 'Your friend is' : The(rival.c) + ' is'} still faster, with ${theirs}` : 'A draw. Somebody has to break it' : count > old && old ? `A new best. Before it was ${rate(old)}` : old ? `Your best is ${rate(Math.max(old, count))}` : `${count} clicks in 10 seconds`;
  $('#share').textContent = rival ? 'Send it back' : 'Challenge a friend'; $('#war').href = `https://countryclickwar.com/i/${country}?from=clicktest`;
  const end = $('.at-end'); end.classList.add('wait'); setTimeout(() => end.classList.remove('wait'), 1100); // people are still hammering when the time is up
  state('end');
}
stage.addEventListener('pointerdown', e => { if (stage.dataset.state !== 'play' || e.button || !e.isTrusted) return; e.preventDefault(); const s = stage.getBoundingClientRect(); hit(e.clientX - s.left, e.clientY - s.top); });
addEventListener('keydown', e => { if (stage.dataset.state !== 'play') return; if (e.key === 'Escape') { state('start'); stop(); return; } if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat && e.isTrusted) hit(-1, -1); });
addEventListener('keyup', e => { if (stage.dataset.state !== 'start' && $('.at-end').classList.contains('wait')) e.preventDefault(); });
stage.addEventListener('contextmenu', e => { if (stage.dataset.state === 'play') e.preventDefault(); });
const stop = () => { clearTimeout(timer); cancelAnimationFrame(ticking); shown = 0; draw(); }; document.addEventListener('visibilitychange', () => { if (document.hidden && stage.dataset.state === 'play') { stop(); state('start'); } }); // a try you left doesn't count

// ---- sending it on
const say = t => { const b = $('#toast'); b.textContent = t; b.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => b.classList.remove('on'), 3200); };
$('#share').onclick = async () => {
  const url = new URL(`${country.toLowerCase()}/?s=${count}`, ROOT).href, text = `I clicked ${rate(count)} times a second for ${the(country)}. Can your country beat that?`; if (!count) { say('Click at least once first'); return; }
  if (navigator.share && matchMedia('(pointer: coarse)').matches) try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); say('Copied. Paste it to a friend'); } catch { prompt('Copy this and send it to a friend', text + ' ' + url); }
};
$('#go').onclick = ready; $('#again').onclick = ready;

// ---- picking a country
const box = $('#countries'), list = box.querySelector('ul'), plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), flag = c => new URL(`flags/${c.toLowerCase()}.webp`, ROOT).href;
function choose(c) { country = c; $('#pick img').src = flag(c); $('#pick b').textContent = NAMES[c]; art = null; g.clearRect(0, 0, cv.width, cv.height); cv.setAttribute('aria-label', NAMES[c] + ' as a block in its flag colours'); return load(c); }
function fill() { for (const c of Object.keys(NAMES).sort((a, b) => NAMES[a].localeCompare(NAMES[b]))) { const li = document.createElement('li'), b = document.createElement('button'), i = new Image(39, 26); i.loading = 'lazy'; i.alt = ''; i.src = flag(c); b.append(i, NAMES[c]); b.dataset.c = c; li.append(b); list.append(li); } }
$('#pick').onclick = () => { if (!list.children.length) fill(); for (const b of list.querySelectorAll('button')) b.toggleAttribute('aria-current', b.dataset.c === country); $('#find').value = ''; search(); box.showModal(); const now = list.querySelector('[aria-current]'); now?.scrollIntoView({ block: 'center' }); if (matchMedia('(pointer: fine)').matches) $('#find').focus(); else now?.focus({ preventScroll: true }); };
function search() { const q = plain($('#find').value.trim()); let n = 0; for (const li of list.children) { const c = li.firstChild.dataset.c, on = plain(NAMES[c]).includes(q) || c.toLowerCase() === q; li.hidden = !on; n += on; } $('#none').hidden = n > 0; } $('#find').oninput = search;
$('#find').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); list.querySelector('li:not([hidden]) button')?.click(); } }; // or the same press opens the list again
list.onclick = e => { const c = e.target.closest('button')?.dataset.c; if (c) { keep('country', c); choose(c); box.close(); } }; $('#shut').onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); };

if (rival) { $('#title').textContent = `${The(rival.c)} clicked ${rate(rival.n)} a second. Beat that`; $('#go').textContent = 'Beat it'; }
fit(); choose(country);
