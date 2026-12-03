// Funzione di recesso online (art. 54-bis Codice del consumo).
// Manda la dichiarazione al negozio e la ricevuta al cliente, con data e ora.
// Variabili su Vercel: GMAIL_USER, GMAIL_APP_PASSWORD.

const nodemailer = require('nodemailer');
const EMAIL_STORE = require('../catalogo.js').email;

// niente link nei testi liberi: la ricevuta non deve poter diventare un veicolo di spam
const pulito = (v, max) => String(v || '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ')
  .replace(/(https?:\/\/|www\.)\S+/gi, '[link rimosso]').trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ errore: 'Metodo non consentito' });
  }
  let b;
  try { b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); }
  catch (e) { return res.status(400).json({ errore: 'Richiesta non valida' }); }
  if (b.sito) return res.status(200).json({ ok: true });           // campo trappola per i robot

  const nome = pulito(b.nome, 80).replace(/\n/g, ' ');
  const ordine = pulito(b.ordine, 20).replace(/\n/g, ' ');
  const email = String(b.email || '').trim().slice(0, 120);
  const note = pulito(b.note, 500);
  if (!nome || !ordine || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email))
    return res.status(400).json({ errore: 'Dati mancanti' });

  const quando = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', dateStyle: 'long', timeStyle: 'medium' }).format(new Date());
  const dichiarazione =
`Io, ${nome}, comunico il recesso dal contratto relativo all'ordine ${ordine}.
Email per la ricevuta: ${email}${note ? '\nNote: ' + note : ''}

Trasmessa il ${quando} (ora italiana).`;

  const posta = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD }
  });
  try {
    await posta.sendMail({
      from: `"Luce di Fede" <${process.env.GMAIL_USER}>`,
      to: process.env.GMAIL_USER, replyTo: email,
      subject: `↩️ RECESSO ordine ${ordine}`,
      text: dichiarazione
    });
    await posta.sendMail({
      from: `"Luce di Fede" <${process.env.GMAIL_USER}>`,
      to: email, replyTo: EMAIL_STORE,
      subject: `Ricevuta del recesso — ordine ${ordine}`,
      text:
`Abbiamo ricevuto la tua dichiarazione di recesso.

${dichiarazione}

Ti scriveremo l'indirizzo per il reso. Rispedisci il prodotto entro 14 giorni da oggi.
Conserva questa email.

Luce di Fede · ${EMAIL_STORE}`
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Errore recesso:', err);
    return res.status(500).json({ errore: 'Invio non riuscito' });
  }
};
