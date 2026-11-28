export const dynamic = 'force-dynamic';
import { db, json, err, handler } from '@/lib/server';

export const GET = handler(async () => {
  const { data, error } = await db
    .from('orders')
    .select('id,user_id,class_id,amount,proof_url,note,status,admin_note,created_at,reviewed_at,profiles(full_name,email),classes(title,package_type,topic_subtes)')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;

  const paths = [...new Set((data || []).map((o) => o.proof_url).filter(Boolean))];
  const urlMap = {};
  if (paths.length) {
    const { data: signed } = await db.storage.from('bukti').createSignedUrls(paths, 3600);
    (signed || []).forEach((item) => {
      if (item.path && item.signedUrl) urlMap[item.path] = item.signedUrl;
    });
  }

  return json(
    (data || []).map((o) => ({
      ...o,
      proof_signed_url: o.proof_url ? urlMap[o.proof_url] || null : null,
    }))
  );
}, { admin: true });

export const PATCH = handler(async (req) => {
  const { id, action, admin_note } = await req.json();
  if (!id || !['approve', 'reject'].includes(action)) return err('Permintaan tidak valid');

  const { data: order, error: findErr } = await db.from('orders').select('*').eq('id', id).maybeSingle();
  if (findErr) throw findErr;
  if (!order) return err('Pesanan tidak ditemukan', 404);
  if (order.status !== 'pending') return err('Pesanan ini sudah diproses sebelumnya', 409);

  if (action === 'approve') {
    const { error: enrErr } = await db
      .from('enrollments')
      .upsert({ user_id: order.user_id, class_id: order.class_id }, { onConflict: 'user_id,class_id' });
    if (enrErr) throw enrErr;
  }

  const { error: updErr } = await db
    .from('orders')
    .update({
      status: action === 'approve' ? 'approved' : 'rejected',
      admin_note: (admin_note || '').trim() || null,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id);
  if (updErr) throw updErr;

  return json({ ok: true });
}, { admin: true });
