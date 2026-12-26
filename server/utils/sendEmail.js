import nodemailer from 'nodemailer';

const NOTIFY_RECIPIENT = 'Homeseleven07@gmail.com';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createTransporter() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_APP_PASSWORD;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

export async function sendEnquiryAlert(enquiry) {
  const transporter = createTransporter();
  if (!transporter) {
    console.warn(
      '[mail] EMAIL_USER or EMAIL_APP_PASSWORD not set — skipping enquiry email alert.'
    );
    return false;
  }

  const cleanedPhone = String(enquiry.phone || '').replace(/[^\d]/g, '');
  const waReplyUrl = cleanedPhone
    ? `https://wa.me/${cleanedPhone.length === 10 ? `91${cleanedPhone}` : cleanedPhone}`
    : '';

  const rows = [
    ['Name', enquiry.name],
    ['Phone', enquiry.phone],
    ['Email', enquiry.email || '—'],
    ['Category', enquiry.propertyCategory],
    ['Preferred Location', enquiry.preferredLocation || '—'],
    ['Budget', enquiry.budget || '—'],
    ['Message', enquiry.message || '—'],
  ];

  const textBody = [
    'New property enquiry received on Homes Eleven:',
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    waReplyUrl ? `WhatsApp Reply: ${waReplyUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const htmlRows = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;border:1px solid #dfe6eb;font-weight:700;color:#173c5a;width:180px;">${escapeHtml(
          label
        )}</td><td style="padding:8px 12px;border:1px solid #dfe6eb;color:#152d42;">${escapeHtml(
          value
        )}</td></tr>`
    )
    .join('');

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
      <h2 style="color:#102a43;margin-bottom:12px;">New Property Enquiry — Homes Eleven</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${htmlRows}
      </table>
      ${
        waReplyUrl
          ? `<p style="margin-top:18px;"><a href="${waReplyUrl}" style="background:#1e9e63;color:#fff;padding:10px 16px;text-decoration:none;border-radius:4px;font-weight:bold;">Reply on WhatsApp</a></p>`
          : ''
      }
    </div>
  `;

  await transporter.sendMail({
    from: `"Homes Eleven Website" <${process.env.EMAIL_USER}>`,
    to: NOTIFY_RECIPIENT,
    replyTo: enquiry.email || undefined,
    subject: `New Enquiry: ${enquiry.propertyCategory} — ${enquiry.name}`,
    text: textBody,
    html: htmlBody,
  });

  return true;
}
