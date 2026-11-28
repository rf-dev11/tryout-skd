import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

// Klien dengan service role: hanya dipakai di server (route handler).
// Next.js 14 menyimpan hasil fetch di "Data Cache" (di Vercel bertahan lintas deploy). supabase-js memakai fetch,
// jadi tanpa ini query bisa menyajikan data lama berjam-jam. Paksa tanpa cache untuk SEMUA query dari server.
const noStore = (input, init = {}) => fetch(input, { ...init, cache: 'no-store' });

export const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
  global: { fetch: noStore },
});

// Semua respons API berisi data aplikasi terbaru; jangan disimpan oleh browser/CDN.
export const json = (data, status = 200) => NextResponse.json(data, {
  status,
  headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate' },
});
export const err = (msg, status = 400) => json({ error: msg }, status);

export async function getUser(req) {
  const token = (req.headers.get('authorization') || '').replace('Bearer ', '');
  if (!token) return null;
  const { data } = await db.auth.getUser(token);
  if (!data?.user) return null;

  const authUser = data.user;
  const providers = authUser.app_metadata?.providers || (authUser.app_metadata?.provider ? [authUser.app_metadata.provider] : []);
  const hasPassword = providers.length === 0 || providers.includes('email');
  const isGoogle = providers.includes('google') || (authUser.identities || []).some((i) => i.provider === 'google');

  let { data: profile } = await db.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
  if (!profile && isGoogle) {
    const meta = authUser.user_metadata || {};
    const fullName = (meta.full_name || meta.name || authUser.email?.split('@')[0] || 'Peserta').trim();
    const { data: created, error } = await db
      .from('profiles')
      .upsert(
        { id: authUser.id, full_name: fullName, email: authUser.email || null, role: 'student' },
        { onConflict: 'id' }
      )
      .select('*')
      .single();
    if (error) throw error;
    profile = created;
  }
  if (!profile) return null;
  return { ...profile, has_password: hasPassword };
}

export function handler(fn, { admin = false } = {}) {
  return async (req, ctx) => {
    try {
      const user = await getUser(req);
      if (!user) return err('Belum login', 401);
      if (admin && user.role !== 'admin') return err('Khusus admin', 403);
      return await fn(req, user, { ...ctx, params: await ctx?.params });
    } catch (e) {
      return err(e.message || 'Terjadi kesalahan', 500);
    }
  };
}

// Paket topik hanya boleh berisi satu subtes. Mengembalikan subtes itu, atau null jika paketnya bebas.
export async function onlySubtes(tryoutId) {
  const { data } = await db.from('tryouts').select('classes(package_type,topic_subtes)').eq('id', tryoutId).single();
  const c = data?.classes;
  return c?.package_type === 'topik' ? c.topic_subtes : null;
}
