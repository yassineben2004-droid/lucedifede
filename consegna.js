/* Riempie i riquadri <div data-consegna> con la stima di consegna calcolata oggi. */
(function () {
  const c = window.CATALOGO.consegna();
  const frasi = {
    ok: ['ok', '🎄 Ordinando oggi, la consegna è stimata entro la vigilia di Natale.'],
    forse: ['forse', '🎄 Natale: ordina il prima possibile. La consegna entro il 24 dicembre è possibile ma non garantita.'],
    no: ['no', '🎄 Gli ordini di oggi non arrivano entro Natale: la consegna sarà dopo le feste.']
  };
  const n = frasi[c.natale];
  document.querySelectorAll('[data-consegna]').forEach(el => {
    el.innerHTML = '<span class="ico">🚚</span><span><b>Spedizione gratuita.</b> Ordinando oggi, consegna stimata <b>' + c.testo + '</b>.' +
      (n ? '<span class="natale ' + n[0] + '">' + n[1] + '</span>' : '') + '</span>';
  });
})();
