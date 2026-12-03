#!/usr/bin/env node
/* Genera tutte le pagine HTML del sito (tranne checkout e conferma) da
   catalogo.js (prezzi, foto, dati venditore) + i testi qui sotto.
   Uso:  node strumenti/genera-pagine.js  */

const fs = require('fs');
const path = require('path');
const C = require('../catalogo.js');

const RADICE = path.join(__dirname, '..');
const SITO = 'https://lucedifede.it';
const fmt = C.fmt;
const barr = p => p.prezzoPrima > p.prezzo ? `<s class="barrato">${fmt(p.prezzoPrima)}</s>` : '';
// testi cambiati dalla dashboard Centrale (sovrascrivono quelli qui sotto)
const MOD = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'testi-modificati.json'), 'utf8')); } catch (e) { return {}; } })();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));

const S2 = C.sconti[2], S3 = C.sconti[3];

/* ============================================================
   TESTI DELLE PAGINE (tono: rispettoso, semplice, concreto)
   Niente promesse non verificate: nessun "fatto a mano", niente recensioni inventate.
   ============================================================ */
const T = {
  croce: {
    titolo: 'Croce di Luce — croce luminosa con sei scene del Vangelo | Luce di Fede',
    meta: 'Croce luminosa da parete con sei scene della vita di Gesù, dalla Natività alla Resurrezione. Luce calda con telecomando. Un regalo per Natale, Battesimo, Comunione e Cresima.',
    badge: 'La vita di Gesù, in sei scene',
    sub: 'Una croce da appendere con sei piccole scene in rilievo della vita di Gesù, racchiuse nella trasparenza della croce. Con il telecomando si accende una luce calda che illumina le scene e disegna un alone sulla parete.'
  }
};

const SCENE = [
  ['scena-nativita', 'La Natività', 'Maria e Giuseppe accanto al Bambino, sotto la stella.'],
  ['scena-battesimo', 'Il Battesimo', 'Giovanni versa l’acqua su Gesù nel Giordano.'],
  ['scena-acque', 'Sulle acque', 'Gesù cammina sul mare verso la barca dei discepoli.'],
  ['scena-cena', 'L’Ultima Cena', 'La tavola con gli apostoli, la sera del dono.'],
  ['scena-getsemani', 'Il Getsemani', 'La preghiera nell’orto degli ulivi.'],
  ['scena-resurrezione', 'La Resurrezione', 'Il sepolcro aperto e Cristo risorto, al centro della croce.']
];

const OCCASIONI = [
  ['Natale', 'Si accende la sera della vigilia e resta in casa tutto l’anno.'],
  ['Battesimo', 'Un ricordo che il bambino potrà guardare crescendo, scena dopo scena.'],
  ['Prima Comunione', 'Con l’Ultima Cena al braccio della croce: il significato di quel giorno.'],
  ['Cresima', 'Il pensiero di un padrino o di una madrina che non finisce in un cassetto.'],
  ['Per mamma, papà e nonni', 'Per chi dice sempre «non mi serve niente».'],
  ['Una casa nuova', 'Un segno di fede da mettere sulla parete più importante.']
];

const GIORNI = `${C.spedizione.consegna[0]}-${C.spedizione.consegna[1]}`;
const FAQ = [
  ['Quando arriva?', `Prepariamo l’ordine in ${C.spedizione.preparazione.join('-')} giorni lavorativi, poi la consegna richiede ${GIORNI} giorni lavorativi. La spedizione è gratuita in tutta Italia e ricevi il numero di tracciamento via email appena il pacco parte.`],
  ['Come si accende?', 'Con il telecomando senza fili: un tocco per accendere la luce calda, un tocco per spegnerla.'],
  ['Come si pagano due o tre croci?', `L’offerta si applica da sola: 2 croci ${fmt(C.totale([{p:'croce'},{p:'croce'}]).importo)}, 3 croci ${fmt(C.totale([{p:'croce'},{p:'croce'},{p:'croce'}]).importo)}. Non serve nessun codice. Un ordine viene spedito a un solo indirizzo.`],
  ['È un regalo: posso spedirla direttamente a chi la riceve?', 'Sì. Al pagamento inserisci nome e indirizzo di chi la riceve e la tua email. Puoi anche preparare e stampare un <a href="biglietto.html">biglietto di auguri</a> da consegnare di persona.'],
  ['Posso pagare in contrassegno?', 'No, si paga online in modo sicuro con carta di credito, di debito o prepagata e con gli altri metodi mostrati al pagamento. I dati della carta vanno direttamente a Stripe: noi non li vediamo.'],
  ['E se non mi piace?', 'Hai 14 giorni dalla consegna per recedere, senza spiegazioni. Le spese di restituzione sono a tuo carico. Puoi farlo anche online da <a href="recesso.html">Recedere dal contratto qui</a>.'],
  ['Se arriva rotta o non funziona?', `Scrivici subito a <a href="mailto:${C.email}">${C.email}</a> con il numero d’ordine e una foto: la sostituiamo o ti rimborsiamo, e il reso è a carico nostro.`]
];

/* ============================================================
   PEZZI DI PAGINA
   ============================================================ */
const CROCE_SVG = `<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#e2b558" stroke-width="1.6" stroke-linecap="round" opacity=".8"><path d="M8 5l4 4M32 5l-4 4M8 27l4-4M32 27l-4-4"/></g><path d="M17.500 3h5v10h9v5h-9v19h-5V18h-9v-5h9z" fill="#e2b558"/></svg>`;
const LOGO = `<a class="logo" href="index.html">${CROCE_SVG}<span><b>Luce di Fede</b><small>OGGETTI DI FEDE</small></span></a>`;
const PAGAMENTI = '<div class="pagamenti"><span>VISA</span><span>Mastercard</span><span>American Express</span><span>Apple Pay</span><span>Google Pay</span></div>';

const TOPBAR = `<div class="topbar">Spedizione gratuita in tutta Italia · 2 croci a ${fmt(C.totale([{p:'croce'},{p:'croce'}]).importo)}</div>`;
const VOCI = [['croce-di-luce.html', 'La Croce di Luce'], ['index.html#idee-regalo', 'Idee regalo'], ['index.html#domande', 'Domande'], ['contact.html', 'Contatti']];
const HEADER = `<header><div class="wrap testa-in">${LOGO}<nav>${VOCI.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}</nav></div></header>
<div class="menu-tel">${[['croce-di-luce.html', 'La croce'], ['index.html#idee-regalo', 'Idee regalo'], ['contact.html', 'Aiuto']].map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}</div>`;

const V = C.venditore || {};
const DATI_VENDITORE = [V.ragione, V.indirizzo, V.piva ? 'P. IVA ' + V.piva : ''].filter(Boolean).join(' · ');
const FOOTER = `<footer>
  <div class="wrap">
    ${LOGO}
    <nav>
      <a href="croce-di-luce.html">La Croce di Luce</a>
      <a href="biglietto.html">Biglietto di auguri</a>
      <a href="shipping.html">Spedizioni e resi</a>
      <a href="terms.html">Termini di vendita</a>
      <a href="privacy.html">Privacy e cookie</a>
      <a href="contact.html">Contatti</a>
    </nav>
    <a class="recedi" href="recesso.html">Recedere dal contratto qui</a>
    <div class="ragione">
      Luce di Fede${DATI_VENDITORE ? ' · ' + esc(DATI_VENDITORE) : ''}<br>
      Email: <a href="mailto:${C.email}">${C.email}</a> · Prezzi in euro, IVA inclusa<br>
      Le immagini sono ambientazioni illustrative realizzate in digitale: colori, luce e proporzioni possono variare leggermente.
    </div>
    ${PAGAMENTI}
  </div>
</footer>`;

const ANALYTICS = `<!-- Vercel Web Analytics (senza cookie) + Centrale -->
<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js"></script>
<script defer src="https://pijamamania.it/ct.js" data-store="lucedifede"></script>`;

function head({ titolo, meta, file, tipo, prezzo, noindex }) {
  const url = SITO + '/' + (file === 'index.html' ? '' : file.replace('.html', ''));
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titolo)}</title>
<meta name="description" content="${esc(meta)}">
<meta name="theme-color" content="#14213d">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${url}">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="${tipo || 'website'}">
<meta property="og:site_name" content="Luce di Fede">
<meta property="og:locale" content="it_IT">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(titolo)}">
<meta property="og:description" content="${esc(meta)}">
<meta property="og:image" content="${SITO}/img/og.jpg">
${prezzo ? `<meta property="product:price:amount" content="${(prezzo / 100).toFixed(2)}">
<meta property="product:price:currency" content="EUR">
` : ''}<link rel="preload" href="fonts/lora-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="stile.css">
</head>`;
}

const script = (...extra) => ['catalogo.js', 'carrello.js', ...extra].map(f => `<script src="${f}"></script>`).join('\n');

const sezScene = `<section id="scene">
  <div class="wrap">
    <span class="occhiello">Dalla Natività alla Resurrezione</span>
    <h2>Sei scene da guardare, una per una</h2>
    <p class="intro">Una storia che si può raccontare ai figli e ai nipoti, indicando una scena alla volta.</p>
    <div class="scene">
      ${SCENE.map(([f, n, d]) => `<figure><img src="img/${f}.jpg" alt="${esc(n)}" loading="lazy"><figcaption><b>${n}</b>${d}</figcaption></figure>`).join('\n      ')}
    </div>
  </div>
</section>`;

const sezVideo = `<section class="alterna">
  <div class="wrap">
    <h2>Guardala accendersi</h2>
    <p class="intro">Premi il tasto di riproduzione: un tocco sul telecomando e la parete si illumina.</p>
    <div class="filmato"><video src="video/accensione.mp4" poster="img/poster-video.jpg" controls muted playsinline preload="none"></video></div>
    <p class="nota-foto">Ambientazione illustrativa realizzata in digitale.</p>
  </div>
</section>`;

const sezOccasioni = `<section id="idee-regalo">
  <div class="wrap">
    <span class="occhiello">Idee regalo</span>
    <h2>Per i momenti che contano</h2>
    <div class="occasioni">
      ${OCCASIONI.map(([n, d]) => `<div><h3>${n}</h3><p>${d}</p></div>`).join('\n      ')}
    </div>
    <p class="intro" style="margin:26px auto 0">Vuoi accompagnarla con due parole? <a href="biglietto.html"><b>Prepara e stampa il biglietto</b></a>: è gratis.</p>
  </div>
</section>`;

const sezFaq = `<section id="domande">
  <div class="wrap stretto">
    <h2>Le domande più frequenti</h2>
${FAQ.map(([q, a]) => `    <details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
  </div>
</section>`;

const sezAiuto = `<section>
  <div class="wrap stretto">
    <div class="aiuto">
      <h3>Hai un dubbio prima di ordinare?</h3>
      <p>Scrivici con parole tue: ti rispondiamo noi, per email.</p>
      <a class="cta" href="mailto:${C.email}">Scrivi a ${C.email}</a>
    </div>
  </div>
</section>`;

/* ---------- home ---------- */
function homepage() {
  const p = C.prodotti.croce;
  const tre = [1, 2, 3].map(n => C.totale(Array.from({ length: n }, () => ({ p: 'croce' }))));
  const piani = [
    ['1 croce', 'Per la tua casa', ''],
    ['2 croci', 'Una per te, una da regalare', 'Consigliata'],
    ['3 croci', 'Per figli, nipoti o figliocci', '']
  ].map(([n, per, tag], i) => `<div class="piano${tag ? ' evidenza' : ''}">
        ${tag ? `<span class="tag">${tag}</span>` : ''}
        <span class="quanto">${n}</span><span class="per">${per}</span>
        <span class="costo">${fmt(tre[i].importo)}</span>
        <span class="cad">${i ? fmt(Math.round(tre[i].importo / (i + 1))) + ' l’una · ' : ''}spedizione gratuita</span>
        ${tre[i].sconto ? `<span class="risp">Risparmi ${fmt(tre[i].sconto)}</span>` : ''}
        <span class="spazio"></span>
        <a class="cta largo" href="croce-di-luce.html?quante=${i + 1}">Scelgo ${n}</a>
      </div>`).join('\n      ');

  return `${head({ titolo: 'Luce di Fede — Oggetti di fede per la tua casa e per chi ami', meta: 'La Croce di Luce: sei scene della vita di Gesù illuminate da una luce calda. Un regalo di fede per Natale, Battesimo, Comunione e Cresima. Spedizione gratuita in Italia.', file: 'index.html' })}
<body>

${TOPBAR}

${HEADER}

<section class="apertura">
  <div class="dentro">
    <div class="foto"><img src="img/hero.jpg" alt="La Croce di Luce accesa sopra il camino, a Natale" fetchpriority="high"></div>
    <div class="testi">
      <h1>Oggetti di fede per la tua casa e per chi ami</h1>
      <p>La Croce di Luce racconta la vita di Gesù in sei scene, illuminate da una luce calda che si accende con il telecomando.</p>
      <div class="azioni">
        <a class="cta" href="croce-di-luce.html">Scopri la Croce di Luce · ${fmt(p.prezzo)}</a>
        <a class="cta chiaro" href="#idee-regalo">Idee regalo</a>
      </div>
    </div>
  </div>
</section>

<div class="fascia-consegna"><div class="wrap stretto"><div class="consegna" data-consegna>
  <span class="ico">🚚</span><span><b>Spedizione gratuita</b> in tutta Italia. Consegna in ${GIORNI} giorni lavorativi.</span>
</div></div></div>

${sezScene}

<section class="alterna" id="offerte-home">
  <div class="wrap">
    <h2>Più la condividi, meno la paghi</h2>
    <p class="intro">L’offerta si applica da sola, senza codici.</p>
    <div class="listino">
      ${piani}
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <h2>Ordinare è semplice</h2>
    <ol class="passi">
      <li><b>Scegli quante croci</b><span>Una, due o tre. Premi «Aggiungi al carrello».</span></li>
      <li><b>Scrivi l’indirizzo e paga</b><span>Senza creare account. Carta o gli altri metodi mostrati, in modo sicuro.</span></li>
      <li><b>Ricevi l’email</b><span>Prima la conferma dell’ordine, poi il numero per seguire il pacco.</span></li>
    </ol>
  </div>
</section>

${sezOccasioni}

<section class="versetto">
  <div class="wrap stretto">
    <blockquote>«Voi siete la luce del mondo»</blockquote>
    <cite>Matteo 5,14</cite>
  </div>
</section>

<section class="alterna">
  <div class="wrap">
    <h2>Comprare con tranquillità</h2>
    <div class="vantaggi">
      <div><span class="em">🔒</span><b>Pagamento protetto</b><span class="d">Gestito da Stripe: i dati della carta non passano da noi.</span></div>
      <div><span class="em">🚚</span><b>Spedizione gratuita</b><span class="d">In tutta Italia, con numero di tracciamento via email.</span></div>
      <div><span class="em">↩️</span><b>14 giorni per ripensarci</b><span class="d">Puoi recedere anche online. Reso a carico del cliente.</span></div>
      <div><span class="em">💬</span><b>Ti rispondiamo noi</b><span class="d">Per ogni dubbio scrivi a ${C.email}.</span></div>
    </div>
  </div>
</section>

${sezFaq}

${sezAiuto}

${FOOTER}

${script('consegna.js')}
${ANALYTICS}
</body>
</html>
`;
}

/* ---------- pagina prodotto ---------- */
function paginaProdotto(id) {
  const p = C.prodotti[id], t = Object.assign({}, T[id], MOD[id] || {});
  return `${head({ titolo: t.titolo, meta: t.meta, file: p.pagina, tipo: 'product', prezzo: p.prezzo })}
<body data-prodotto="${id}">

${TOPBAR}

${HEADER}

<main class="wrap">
  <div class="hero">

    <div class="gallery">
      <div class="shot principale" id="principale">
        <img id="fotoMain" src="${p.foto[0]}" alt="${esc(p.nome)}">
        <div class="frecce"><button type="button" id="prima" aria-label="Foto precedente">‹</button><button type="button" id="dopo" aria-label="Foto successiva">›</button></div>
      </div>
      <div class="thumbs" id="thumbs"></div>
    </div>

    <div class="scheda">
      <h1>${esc(p.nome)}</h1>
      <p class="riassunto">${t.badge}</p>
      <div class="prezzo-top">${barr(p)}${fmt(p.prezzo)}<small>IVA inclusa · spedizione gratuita</small></div>
      <ul class="punti">
        <li>Sei scene della vita di Gesù in rilievo</li>
        <li>Luce calda che disegna un alone sulla parete</li>
        <li>Si accende e si spegne con il telecomando</li>
        <li>14 giorni per il recesso</li>
      </ul>

      <div class="passo-titolo">Quante croci desideri?</div>
      <div class="offerte" id="offerte" role="radiogroup" aria-label="Quante croci"></div>

      <div class="consegna" data-consegna><span class="ico">🚚</span><span><b>Spedizione gratuita.</b> Consegna in ${GIORNI} giorni lavorativi.</span></div>

      <button class="cta largo" id="compra" type="button">Aggiungi al carrello</button>
      <p class="sicuro">🔒 Pagamento sicuro · senza creare un account</p>
      ${PAGAMENTI}

      <div class="info-acc">
        <details open><summary>Com’è fatta</summary><p>${t.sub}</p></details>
        <details><summary>Spedizione</summary><p>Prepariamo l’ordine in ${C.spedizione.preparazione.join('-')} giorni lavorativi, poi la consegna richiede ${GIORNI} giorni lavorativi. Tracciamento via email.</p></details>
        <details><summary>Reso e garanzia</summary><p>14 giorni dalla consegna per recedere (reso a carico del cliente) e garanzia legale di 24 mesi. <a href="shipping.html#returns">Tutti i dettagli</a>.</p></details>
      </div>
    </div>

  </div>
</main>

${sezScene}

${sezVideo}

${sezOccasioni}

<div class="alterna">${sezFaq}</div>

${sezAiuto}

${FOOTER}

<div class="sticky" id="sticky">
  <div class="p" id="prezzoSticky">${fmt(p.prezzo)}</div>
  <button class="cta" id="compra2" type="button">Aggiungi al carrello</button>
</div>

${script('consegna.js', 'pagina-prodotto.js')}
${ANALYTICS}
</body>
</html>
`;
}

/* ---------- pagine di testo ---------- */
function paginaTesto(file, titolo, corpo, { noindex, extra } = {}) {
  return `${head({ titolo: titolo + ' — Luce di Fede', meta: titolo + ' di Luce di Fede.', file, noindex })}
<body>
${HEADER}
<main class="testo">
${corpo}
</main>
${FOOTER}
${script()}
${extra ? extra + '\n' : ''}${ANALYTICS}
</body>
</html>
`;
}

const M = `<a href="mailto:${C.email}">${C.email}</a>`;
const AGG = '<p class="agg">Ultimo aggiornamento: 3 dicembre 2026</p>';
const CHI = DATI_VENDITORE ? 'Luce di Fede · ' + esc(DATI_VENDITORE) : 'Luce di Fede';

const TERMINI = `<h1>Termini di vendita</h1>
${AGG}
<p>Queste condizioni regolano gli acquisti fatti su questo sito. Se qualcosa non è chiaro, scrivici a ${M}.</p>
<h2>1. Chi vende</h2>
<p>Il venditore è ${CHI}, contattabile all’indirizzo email ${M}.</p>
<h2>2. A chi si applicano</h2>
<p>Le condizioni valgono per gli acquisti dei consumatori. Si applicano in ogni caso le tutele del Codice del Consumo (D.Lgs. 206/2005), che queste condizioni non limitano.</p>
<h2>3. Prodotti</h2>
<p>Descriviamo i prodotti nel modo più fedele possibile. Le immagini sono ambientazioni illustrative realizzate in digitale: colori, luce e proporzioni possono variare leggermente.</p>
<h2>4. Prezzi e offerte</h2>
<ul>
<li>I prezzi sono in euro e comprendono l’IVA. La spedizione in Italia è gratuita.</li>
<li>Con 2 pezzi si applica il -${S2}%, con 3 o più il -${S3}%; il totale scontato è arrotondato per difetto a ,90. L’offerta si applica da sola e il prezzo finale è sempre mostrato prima del pagamento.</li>
</ul>
<h2>5. Conclusione dell’ordine</h2>
<p>Il contratto si conclude quando il pagamento va a buon fine. Subito dopo ricevi un’email di conferma con il numero d’ordine e il riepilogo. Prima di pagare puoi controllare e correggere quantità e dati di spedizione. Possiamo annullare e rimborsare per intero un ordine in caso di evidente errore di prezzo, sospetta frode o prodotto non più disponibile.</p>
<h2>6. Pagamento</h2>
<p>Si paga online con carta e con gli altri metodi mostrati al pagamento. I pagamenti sono gestiti da Stripe: i dati della carta non passano dai nostri server.</p>
<h2>7. Spedizione</h2>
<p>Tempi e tracciamento sono spiegati in <a href="shipping.html">Spedizioni e resi</a>.</p>
<h2>8. Diritto di recesso</h2>
<p>Puoi recedere entro 14 giorni dalla consegna senza dare spiegazioni, scrivendoci oppure con la funzione online <a href="recesso.html">Recedere dal contratto qui</a>. Le spese di restituzione sono a carico del cliente. Procedura completa in <a href="shipping.html#returns">Spedizioni e resi</a>.</p>
<h2>9. Garanzia legale</h2>
<p>I prodotti sono coperti dalla garanzia legale di conformità (artt. 128 e seguenti del Codice del Consumo) per 24 mesi dalla consegna.</p>
<h2>10. Reclami e legge applicabile</h2>
<p>Per un reclamo scrivici a ${M}. Il contratto è regolato dalla legge italiana; per le controversie con un consumatore è competente il giudice del luogo in cui il consumatore risiede.</p>`;

const PRIVACY = `<h1>Privacy e cookie</h1>
${AGG}
<p>Quali dati raccogliamo quando visiti il sito o compri da noi, perché, e quali sono i tuoi diritti secondo il Regolamento UE 2016/679 (GDPR).</p>
<h2>Titolare del trattamento</h2>
<p>${CHI}, contattabile a ${M}.</p>
<h2>Dati che raccogliamo</h2>
<ul>
<li><strong>Dati dell’ordine:</strong> nome, email, telefono e indirizzo di spedizione.</li>
<li><strong>Dati di pagamento:</strong> gestiti direttamente da Stripe. Non vediamo il numero completo della carta.</li>
<li><strong>Richieste di recesso:</strong> nome, numero d’ordine, email e il testo che scrivi.</li>
<li><strong>Statistiche di visita:</strong> con Vercel Web Analytics e con un nostro contatore, senza cookie. Il contatore salva nel tuo browser un codice casuale per non contarti due volte.</li>
</ul>
<h2>Perché li usiamo</h2>
<ul>
<li>Per gestire, spedire e assisterti sull’ordine (esecuzione del contratto).</li>
<li>Per obblighi di legge e fiscali, per prevenire le frodi e per capire come viene usato il sito (obbligo di legge e legittimo interesse).</li>
</ul>
<p>Non vendiamo i tuoi dati e non ti mandiamo pubblicità via email se non la chiedi.</p>
<h2>Con chi li condividiamo</h2>
<p>Solo con i fornitori necessari: Stripe (pagamenti), fornitori e corrieri (consegna), Google (posta elettronica), Vercel e il relativo database (sito e statistiche). Alcuni possono trattare dati fuori dall’Unione Europea con le garanzie previste dal GDPR.</p>
<h2>Per quanto tempo</h2>
<p>I dati degli ordini sono conservati per il tempo richiesto dalle norme fiscali (di regola 10 anni).</p>
<h2>Cookie</h2>
<p>Non usiamo cookie pubblicitari o di profilazione. Il carrello è salvato nella memoria del tuo browser. Stripe può usare cookie tecnici necessari alla sicurezza dei pagamenti.</p>
<h2>I tuoi diritti</h2>
<p>Puoi chiedere di accedere ai tuoi dati, correggerli, cancellarli, riceverne copia, limitarne il trattamento o opporti, scrivendo a ${M}. Puoi presentare reclamo al <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener">Garante per la protezione dei dati personali</a>.</p>`;

const SPEDIZIONI = `<h1>Spedizioni e resi</h1>
${AGG}
<div class="riquadro"><p><strong>In breve:</strong> spedizione gratuita in Italia · preparazione in ${C.spedizione.preparazione.join('-')} giorni lavorativi · consegna in ${GIORNI} giorni lavorativi · tracciamento via email · 14 giorni per il recesso.</p></div>
<h2>Spedizione</h2>
<p>Spediamo gratuitamente in tutta Italia, a San Marino e in Città del Vaticano. I giorni lavorativi non comprendono sabato, domenica e festivi. Nel periodo di Natale i corrieri possono impiegare qualche giorno in più.</p>
<p>Controlla che l’indirizzo sia completo (scala, interno, citofono). Se il pacco non arriva nei tempi indicati, scrivici a ${M} con il numero d’ordine.</p>
<h2 id="returns">Diritto di recesso (14 giorni)</h2>
<p>Puoi recedere <strong>entro 14 giorni dalla consegna</strong>, senza spiegazioni:</p>
<ol>
<li>usa <a href="recesso.html">Recedere dal contratto qui</a>, oppure scrivi a ${M} con il numero d’ordine (inizia con LF-);</li>
<li>ti inviamo l’indirizzo per il reso;</li>
<li>rispedisci il prodotto entro 14 giorni dalla tua comunicazione, completo di tutte le parti. <strong>Le spese di restituzione sono a carico del cliente.</strong></li>
</ol>
<p>Rimborsiamo entro 14 giorni dalla tua comunicazione con lo stesso metodo di pagamento; possiamo attendere di aver ricevuto il prodotto o la prova della spedizione. Se il prodotto è stato usato oltre la semplice prova, il rimborso può essere ridotto in proporzione.</p>
<h2>Prodotto danneggiato, difettoso o sbagliato</h2>
<p>Scrivici con il numero d’ordine e una foto o un breve video. Ti mandiamo un prodotto nuovo o ti rimborsiamo, e <strong>il reso è a carico nostro</strong>. Resta valida la garanzia legale di 24 mesi.</p>`;

const CONTATTI = `<h1>Contatti</h1>
<p>Domande sulla croce, su un ordine o su un reso? Scrivici: ti rispondiamo per email.</p>
<div class="riquadro"><p><strong>Email:</strong> ${M}</p><p>Se hai già ordinato, indica il <strong>numero d’ordine</strong> (inizia con LF-).</p></div>
<p><a class="cta" href="mailto:${C.email}">Scrivici un’email</a></p>`;

const RECESSO = `<h1>Recedere dal contratto qui</h1>
<p>Hai 14 giorni dalla consegna. Compila i campi, premi «Continua» e poi «Conferma recesso». Ti mandiamo subito un’email di ricevuta con data e ora.</p>
<form id="recesso" novalidate>
  <div id="passo1">
    <div class="campo"><label for="nome">Nome e cognome</label><input id="nome" name="nome" autocomplete="name" maxlength="80" required></div>
    <div class="campo"><label for="ordine">Numero d’ordine</label><input id="ordine" name="ordine" maxlength="20" required><span class="aiutino">È nell’email di conferma e inizia con LF-</span></div>
    <div class="campo"><label for="email">La tua email, per la ricevuta</label><input id="email" name="email" type="email" autocomplete="email" maxlength="120" required></div>
    <div class="campo"><label for="note">Vuoi aggiungere qualcosa? (facoltativo)</label><textarea id="note" name="note" rows="3" maxlength="500"></textarea></div>
    <input class="nascosto" name="sito" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="cta largo" type="submit">Continua</button>
  </div>
  <div id="passo2" hidden>
    <div class="riquadro"><p><strong>Controlla e conferma.</strong></p><p id="riepilogo" style="white-space:pre-line"></p></div>
    <button class="cta largo" type="button" id="conferma">Conferma recesso</button>
    <p style="margin-top:14px"><a href="#" id="indietro">Torna a modificare</a></p>
  </div>
  <div id="esito" role="status"></div>
</form>`;
const RECESSO_JS = `<script>
(function () {
  var f = document.getElementById('recesso'), uno = document.getElementById('passo1'), due = document.getElementById('passo2'), esito = document.getElementById('esito');
  function dati() { var d = {}; new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); }); return d; }
  function mostra(ok, testo) { esito.className = 'esito ' + (ok ? 'ok' : 'no'); esito.textContent = testo; }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); esito.className = ''; esito.textContent = '';
    if (!f.reportValidity()) return;
    var d = dati();
    document.getElementById('riepilogo').textContent = 'Io, ' + d.nome + ', comunico il recesso dal contratto relativo all’ordine ' + d.ordine + '.\\nRicevuta a: ' + d.email + (d.note ? '\\nNote: ' + d.note : '');
    uno.hidden = true; due.hidden = false; window.scrollTo(0, 0);
  });
  document.getElementById('indietro').onclick = function (e) { e.preventDefault(); due.hidden = true; uno.hidden = false; };
  document.getElementById('conferma').onclick = function () {
    var b = this; b.disabled = true; b.textContent = 'Invio in corso…';
    fetch('/api/recesso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dati()) })
      .then(function (r) { if (!r.ok) throw 0; due.hidden = true; mostra(true, 'Recesso inviato. Ti abbiamo mandato la ricevuta via email (controlla anche la posta indesiderata).'); })
      .catch(function () { b.disabled = false; b.textContent = 'Conferma recesso'; mostra(false, 'Non siamo riusciti a inviare. Riprova, oppure scrivi a ${C.email}: vale ugualmente.'); });
  };
})();
</script>`;

const BIGLIETTO = `<div class="non-stampare">
<h1>Il tuo biglietto di auguri</h1>
<p>Scrivi due parole, poi premi «Stampa». Quello che scrivi resta sul tuo dispositivo.</p>
<div class="campo"><label for="per">Per chi è?</label><input id="per" maxlength="40" placeholder="Cara nonna,"></div>
<div class="campo"><label for="msg">Il tuo messaggio</label><textarea id="msg" rows="4" maxlength="220" placeholder="Che questa luce ti faccia compagnia ogni sera."></textarea></div>
<div class="campo"><label for="da">La tua firma</label><input id="da" maxlength="40" placeholder="Con affetto, Marco"></div>
<button class="cta largo" type="button" onclick="window.print()">Stampa il biglietto</button>
</div>
<div class="biglietto">${CROCE_SVG}<div class="a" id="vPer">Cara nonna,</div><div class="m" id="vMsg">Che questa luce ti faccia compagnia ogni sera.</div><div class="a" id="vDa" style="font-size:18px">Con affetto</div><div class="v">«Voi siete la luce del mondo» · Matteo 5,14</div></div>`;
const BIGLIETTO_JS = `<script>
[['per', 'vPer'], ['msg', 'vMsg'], ['da', 'vDa']].forEach(function (c) {
  var i = document.getElementById(c[0]), v = document.getElementById(c[1]), base = v.textContent;
  i.addEventListener('input', function () { v.textContent = i.value || base; });
});
</script>`;

/* ---------- scrittura ---------- */
const scritti = [];
const scrivi = (f, h) => { fs.writeFileSync(path.join(RADICE, f), h); scritti.push(f); };
for (const id of C.ordine) scrivi(C.prodotti[id].pagina, paginaProdotto(id));
scrivi('index.html', homepage());
scrivi('terms.html', paginaTesto('terms.html', 'Termini di vendita', TERMINI));
scrivi('privacy.html', paginaTesto('privacy.html', 'Privacy e cookie', PRIVACY));
scrivi('shipping.html', paginaTesto('shipping.html', 'Spedizioni e resi', SPEDIZIONI));
scrivi('contact.html', paginaTesto('contact.html', 'Contatti', CONTATTI));
scrivi('recesso.html', paginaTesto('recesso.html', 'Recedere dal contratto', RECESSO, { extra: RECESSO_JS }));
scrivi('biglietto.html', paginaTesto('biglietto.html', 'Biglietto di auguri', BIGLIETTO, { extra: BIGLIETTO_JS }));
console.log('Pagine generate:\n  ' + scritti.join('\n  '));
