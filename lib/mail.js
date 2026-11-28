import nodemailer from 'nodemailer';
import { db } from './server';
import { rupiah } from './config';

function escapeHtml(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function getAdminEmails() {
  const envRaw = (process.env.ADMIN_NOTIFY_EMAIL || '').trim();
  if (envRaw) {
    return envRaw
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
  }
  const { data } = await db.from('profiles').select('email').eq('role', 'admin');
  return [...new Set((data || []).map((r) => (r.email || '').trim()).filter(Boolean))];
}

export async function sendAdminOrderEmail({ order, buyer, pkg, proofSignedUrl, appUrl }) {
  try {
    const to = await getAdminEmails();
    if (!to.length) {
      console.warn('[mail] Email admin tidak ditemukan; notifikasi pesanan dilewati.');
      return { ok: false, reason: 'no_admin_email' };
    }

    const adminPageUrl = appUrl ? `${appUrl}/admin/pesanan` : '/admin/pesanan';
    const subject = `[OneShoot ASN] Pembelian baru: ${pkg.title} (${rupiah(order.amount)})`;

    const text = [
      'Ada pembelian paket baru yang menunggu verifikasi admin:',
      '',
      `Nama   : ${buyer.full_name}`,
      `Email  : ${buyer.email || '-'}`,
      `Paket  : ${pkg.title}`,
      `Nominal: ${rupiah(order.amount)}`,
      order.note ? `Catatan: ${order.note}` : null,
      proofSignedUrl ? `Bukti  : ${proofSignedUrl}` : null,
      '',
      `Buka panel admin untuk menyetujui: ${adminPageUrl}`,
    ]
      .filter(Boolean)
      .join('\n');

    const html = `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#1c1c1c;line-height:1.5">
        <h2 style="margin:0 0 12px;color:#ff5a2f">Pembelian Paket Baru — OneShoot ASN</h2>
        <p style="margin:0 0 16px">Peserta telah mengunggah bukti pembayaran QRIS dan menunggu persetujuan admin.</p>
        <table style="width:100%;border-collapse:collapse;border:1px solid #1c1c1c;background:#f8f7f4">
          <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:600;width:120px">Nama</td><td style="padding:8px 12px;border-bottom:1px solid #ddd">${escapeHtml(buyer.full_name)}</td></tr>
          <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:600">Email</td><td style="padding:8px 12px;border-bottom:1px solid #ddd">${escapeHtml(buyer.email || '-')}</td></tr>
          <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:600">Paket</td><td style="padding:8px 12px;border-bottom:1px solid #ddd">${escapeHtml(pkg.title)}</td></tr>
          <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:600">Nominal</td><td style="padding:8px 12px;border-bottom:1px solid #ddd"><strong>${escapeHtml(rupiah(order.amount))}</strong></td></tr>
          ${order.note ? `<tr><td style="padding:8px 12px;font-weight:600">Catatan</td><td style="padding:8px 12px">${escapeHtml(order.note)}</td></tr>` : ''}
        </table>
        <div style="margin-top:20px">
          <a href="${escapeHtml(adminPageUrl)}" style="display:inline-block;background:#ff5a2f;color:#fff;text-decoration:none;padding:10px 18px;border-radius:10px;font-weight:600">Buka Panel Pesanan Admin</a>
          ${proofSignedUrl ? `<a href="${escapeHtml(proofSignedUrl)}" style="display:inline-block;margin-left:8px;border:1px solid #1c1c1c;color:#1c1c1c;text-decoration:none;padding:10px 18px;border-radius:10px;font-weight:600">Lihat Bukti Bayar</a>` : ''}
        </div>
      </div>
    `;

    if (process.env.RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.MAIL_FROM || 'OneShoot ASN <onboarding@resend.dev>',
          to,
          subject,
          html,
          text,
        }),
      });
      if (!res.ok) {
        const msg = await res.text();
        console.error('[mail] Resend gagal:', msg);
        return { ok: false, reason: 'resend_error' };
      }
      return { ok: true, provider: 'resend' };
    }

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const port = Number(process.env.SMTP_PORT || 465);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: process.env.MAIL_FROM || `OneShoot ASN <${process.env.SMTP_USER}>`,
        to: to.join(', '),
        subject,
        text,
        html,
      });
      return { ok: true, provider: 'smtp' };
    }

    console.warn('[mail] SMTP_USER/SMTP_PASS atau RESEND_API_KEY belum diatur; email tidak dikirim.');
    return { ok: false, reason: 'mail_not_configured' };
  } catch (e) {
    console.error('[mail] Gagal mengirim email notifikasi admin:', e);
    return { ok: false, reason: 'exception' };
  }
}
