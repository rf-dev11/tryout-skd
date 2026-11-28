export const dynamic = 'force-dynamic';
import { db, json, err, handler } from '@/lib/server';
import { sendAdminOrderEmail } from '@/lib/mail';

const MAX_PROOF_BYTES = 5 * 1024 * 1024; // 5 MB

async function uploadProof(path, buffer, contentType) {
  let { error } = await db.storage.from('bukti').upload(path, buffer, { contentType });
  if (error && /bucket.*not found/i.test(error.message || '')) {
    await db.storage.createBucket('bukti', { public: false });
    ({ error } = await db.storage.from('bukti').upload(path, buffer, { contentType }));
  }
  if (error) throw error;
}

export const GET = handler(async (req, user) => {
  const { data, error } = await db
    .from('orders')
    .select('id,class_id,amount,status,note,admin_note,created_at,reviewed_at,classes(title,package_type,topic_subtes)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(30);
  if (error) throw error;
  return json(
    (data || []).map((o) => ({
      ...o,
      class_title: o.classes?.title || 'Paket',
      classes: undefined,
    }))
  );
});

export const POST = handler(async (req, user) => {
  const form = await req.formData();
  const classId = String(form.get('class_id') || '').trim();
  const note = String(form.get('note') || '').trim().slice(0, 300);
  const file = form.get('file');

  if (!classId) return err('Pilih paket terlebih dahulu');
  if (!file || typeof file === 'string') return err('Unggah bukti pembayaran QRIS terlebih dahulu');
  if (!file.type.startsWith('image/')) return err('Bukti pembayaran harus berupa gambar (JPG, PNG, atau WebP)');
  if (file.size > MAX_PROOF_BYTES) return err('Ukuran gambar maksimal 5 MB');

  const [{ data: cls }, { data: enr }, { data: pending }] = await Promise.all([
    db.from('classes').select('id,title,price,is_active').eq('id', classId).maybeSingle(),
    db.from('enrollments').select('user_id').eq('user_id', user.id).eq('class_id', classId).maybeSingle(),
    db.from('orders').select('id').eq('user_id', user.id).eq('class_id', classId).eq('status', 'pending').maybeSingle(),
  ]);

  if (!cls || !cls.is_active) return err('Paket tidak ditemukan atau sedang tidak dibuka', 404);
  if (enr) return err('Kamu sudah memiliki akses ke paket ini', 409);
  if (pending) return err('Pesanan untuk paket ini masih menunggu konfirmasi admin', 409);

  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await uploadProof(path, buffer, file.type);

  const { data: order, error: insertErr } = await db
    .from('orders')
    .insert({
      user_id: user.id,
      class_id: cls.id,
      amount: cls.price,
      proof_url: path,
      note: note || null,
      status: 'pending',
    })
    .select('id,class_id,amount,status,note,created_at')
    .single();
  if (insertErr) {
    await db.storage.from('bukti').remove([path]).catch(() => {});
    throw insertErr;
  }

  const { data: signed } = await db.storage.from('bukti').createSignedUrl(path, 60 * 60 * 24 * 7);
  const appUrl =
    req.headers.get('origin') ||
    (req.headers.get('host') ? `${req.headers.get('x-forwarded-proto') || 'https'}://${req.headers.get('host')}` : '');

  const mailRes = await sendAdminOrderEmail({
    order,
    buyer: user,
    pkg: cls,
    proofSignedUrl: signed?.signedUrl || '',
    appUrl,
  });

  return json({ ok: true, order, email_notified: !!mailRes.ok });
});
