// Vercel serverless function: POST /api/enquiry  (replaces handlers/enquiry.php)
// Takes the contact / landlord form post and emails it through Resend (https://resend.com).
// Env vars: RESEND_API_KEY (required), ENQUIRY_TO (default nurayanights@gmail.com),
//           ENQUIRY_FROM (a sender on a domain verified in Resend, e.g. "Nuraya Nights <no-reply@nurayanights.com>")
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const page = (res, code, msg) => res.status(code).setHeader('Content-Type', 'text/html; charset=utf-8')
  .send(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;max-width:32rem;margin:15vh auto;padding:0 1rem"><p>${msg}</p><p><a href="/contact/">Back to the contact page</a></p>`);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  if (b.company_website) return res.redirect(303, '/thank-you/'); // honeypot: pretend success to bots

  const email = String(b.email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return page(res, 400, 'Please go back and enter a valid email address.');

  const key = process.env.RESEND_API_KEY;
  if (!key) return page(res, 503, 'Sorry, the form is not switched on yet. Please email nurayanights@gmail.com directly.');

  const type = String(b.enquiry_type || 'Website Enquiry').replace(/[^A-Za-z0-9 \-]/g, '').slice(0, 60);
  const rows = Object.entries(b).filter(([k]) => k !== 'company_website').map(([k, v]) => {
    const label = k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    return [label, String(Array.isArray(v) ? v.join(', ') : v).replace(/<[^>]*>/g, '').trim().slice(0, 4000)];
  });

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.ENQUIRY_FROM || 'Nuraya Nights Website <onboarding@resend.dev>',
        to: [process.env.ENQUIRY_TO || 'nurayanights@gmail.com'],
        reply_to: email,
        subject: 'Nuraya Nights website enquiry: ' + type,
        text: rows.map(([l, v]) => l + ': ' + v).join('\n'),
        html: `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#1d2a1d"><div style="background:#26402d;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0"><div style="font-size:20px;font-weight:700;letter-spacing:.02em">Nuraya Nights</div><div style="font-size:13px;opacity:.85">New website enquiry: ${esc(type)}</div></div><div style="border:1px solid #dfe5dc;border-top:0;padding:20px 24px;border-radius:0 0 12px 12px;background:#fff">` + rows.map(([l, v]) => `<p style="margin:0 0 14px"><span style="display:block;font-size:12px;color:#5d6b5d;text-transform:uppercase;letter-spacing:.06em">${esc(l)}</span>${esc(v).replace(/\n/g, '<br>')}</p>`).join('') + `<p style="margin:20px 0 0;font-size:12px;color:#5d6b5d">Reply to this email to answer the sender directly. Sent from nurayanights.com</p></div></div>`,
      }),
    });
    if (r.ok) { // TEMP diagnostics: log what Resend does with the message
      try { const j = await r.clone().json(); await new Promise(z => setTimeout(z, 6000)); const g = await fetch('https://api.resend.com/emails/' + j.id, { headers: { Authorization: 'Bearer ' + key } }); const d = await g.json(); console.error('DIAG resend', j.id, 'from=', d.from, 'to=', JSON.stringify(d.to), 'last_event=', d.last_event); } catch (e) { console.error('DIAG failed', e && e.message); }
    }
    if (!r.ok) { console.error('Resend error', r.status, await r.text()); return page(res, 502, 'Sorry, your message could not be sent. Please email nurayanights@gmail.com directly.'); }
  } catch (e) {
    return page(res, 502, 'Sorry, your message could not be sent. Please email nurayanights@gmail.com directly.');
  }
  // Confirmation to the visitor. Best effort: the enquiry has already reached Nuraya Nights, so a failure here must not fail the form.
  try {
    const rr = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.ENQUIRY_FROM || 'Nuraya Nights Website <onboarding@resend.dev>',
        to: [email],
        reply_to: process.env.ENQUIRY_TO || 'nurayanights@gmail.com',
        subject: 'We have received your enquiry | Nuraya Nights',
        text: 'Thank you for contacting Nuraya Nights. We have received your enquiry and will be in touch.\n\nWhat you sent us:\n' + rows.map(([l, v]) => l + ': ' + v).join('\n') + '\n\nTo check live dates and book a stay: https://nurayanights.bookeddirectly.host\nNuraya Nights, London',
        html: `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#1d2a1d"><div style="background:#26402d;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0"><div style="font-size:20px;font-weight:700;letter-spacing:.02em">Nuraya Nights</div><div style="font-size:13px;opacity:.85">London stays</div></div><div style="border:1px solid #dfe5dc;border-top:0;padding:20px 24px;border-radius:0 0 12px 12px;background:#fff"><p style="margin:0 0 14px;font-size:16px"><b>Thank you, we have received your enquiry.</b></p><p style="margin:0 0 18px">We will be in touch. You can reply to this email if you want to add anything.</p><p style="margin:0 0 8px;font-size:12px;color:#5d6b5d;text-transform:uppercase;letter-spacing:.06em">What you sent us</p>` + rows.map(([l, v]) => `<p style="margin:0 0 10px"><span style="color:#5d6b5d">${esc(l)}:</span> ${esc(v).replace(/\n/g, '<br>')}</p>`).join('') + `<p style="margin:20px 0 0"><a href="https://nurayanights.bookeddirectly.host" style="display:inline-block;background:#26402d;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px">Check live dates and book</a></p><p style="margin:20px 0 0;font-size:12px;color:#5d6b5d">Nuraya Nights, London. nurayanights.com</p></div></div>`,
      }),
    });
    if (!rr.ok) console.error('Resend confirmation error', rr.status, await rr.text());
  } catch (e) { console.error('Resend confirmation exception', e && e.message); }
  return res.redirect(303, '/thank-you/');
};
