/* ============================================================
   CARRELLO LUCE DI FEDE
   Salvato nel browser del cliente (localStorage). I prezzi mostrati
   qui sono solo indicativi: quelli veri li calcola il server.
   Serve catalogo.js caricato prima.
   ============================================================ */
(function () {
const C = window.CATALOGO;
const CHIAVE = 'lucedifede_cart_v1';
const fmt = C.fmt;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

let memoria = [];   // se localStorage non è disponibile (navigazione privata su alcuni browser)

function leggi() {
  try {
    const a = JSON.parse(localStorage.getItem(CHIAVE) || '[]');
    return Array.isArray(a) ? a.filter(x => C.valuta(x)) : [];
  } catch (e) { return memoria.slice(); }
}
function salva(a) {
  memoria = a.slice();
  try { localStorage.setItem(CHIAVE, JSON.stringify(a)); } catch (e) {}
  aggiornaBadge();
  try { window.dispatchEvent(new Event('as-cart')); } catch (e) {}
}

/* ---------- stile del pannello ---------- */
const css = `
.cart-btn{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:transparent;border:0;color:#fff;cursor:pointer;width:52px;height:52px;display:flex;align-items:center;justify-content:center}
@media(min-width:1140px){.cart-btn{right:calc((100vw - 1100px)/2 + 12px)}}
.cart-btn .n{position:absolute;top:3px;right:2px;min-width:22px;height:22px;border-radius:11px;background:#e2b558;color:#0e1830;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 5px}
.cart-btn .n[hidden]{display:none}
.cart-velo{position:fixed;inset:0;background:rgba(14,24,48,.55);z-index:90;opacity:0;pointer-events:none;transition:.2s}
.cart-velo.on{opacity:1;pointer-events:auto}
.cart-pan{position:fixed;top:0;right:0;bottom:0;width:min(440px,100%);background:#fbf7ee;z-index:91;transform:translateX(105%);visibility:hidden;transition:.25s;display:flex;flex-direction:column;color:#1d2433;font-size:17px;line-height:1.45}
.cart-pan.on{transform:none;visibility:visible;box-shadow:-10px 0 40px rgba(14,24,48,.25)}
.cart-testa{display:flex;justify-content:space-between;align-items:center;padding:10px 12px 10px 18px;background:#14213d;color:#fff}
.cart-testa b{font-size:20px}
.cart-testa button{background:none;border:2px solid rgba(255,255,255,.5);border-radius:9px;color:#fff;font-size:16px;font-weight:700;cursor:pointer;padding:9px 14px}
.cart-corpo{flex:1;overflow:auto;padding:14px 16px}
.cart-bundle{background:#fff4d9;border:2px solid #ecd398;color:#5a3f0b;border-radius:12px;padding:12px 14px;margin-bottom:12px}
.cart-bundle.ok{background:#e5f2ea;border-color:#bcdccb;color:#14492f}
.cart-bundle button{display:block;width:100%;margin-top:10px;background:#14213d;color:#fff;border:0;border-radius:9px;padding:13px;font-size:16px;font-weight:700;cursor:pointer}
.cart-riga{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid #e3d8c1;border-radius:13px;padding:10px;margin-bottom:9px}
.cart-riga .mini{width:64px;height:64px;flex:0 0 64px;border-radius:10px;overflow:hidden;background:#f3ebd9;display:flex;align-items:center;justify-content:center;font-size:24px}
.cart-riga .mini img{width:100%;height:100%;object-fit:cover}
.cart-riga .cosa{flex:1;min-width:0}
.cart-riga .nm{font-weight:700;color:#14213d}
.cart-riga .pr{font-weight:700;white-space:nowrap}
.cart-riga .via{display:block;background:none;border:0;color:#4a5263;font-size:15px;text-decoration:underline;cursor:pointer;padding:6px 0 2px}
.cart-vuoto{text-align:center;color:#4a5263;padding:30px 10px}
.cart-vuoto a{display:inline-block;margin-top:14px;background:#e2b558;color:#0e1830;font-weight:700;text-decoration:none;border-radius:10px;padding:14px 22px}
.cart-piede{border-top:2px solid #e3d8c1;background:#fff;padding:14px 18px calc(14px + env(safe-area-inset-bottom))}
.cart-t{display:flex;justify-content:space-between;color:#4a5263;margin-bottom:5px}
.cart-t.sc span:last-child{color:#1d6b45;font-weight:700}
.cart-t.fin{font-size:22px;font-weight:700;color:#14213d;margin:8px 0 12px}
.cart-vai{display:block;width:100%;background:#e2b558;color:#0e1830;border:0;border-radius:12px;padding:18px;font-size:19px;font-weight:700;text-align:center;text-decoration:none}
.cart-vai[aria-disabled=true]{opacity:.5;pointer-events:none}
.cart-nota{font-size:14px;color:#4a5263;text-align:center;margin-top:9px}
`;

function monta() {
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const velo = document.createElement('div'); velo.className = 'cart-velo'; velo.id = 'cartVelo';
  const pan = document.createElement('aside'); pan.className = 'cart-pan'; pan.id = 'cartPan';
  pan.setAttribute('aria-label', 'Carrello');
  pan.innerHTML = `
    <div class="cart-testa"><b>Il tuo carrello</b><button type="button" id="cartChiudi">Chiudi ✕</button></div>
    <div class="cart-corpo" id="cartCorpo"></div>
    <div class="cart-piede" id="cartPiede"></div>`;
  document.body.appendChild(velo); document.body.appendChild(pan);
  velo.onclick = chiudi;
  pan.querySelector('#cartChiudi').onclick = chiudi;
  pan.addEventListener('click', e => {
    const piu = e.target.closest('[data-piu]'); if (piu) { aggiungi([{ p: piu.dataset.piu }]); disegna(); return; }
    const b = e.target.closest('[data-via]'); if (!b) return;
    const a = leggi(); a.splice(+b.dataset.via, 1); salva(a); disegna();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(); });

  // bottone carrello nell'header
  const h = document.querySelector('header');
  if (h && !document.body.hasAttribute('data-no-cart')) {
    h.style.position = h.style.position || 'sticky';
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cart-btn'; b.setAttribute('aria-label', 'Apri il carrello');
    b.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><span class="n" id="cartN" hidden>0</span>';
    b.onclick = apri;
    h.appendChild(b);
  }
  aggiornaBadge();
}

function aggiornaBadge() {
  const n = document.getElementById('cartN'); if (!n) return;
  const q = leggi().length;
  n.textContent = q; n.hidden = q === 0;
}

function messaggioBundle(a, tot) {
  if (a.length >= C.maxPezzi) return '';
  const ultimo = a[a.length - 1];
  const dopo = C.totale(a.concat([ultimo]));
  const costo = dopo.importo - tot.importo;
  const base = C.prodotti[ultimo.p];
  if (costo >= base.prezzo || base.opzioni.length)
    return tot.sconto ? `<div class="cart-bundle ok">✓ Offerta applicata: risparmi <b>${fmt(tot.sconto)}</b>.</div>` : '';
  return `<div class="cart-bundle">${tot.sconto ? '✓ Stai già risparmiando ' + fmt(tot.sconto) + '. ' : ''}Un’altra ${esc(base.breve)} ti costa solo <b>${fmt(costo)}</b> invece di ${fmt(base.prezzo)}.
    <button type="button" data-piu="${ultimo.p}">Aggiungine un’altra</button></div>`;
}

function miniFoto(prod) {
  return `<img src="${prod.foto[0]}" alt="" onerror="this.replaceWith('${prod.emoji}')">`;
}

function disegna() {
  const a = leggi();
  const corpo = document.getElementById('cartCorpo');
  const piede = document.getElementById('cartPiede');
  const tot = C.totale(a);
  if (!a.length) {
    corpo.innerHTML = `<div class="cart-vuoto">Il carrello è vuoto.<br><a href="croce-di-luce.html">Guarda la Croce di Luce</a></div>`;
    piede.innerHTML = `<a class="cart-vai" aria-disabled="true">Vai al pagamento</a>`;
    return;
  }
  corpo.innerHTML = tot.righe.map((r, i) => {
    const prod = C.prodotti[r.p];
    return `<div class="cart-riga">
      <div class="mini">${miniFoto(prod)}</div>
      <div class="cosa"><div class="nm">${esc(prod.breve)}</div><button type="button" class="via" data-via="${i}">Togli</button></div>
      <div class="pr">${fmt(r.prezzo)}</div>
    </div>`;
  }).join('') + messaggioBundle(a, tot);
  piede.innerHTML = `
    <div class="cart-t"><span>Subtotale</span><span>${fmt(tot.pieno)}</span></div>
    ${tot.sconto ? `<div class="cart-t sc"><span>Risparmio offerta</span><span>− ${fmt(tot.sconto)}</span></div>` : ''}
    <div class="cart-t"><span>Spedizione</span><span style="color:#1d6b45;font-weight:700">Gratuita</span></div>
    <div class="cart-t fin"><span>Totale</span><span>${fmt(tot.importo)}</span></div>
    <a class="cart-vai" href="checkout.html">Vai al pagamento →</a>
    <div class="cart-nota">🔒 Pagamento sicuro gestito da Stripe</div>`;
}

function apri() { disegna(); document.getElementById('cartVelo').classList.add('on'); document.getElementById('cartPan').classList.add('on'); }
function chiudi() { document.getElementById('cartVelo').classList.remove('on'); document.getElementById('cartPan').classList.remove('on'); }

function aggiungi(articoli) {
  const a = leggi();
  let messi = 0;
  for (const x of articoli) { if (a.length >= C.maxPezzi) break; if (C.valuta(x)) { a.push(x); messi++; } }
  salva(a);
  return messi;
}

window.Carrello = { leggi, salva, aggiungi, apri, chiudi, svuota: () => salva([]), fmt };

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monta); else monta();
})();
