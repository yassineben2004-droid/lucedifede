/* Pagina prodotto: offerte 1/2/3, stima di consegna, galleria, carrello.
   Il prodotto lo dice <body data-prodotto="...">. I prezzi arrivano da catalogo.js. */
(function () {
const C = window.CATALOGO;
const ID = document.body.dataset.prodotto;
const P = C.prodotti[ID];
const fmt = C.fmt;
const [uno, tanti] = P.unita;
const SOTTO = P.sotto || ['Per te', 'Uno per te, uno da regalare', 'Per tutta la famiglia'];

const conto = n => C.totale(Array.from({ length: n }, () => ({ p: ID })));
const barr = n => { if (!(P.prezzoPrima > P.prezzo)) return ''; return '<s class="barrato">' + fmt(P.prezzoPrima * n) + '</s>'; };
const OFFERTE = [
  { n: 1, titolo: '1 ' + uno,   sotto: SOTTO[0] },
  { n: 2, titolo: '2 ' + tanti, sotto: SOTTO[1], tag: 'Consigliata' },
  { n: 3, titolo: '3 ' + tanti, sotto: SOTTO[2], tag: 'Per la famiglia' }
];
let off = OFFERTE[0];

const box = document.getElementById('offerte');
box.innerHTML = OFFERTE.map((o, i) => {
  const t = conto(o.n);
  return `<button type="button" class="offerta" role="radio" data-i="${i}">
    ${o.tag ? `<span class="tag">${o.tag}</span>` : ''}
    <span class="radio"></span>
    <span class="cosa">
      <span class="t">${o.titolo}</span>
      <span class="s">${o.sotto}</span>
      ${t.sconto > 0 ? `<span class="risp">Risparmi ${fmt(t.sconto)}</span>` : ''}
    </span>
    <span class="prezzi">
      <span class="p">${barr(o.n)}${fmt(t.importo)}</span>
      <span class="cad">${o.n > 1 ? fmt(Math.round(t.importo / o.n)) + ' l’una' : 'spedizione gratis'}</span>
    </span>
  </button>`;
}).join('');

function aggiorna() {
  box.querySelectorAll('.offerta').forEach((b, i) => {
    b.classList.toggle('on', OFFERTE[i] === off);
    b.setAttribute('aria-checked', OFFERTE[i] === off);
  });
  const t = conto(off.n);
  document.getElementById('compra').textContent = 'Aggiungi al carrello · ' + fmt(t.importo);
  document.getElementById('prezzoSticky').innerHTML = fmt(t.importo) + '<small>' + off.titolo + '</small>';
}
box.addEventListener('click', e => {
  const b = e.target.closest('.offerta'); if (!b) return;
  off = OFFERTE[+b.dataset.i]; aggiorna();
});
// ?quante=2 preseleziona l'offerta (dai riquadri in home)
const q = +new URLSearchParams(location.search).get('quante');
if (OFFERTE[q - 1]) off = OFFERTE[q - 1];

function compra() {
  const pezzi = Array.from({ length: off.n }, () => ({ p: ID }));
  const messi = Carrello.aggiungi(pezzi);
  Carrello.apri();
  if (messi < pezzi.length) setTimeout(() => document.getElementById('cartCorpo').insertAdjacentHTML('afterbegin',
    `<div class="cart-bundle">Puoi mettere al massimo ${C.maxPezzi} pezzi per ordine. Per parrocchie e gruppi scrivici a ${C.email}</div>`), 30);
  try { window.va && window.va('event', { name: 'aggiungi_carrello', data: { prodotto: ID, pezzi: messi } }); } catch (e) {}
}
document.getElementById('compra').onclick = compra;
document.getElementById('compra2').onclick = compra;

const sticky = document.getElementById('sticky');
new IntersectionObserver(([e]) => sticky.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0),
  { rootMargin: '-90px 0px 0px 0px' }).observe(document.getElementById('compra'));

aggiorna();

/* ---------- galleria: miniature, frecce o scorrimento col dito ---------- */
(function () {
  const foto = P.foto;
  const main = document.getElementById('fotoMain');
  const tb = document.getElementById('thumbs');
  tb.innerHTML = foto.map((f, i) => `<button type="button" class="shot${i ? '' : ' on'}" data-i="${i}" aria-label="Foto ${i + 1}"><img src="${f}" alt="" loading="lazy"></button>`).join('');
  const thumbs = [...tb.children];
  let cur = 0;
  function mostra(i) {
    cur = (i + foto.length) % foto.length;
    main.src = foto[cur];
    thumbs.forEach((t, k) => t.classList.toggle('on', k === cur));
  }
  thumbs.forEach(t => t.addEventListener('click', () => mostra(+t.dataset.i)));
  document.getElementById('prima').onclick = () => mostra(cur - 1);
  document.getElementById('dopo').onclick = () => mostra(cur + 1);
  let x0 = null;
  const zona = document.getElementById('principale');
  zona.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  zona.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) mostra(cur + (dx < 0 ? 1 : -1));
  });
})();
})();
