'use client';
import { supabase } from './supabase';

// Channel Realtime Presence bersama untuk menandai siswa yang sedang membuka aplikasi.
// Memakai satu koneksi terpusat dengan penghitung pemakai agar perpindahan layout <-> ujian tidak putus.
const CHANNEL = 'online-students';
const state = { ch: null, uid: null, refs: 0, subscribed: false, meta: { page: 'app' }, dropTimer: null };

function buildPayload(meta) {
  return {
    page: meta?.page || 'app',
    title: meta?.title || '',
    at: new Date().toISOString(),
  };
}

function sendTrack() {
  if (!state.ch || !state.subscribed) return;
  state.ch.track(buildPayload(state.meta)).catch(() => {});
}

export function leaveStudentPresence() {
  if (state.dropTimer) {
    window.clearTimeout(state.dropTimer);
    state.dropTimer = null;
  }
  state.refs = 0;
  state.uid = null;
  state.subscribed = false;
  if (state.ch) {
    const ch = state.ch;
    state.ch = null;
    ch.untrack().catch(() => {}).finally(() => supabase.removeChannel(ch));
  }
}

export function updateStudentPresence(meta = {}) {
  state.meta = { ...state.meta, ...meta };
  sendTrack();
}

export function acquireStudentPresence(uid, meta = {}) {
  if (!uid) return () => {};
  if (state.dropTimer) {
    window.clearTimeout(state.dropTimer);
    state.dropTimer = null;
  }
  if (state.uid && state.uid !== uid) leaveStudentPresence();
  state.uid = uid;
  state.refs += 1;
  state.meta = { ...state.meta, ...meta };

  if (!state.ch) {
    const ch = supabase.channel(CHANNEL, { config: { presence: { key: uid } } });
    state.ch = ch;
    ch.subscribe((status) => {
      if (state.ch !== ch) return;
      state.subscribed = status === 'SUBSCRIBED';
      if (state.subscribed) sendTrack();
    });
  } else {
    sendTrack();
  }

  return () => {
    state.refs = Math.max(0, state.refs - 1);
    if (state.refs === 0) {
      // Jeda singkat agar transisi antar halaman (/dashboard -> /tryout) tidak memicu kedip offline.
      state.dropTimer = window.setTimeout(() => {
        if (state.refs === 0) leaveStudentPresence();
      }, 1200);
    }
  };
}

// Dipakai di halaman admin untuk memantau siswa yang sedang aktif tanpa mendaftarkan admin sebagai peserta.
export function watchOnlineStudents(onChange) {
  const ch = supabase.channel(CHANNEL);
  const emit = () => {
    const raw = ch.presenceState();
    const map = {};
    for (const [uid, entries] of Object.entries(raw || {})) {
      if (Array.isArray(entries) && entries.length > 0) {
        map[uid] = entries[entries.length - 1];
      }
    }
    onChange(map);
  };
  ch.on('presence', { event: 'sync' }, emit).subscribe((status) => {
    if (status === 'SUBSCRIBED') emit();
  });
  return () => {
    supabase.removeChannel(ch);
  };
}
