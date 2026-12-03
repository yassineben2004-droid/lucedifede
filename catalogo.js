/* ============================================================
   CATALOGO LUCE DI FEDE — unica fonte di verità
   Lo usa il SERVER (api/create-payment-intent.js) per calcolare quanto paga
   davvero il cliente, e il SITO per mostrare i prezzi.
   Prezzi in CENTESIMI di euro (4490 = 44,90 €). Niente prezzi barrati finti (Omnibus).

   Per cambiare un prezzo: modifica qui (o dalla Centrale), poi
   `node strumenti/genera-pagine.js` per rigenerare le pagine.
   ============================================================ */
(function (root) {

const CATALOGO = {

  valuta_iso: 'eur',
  email: 'info@lucedifede.it',

  // DATI DEL VENDITORE (obbligatori per legge): compilali e rigenera le pagine.
  // Compaiono nel piè di pagina, nei Termini e nella Privacy.
  venditore: { ragione: '', indirizzo: '', piva: '' },

  // offerte su tutto il carrello in base a QUANTI pezzi ci sono. La chiave più alta vale "o più".
  // Il totale scontato viene arrotondato per difetto a ,90 (a favore del cliente):
  // con la croce a 44,90 → 2 croci 79,90 · 3 croci 109,90
  sconti: { 2: 11, 3: 18 },
  maxPezzi: 10,

  // giorni lavorativi: preparazione + consegna
  spedizione: { preparazione: [1, 2], consegna: [7, 12] },

  ordine: ['croce'],

  prodotti: {

    croce: {
      nome: 'Croce di Luce',
      breve: 'Croce di Luce',
      pagina: 'croce-di-luce.html',
      prezzo: 4490,
      emoji: '✝️',
      accento: '#8a6418',
      unita: ['croce', 'croci'],
      sotto: ['Per la tua casa', 'Una per te, una da regalare', 'Per figli, nipoti o figliocci'],
      foto: [1, 2, 3, 4, 5, 6, 7, 8].map(n => 'img/croce-' + n + '.jpg'),
      opzioni: []
    }
  }
};

/* ---------- funzioni comuni (sito e server) ---------- */

CATALOGO.fmt = c => (c / 100).toFixed(2).replace('.', ',') + ' €';

CATALOGO.scontoPer = function (n) {
  let pct = 0;
  Object.keys(CATALOGO.sconti).map(Number).sort((a, b) => a - b)
    .forEach(k => { if (n >= k) pct = CATALOGO.sconti[k]; });
  return pct;
};

// totale scontato di n pezzi: arrotondato per difetto a ,90
CATALOGO.scontato = function (pieno, n) {
  const pct = CATALOGO.scontoPer(n);
  if (!pct) return pieno;
  const x = Math.round(pieno * (100 - pct) / 100);
  return Math.floor((x - 90) / 100) * 100 + 90;
};

// prodotti in vendita (esclusi quelli con nascosto: true)
CATALOGO.visibili = CATALOGO.ordine.filter(id => !CATALOGO.prodotti[id].nascosto);

// controlla un articolo {p, ...opzioni}; null se qualcosa non va
CATALOGO.valuta = function (art) {
  const prod = art && CATALOGO.prodotti[art.p];
  if (!prod || prod.nascosto) return null;
  let prezzo = prod.prezzo;
  const parti = [];
  const scelte = {};
  for (const o of prod.opzioni) {
    const v = o.valori.find(x => x.id === String(art[o.id] == null ? o.predef : art[o.id]));
    if (!v) return null;
    scelte[o.id] = v.id;
    prezzo += v.piu || 0;
    parti.push(o.nome.toLowerCase() + ' ' + v.nome);
  }
  return { p: art.p, scelte, prezzo, nome: prod.nome, breve: prod.breve,
           dettagli: parti.length ? parti.join(', ') : '1 ' + prod.unita[0] };
};

// totale del carrello: [{p, ...opzioni}, ...]
CATALOGO.totale = function (articoli) {
  const righe = articoli.map(CATALOGO.valuta);
  if (righe.some(r => !r)) return null;
  const pieno = righe.reduce((s, r) => s + r.prezzo, 0);
  const pct = CATALOGO.scontoPer(righe.length);
  const importo = CATALOGO.scontato(pieno, righe.length);
  const confronto = righe.reduce((t, r) => { const pr = CATALOGO.prodotti[r.p]; return t + r.prezzo + (pr.prezzoPrima > pr.prezzo ? pr.prezzoPrima - pr.prezzo : 0); }, 0);
  return { righe, pieno, pct, importo, sconto: pieno - importo, confronto };
};

/* ---------- date di consegna stimate (giorni lavorativi italiani) ---------- */
const FESTE = ['01-01', '01-06', '04-25', '05-01', '06-02', '08-15', '11-01', '12-08', '12-25', '12-26'];
const due = n => String(n).padStart(2, '0');
function dopoLavorativi(da, n) {
  const d = new Date(da.getFullYear(), da.getMonth(), da.getDate(), 12);
  while (n > 0) {
    d.setDate(d.getDate() + 1);
    const g = d.getDay();
    if (g !== 0 && g !== 6 && !FESTE.includes(due(d.getMonth() + 1) + '-' + due(d.getDate()))) n--;
  }
  return d;
}
const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const dataIt = d => GIORNI[d.getDay()] + ' ' + d.getDate() + ' ' + MESI[d.getMonth()];

CATALOGO.consegna = function (oggi) {
  oggi = oggi || new Date();
  const s = CATALOGO.spedizione;
  const da = dopoLavorativi(oggi, s.preparazione[0] + s.consegna[0]);
  const a = dopoLavorativi(oggi, s.preparazione[1] + s.consegna[1]);
  // Natale: detto con onestà, in base alla stima
  let natale = '';
  const y = oggi.getFullYear(), vigilia = new Date(y, 11, 24, 23, 59);
  if (oggi >= new Date(y, 9, 1) && oggi <= vigilia) {
    if (a <= vigilia) natale = 'ok';
    else if (da <= vigilia) natale = 'forse';
    else natale = 'no';
  }
  return { da, a, testo: 'tra ' + dataIt(da) + ' e ' + dataIt(a), natale };
};

if (typeof module !== 'undefined' && module.exports) module.exports = CATALOGO;
else root.CATALOGO = CATALOGO;

})(typeof window !== 'undefined' ? window : this);
