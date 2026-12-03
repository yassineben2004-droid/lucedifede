# Luce di Fede — lucedifede.it

Store italiano di oggetti di fede (pubblico 35+). Stesso motore di PijamaMania / Soleo:
sito statico + checkout Stripe sul nostro dominio + email di conferma dalla Gmail.

## Prodotti e offerte (in `catalogo.js`)
| Quantità | Prezzo |
|---|---|
| 1 Croce di Luce | 44,90 € |
| 2 | 79,90 € |
| 3 | 109,90 € |

Sconto su tutto il carrello (2 pezzi -11%, 3+ -18%) arrotondato per difetto a ,90. Spedizione gratuita.
Numeri d'ordine: LF-xxxxxxxx.

## File
| File | Cosa fa |
|---|---|
| `catalogo.js` | **Prezzi, prodotti, offerte, tempi di consegna, dati venditore, email** |
| `strumenti/genera-pagine.js` | Testi delle pagine. Dopo ogni modifica: `node strumenti/genera-pagine.js` |
| `*.html` (tranne checkout e thank-you) | Generate dallo script: non modificarle a mano |
| `api/create-payment-intent.js` | Calcola il prezzo sul server e crea il pagamento |
| `api/conferma-ordine.js` | Email di conferma al cliente + copia dell'ordine a te |
| `api/recesso.js` | Funzione "Recedere dal contratto qui" (art. 54-bis Codice del consumo) |

## Variabili d'ambiente su Vercel
- `STRIPE_SECRET_KEY` — la `sk_live_` dello stesso account Stripe degli altri store
- `GMAIL_USER` — Gmail da cui partono le email
- `GMAIL_APP_PASSWORD` — password per le app di Google
- `CODICE_TEST` (facoltativa) — con `checkout.html?codice=<valore>` l'ordine costa 0,50 €

## Prima di mandare traffico
- [ ] Dati venditore in `catalogo.js` (`venditore`) — obbligatori per legge
- [ ] Email `info@lucedifede.it` attiva (alias/inoltro sul registrar)
- [ ] Dominio lucedifede.it collegato a Vercel (al posto di Shopify)
- [ ] Stripe → Payment method domains: aggiungere lucedifede.it (Apple Pay / Google Pay)
- [ ] Token `GITHUB_TOKEN` della Centrale: aggiungere il repo lucedifede
- [ ] Verificare col fornitore: tempi di consegna, misure, alimentazione, contenuto della scatola
- [ ] Ordine di prova con `?codice=`, email di conferma, prova del recesso

Immagini e video sono ricavati dalle clip generate con AI per la pagina Instagram.
Niente recensioni finte, prezzi barrati gonfiati o "fatto a mano".

## Regola sulla consegna

Mai date stimate, banner, countdown o avvisi su Natale. I tempi stanno solo nella FAQ "Quanto ci vorrà per il mio pacco?" (oltre alle pagine legali).
