/* ===========================================================
   Zoi — outgoing mail (password reset + email verification)
   Configure with SMTP_URL, e.g.
     SMTP_URL=smtps://user%40gmail.com:APP_PASSWORD@smtp.gmail.com:465
     MAIL_FROM="Zoi <you@gmail.com>"
   Any SMTP provider works (Gmail app password, Resend, Postmark,
   Mailgun, SES…). Unset → mail is disabled and routes fall back to
   showing the link on screen outside production.
   SMTP_URL=json is a test transport: messages are built, not sent.
   =========================================================== */
const nodemailer = require('nodemailer');
const log = require('./logger');

let transport = null;
function getTransport(){
  if (transport) return transport;
  const url = process.env.SMTP_URL;
  if (!url) return null;
  transport = url === 'json' ? nodemailer.createTransport({ jsonTransport: true }) : nodemailer.createTransport(url);
  return transport;
}

const enabled = () => !!process.env.SMTP_URL;

const COPY = {
  reset: {
    subject: 'Reset your Zoi password',
    lead: 'Someone (hopefully you) asked to reset the password for your Zoi account.',
    cta: 'Choose a new password',
    foot: 'This link works once and expires in 1 hour. If you didn’t ask for it, you can ignore this email.'
  },
  verify: {
    subject: 'Confirm your email for Zoi',
    lead: 'Welcome to Zoi. Confirm this address so you can recover your account if you ever forget your password.',
    cta: 'Confirm my email',
    foot: 'This link expires in 24 hours.'
  }
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));

// returns true when the message was handed to the transport
async function send(kind, user, url){
  const t = getTransport();
  if (!t) return false;
  const c = COPY[kind];
  const html = `<div style="background:#05081a;padding:40px 0;font-family:Georgia,serif">
    <div style="max-width:480px;margin:0 auto;background:#0b1230;border:1px solid #24345f;border-radius:10px;padding:34px;color:#e8f0ff">
      <div style="font-size:22px;letter-spacing:.3em;color:#f2f7ff;margin-bottom:22px">✦ ZOI</div>
      <p style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#c4d2ee">Hi ${esc(user.name || 'there')},</p>
      <p style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#c4d2ee">${c.lead}</p>
      <p style="margin:28px 0"><a href="${esc(url)}" style="background:#cfe6ff;color:#04121f;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold;font-size:13px;letter-spacing:.12em;text-transform:uppercase;padding:13px 22px;border-radius:6px;display:inline-block">${c.cta}</a></p>
      <p style="font-family:Arial,sans-serif;font-size:12px;line-height:1.6;color:#7f8fb3">${c.foot}</p>
      <p style="font-family:Arial,sans-serif;font-size:11px;color:#55648a;word-break:break-all">${esc(url)}</p>
    </div></div>`;
  const text = `Hi ${user.name || 'there'},\n\n${c.lead}\n\n${c.cta}: ${url}\n\n${c.foot}\n`;
  const info = await t.sendMail({
    from: process.env.MAIL_FROM || 'Zoi <no-reply@zoi.local>',
    to: user.email, subject: c.subject, text, html
  });
  log.info('mail.sent', { kind, to: user.email, id: info.messageId });
  return true;
}

module.exports = { send, enabled };
