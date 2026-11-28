import { db, json, err, handler } from '@/lib/server';
export const dynamic = 'force-dynamic';

async function listAllAuthUsers() {
  const users = [];
  let page = 1;
  while (true) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const batch = data?.users || [];
    users.push(...batch);
    if (batch.length < 1000) break;
    page += 1;
  }
  return users;
}

export const GET = handler(async () => {
  const [profRes, authUsers, attRes] = await Promise.all([
    db
      .from('profiles')
      .select('*, enrollments(class_id), instansi(name), orders(status)')
      .eq('role', 'student')
      .order('created_at', { ascending: false }),
    listAllAuthUsers().catch(() => []),
    db
      .from('attempts')
      .select('user_id,mode,subtes,started_at,tryouts(title,duration_minutes)')
      .is('finished_at', null)
      .order('started_at', { ascending: false }),
  ]);
  if (profRes.error) throw profRes.error;

  const authById = Object.fromEntries(authUsers.map((u) => [u.id, u]));
  const now = Date.now();
  const activeByUser = {};
  for (const a of attRes.data || []) {
    if (activeByUser[a.user_id]) continue;
    const startMs = new Date(a.started_at).getTime();
    if (a.mode === 'tryout' && a.tryouts?.duration_minutes) {
      if (now > startMs + a.tryouts.duration_minutes * 60000 + 60000) continue;
    }
    activeByUser[a.user_id] = {
      mode: a.mode,
      subtes: a.subtes,
      title: a.tryouts?.title || '',
      started_at: a.started_at,
    };
  }

  const enriched = (profRes.data || []).map((s) => ({
    ...s,
    last_sign_in_at: authById[s.id]?.last_sign_in_at || null,
    active_attempt: activeByUser[s.id] || null,
  }));
  return json(enriched);
}, { admin: true });

// Buat akun siswa (setelah pembayaran dikonfirmasi) + langsung beri akses paket.
export const POST = handler(async (req) => {
  const { full_name, email, password, class_ids = [] } = await req.json();
  if (!full_name || !email || !password) return err('Nama, email, dan password wajib diisi');
  if (password.length < 6) return err('Password minimal 6 karakter');

  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) return err(error.message);

  const { error: e2 } = await db.from('profiles').insert({ id: data.user.id, full_name, email, role: 'student' });
  if (e2) {
    await db.auth.admin.deleteUser(data.user.id);
    throw e2;
  }
  if (class_ids.length) {
    const { error: e3 } = await db
      .from('enrollments').upsert([...new Set(class_ids)].map((c) => ({ user_id: data.user.id, class_id: c })), { onConflict: 'user_id,class_id' });
    if (e3) throw e3;
  }
  return json({ ok: true });
}, { admin: true });

// Atur akses paket ({user_id, class_id, on}) atau ganti password ({user_id, password}).
export const PATCH = handler(async (req) => {
  const { user_id, class_id, on, password } = await req.json();
  if (password) {
    if (password.length < 6) return err('Password minimal 6 karakter');
    const { error } = await db.auth.admin.updateUserById(user_id, { password });
    if (error) return err(error.message);
    return json({ ok: true });
  }
  if (!user_id || !class_id) return err('Siswa atau paket tidak valid');
  if (on) {
    const { error } = await db.from('enrollments').upsert({ user_id, class_id }, { onConflict: 'user_id,class_id' });
    if (error) throw error;
  } else {
    const { error } = await db.from('enrollments').delete().eq('user_id', user_id).eq('class_id', class_id);
    if (error) throw error;
  }
  // Kembalikan daftar akses terbaru supaya tampilan admin selalu sama dengan isi database.
  const { data } = await db.from('enrollments').select('class_id').eq('user_id', user_id);
  return json({ ok: true, class_ids: (data || []).map((r) => r.class_id) });
}, { admin: true });

export const DELETE = handler(async (req) => {
  const id = new URL(req.url).searchParams.get('id');
  const { error } = await db.auth.admin.deleteUser(id);
  if (error) return err(error.message);
  return json({ ok: true });
}, { admin: true });
