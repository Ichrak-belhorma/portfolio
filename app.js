const D = window.DATA;
const nf = new Intl.NumberFormat('fr-FR');
const day = s => new Date(s + 'T12:00').toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
const $ = s => document.querySelector(s);
const svg = $('#pulse');
let set = 'metro', idx = null, W, H, x, y, rows;

const SETS = {
  metro: {rows: D.metro, main: r => r[1], unit: 'validations',
    cap: "Validations par jour sur le réseau ferré d'Île-de-France. Les creux sont les week-ends et les jours fériés. Passez la souris sur la courbe."},
  elec: {rows: D.elec, main: r => r[1], unit: 'MW',
    cap: "Consommation moyenne par jour en Île-de-France en 2025. Trait plein : réel. Pointillés : prévu la veille par mon modèle."}
};

function draw() {
  const s = SETS[set]; rows = s.rows;
  W = svg.clientWidth; H = svg.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const all = set === 'elec' ? rows.flatMap(r => [r[1], r[2]]) : rows.map(s.main);
  const lo = Math.min(...all) * .92, hi = Math.max(...all) * 1.03;
  x = i => 4 + i * (W - 8) / (rows.length - 1);
  y = v => H - 8 - (v - lo) / (hi - lo) * (H - 16);
  const path = k => rows.map((r, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(r[k]).toFixed(1)).join('');
  svg.innerHTML =
    `<path d="${path(1)}" fill="none" stroke="${set === 'metro' ? '#2446d8' : '#101b3d'}" stroke-width="2" stroke-linejoin="round"/>` +
    (set === 'elec' ? `<path d="${path(2)}" fill="none" stroke="#c77800" stroke-width="1.6" stroke-dasharray="4 3"/>` : '') +
    `<line id="cur" y1="0" y2="${H}" stroke="#101b3d" stroke-width="1"/><circle id="dot" r="5" fill="#101b3d"/>`;
  $('#cap').textContent = s.cap;
  show(idx ?? rows.reduce((m, r, i) => r[1] > rows[m][1] ? i : m, 0));
}

function show(i) {
  idx = Math.max(0, Math.min(rows.length - 1, i));
  const r = rows[idx];
  $('#cur').setAttribute('x1', x(idx)); $('#cur').setAttribute('x2', x(idx));
  $('#dot').setAttribute('cx', x(idx)); $('#dot').setAttribute('cy', y(r[1]));
  $('#r-val').textContent = nf.format(r[1]) + ' ' + SETS[set].unit;
  $('#r-txt').textContent = day(r[0]) + (set === 'elec' ? `, prévu : ${nf.format(r[2])} MW` : '');
}

svg.addEventListener('pointermove', e => {
  const b = svg.getBoundingClientRect();
  show(Math.round((e.clientX - b.left - 4) / (W - 8) * (rows.length - 1)));
});
svg.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(idx + (e.key === 'ArrowLeft' ? -1 : 1)); }
});
document.querySelectorAll('[data-set]').forEach(b => b.onclick = () => {
  set = b.dataset.set; idx = null;
  document.querySelectorAll('[data-set]').forEach(o => o.setAttribute('aria-pressed', o === b));
  draw();
});

const list = $('#gares');
const max = Math.max(...D.gares.flatMap(g => [g.semaine, g.samedi]));
const title = s => s.toLowerCase().replace(/(^|[\s\-'.])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/ (Du|De) /g, m => m.toLowerCase()).replace("L'Est", "l'Est").replace('Chatelet', 'Châtelet').replace('Defense', 'Défense').replace('Republique', 'République');
list.innerHTML = D.gares.map(g => `<li><span>${title(g.nom)}</span><i></i><b></b></li>`).join('');
function bars(k) {
  [...list.children].forEach((li, i) => {
    li.querySelector('i').style.setProperty('--w', D.gares[i][k] / max * 100 + '%');
    li.querySelector('b').textContent = nf.format(D.gares[i][k]);
  });
}
document.querySelectorAll('[data-jour]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-jour]').forEach(o => o.setAttribute('aria-pressed', o === b));
  bars(b.dataset.jour);
});
bars('semaine');

const moisMax = Math.max(...D.mois);
$('#mois').innerHTML = D.mois.map((v, i) => `<div title="${nf.format(v)} MW"><span>${nf.format(Math.round(v / 100) / 10)}k</span><i style="height:${v / moisMax * 80}%"></i>${'JFMAMJJASOND'[i]}</div>`).join('');

fetch('cv-ichrak-belhorma.pdf', {method: 'HEAD'}).then(r => { if (r.ok) $('#cv').hidden = false; }).catch(() => {});
addEventListener('resize', draw);
draw();
