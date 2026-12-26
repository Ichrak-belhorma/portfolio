const D = window.DATA;
const nf = new Intl.NumberFormat('fr-FR');
const $ = s => document.querySelector(s);

/* Gares */
const NOMS = {'SAINT-LAZARE': 'Saint-Lazare', 'GARE DU NORD': 'Gare du Nord', 'CHATELET': 'Châtelet', 'GARE DE LYON': 'Gare de Lyon', 'MONTPARNASSE': 'Montparnasse', 'LA DEFENSE': 'La Défense'};
const gares = D.gares.filter(g => NOMS[g.nom]);
const max = Math.max(...gares.flatMap(g => [g.semaine, g.samedi]));
$('#gares').innerHTML = gares.map(g => `<li><span>${NOMS[g.nom]}</span><i></i><b></b></li>`).join('');
const TXT = {
  semaine: "En semaine, La Défense est presque aussi remplie que Châtelet. C'est un quartier de bureaux. Que se passe-t-il le samedi ?",
  samedi: "Le samedi, La Défense perd beaucoup de monde, alors que Châtelet en gagne. L'explication la plus probable : d'un côté les bureaux, de l'autre les commerces."
};
function bars(k) {
  document.querySelectorAll('#gares li').forEach((li, i) => {
    li.querySelector('i').style.setProperty('--w', gares[i][k] / max * 100 + '%');
    li.querySelector('b').textContent = nf.format(gares[i][k]);
  });
  $('#gares-txt').textContent = TXT[k];
}
document.querySelectorAll('[data-jour]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-jour]').forEach(o => o.setAttribute('aria-pressed', o === b));
  bars(b.dataset.jour);
});
bars('semaine');

/* Électricité */
const svg = $('#elec'), rows = D.elec;
let W, H, x, y, idx = 14;
function draw() {
  W = svg.clientWidth; H = svg.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const all = rows.flatMap(r => [r[1], r[2]]), hi = Math.max(...all) * 1.02, lo = Math.min(...all) * .9;
  x = i => 6 + i * (W - 12) / (rows.length - 1);
  y = v => H - 6 - (v - lo) / (hi - lo) * (H - 12);
  const path = k => rows.map((r, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(r[k]).toFixed(1)).join('');
  svg.innerHTML = `<path d="${path(1)}" fill="none" stroke="#2446d8" stroke-width="2"/><path d="${path(2)}" fill="none" stroke="#d9540b" stroke-width="1.5"/><line id="cur" y1="0" y2="${H}" stroke="#14204a"/><circle id="d1" r="5" fill="#2446d8"/><circle id="d2" r="5" fill="#d9540b"/>`;
  show(idx);
}
function show(i) {
  idx = Math.max(0, Math.min(rows.length - 1, i));
  const [j, reel, prevu] = rows[idx], X = x(idx);
  $('#cur').setAttribute('x1', X); $('#cur').setAttribute('x2', X);
  [['#d1', reel], ['#d2', prevu]].forEach(([s, v]) => { $(s).setAttribute('cx', X); $(s).setAttribute('cy', y(v)); });
  const date = new Date(j + 'T12:00').toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'});
  const ecart = Math.abs(reel - prevu) / reel * 100;
  $('#elec-txt').textContent = `Le ${date}, la région a consommé ${nf.format(reel)} mégawatts en moyenne. Le modèle avait prévu ${nf.format(prevu)}, soit ${ecart.toFixed(1).replace('.', ',')} % d'écart.`;
}
svg.addEventListener('pointermove', e => {
  const b = svg.getBoundingClientRect();
  show(Math.round((e.clientX - b.left - 6) / (W - 12) * (rows.length - 1)));
});
svg.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(idx + (e.key === 'ArrowLeft' ? -1 : 1)); }
});
addEventListener('resize', draw);
draw();

/* Copier l'adresse */
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText('belhorma.ichrak@gmail.com');
    $('#copied').textContent = "Adresse copiée. Vous pouvez la coller dans votre messagerie.";
  } catch {
    getSelection().selectAllChildren($('#address'));
    $('#copied').textContent = "L'adresse est sélectionnée. Faites Ctrl + C pour la copier.";
  }
};
