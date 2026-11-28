'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

// Cache memori klien lintas halaman: saat pindah menu data langsung tampil dari simpanan,
// lalu disegarkan di belakang layar hanya jika umur cache melewati ttl.
const mem = new Map();
const inflight = new Map();
const listeners = new Map();

const notify = (key) => listeners.get(key)?.forEach((fn) => fn(mem.get(key)?.data));

export function getCache(key) {
  return mem.get(key)?.data;
}

export function setCache(key, data) {
  mem.set(key, { data, at: Date.now() });
  notify(key);
}

export function invalidateCache(prefix = '') {
  for (const k of [...mem.keys()]) {
    if (!prefix || k === prefix || k.startsWith(prefix)) mem.delete(k);
  }
}

export function clearCache() {
  mem.clear();
  inflight.clear();
}

export async function loadCached(key, fetcher, { ttl = 60000, force = false } = {}) {
  const hit = mem.get(key);
  if (!force && hit && Date.now() - hit.at < ttl) return hit.data;
  if (inflight.has(key)) {
    if (!force) return inflight.get(key);
    await inflight.get(key).catch(() => {});
  }
  const p = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      setCache(key, data);
      return data;
    })
    .finally(() => {
      if (inflight.get(key) === p) inflight.delete(key);
    });
  inflight.set(key, p);
  return p;
}

export function useCached(key, fetcher, { ttl = 60000, enabled = true, onError } = {}) {
  const [data, setLocal] = useState(() => (enabled && key ? getCache(key) : undefined));
  const [loading, setLoading] = useState(() => (enabled && key ? getCache(key) === undefined : false));
  const [error, setError] = useState('');
  const fetcherRef = useRef(fetcher);
  const onErrorRef = useRef(onError);
  fetcherRef.current = fetcher;
  onErrorRef.current = onError;

  useEffect(() => {
    if (!enabled || !key) return undefined;
    const current = getCache(key);
    setLocal(current);
    const sub = (next) => setLocal(next);
    let set = listeners.get(key);
    if (!set) {
      set = new Set();
      listeners.set(key, set);
    }
    set.add(sub);

    const hit = mem.get(key);
    const fresh = hit && Date.now() - hit.at < ttl;
    if (!fresh) {
      setError('');
      if (hit === undefined) setLoading(true);
      loadCached(key, () => fetcherRef.current(), { ttl })
        .catch((e) => {
          if (mem.get(key) === undefined) setError(e.message || 'Gagal memuat data');
          onErrorRef.current?.(e);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
    return () => {
      set.delete(sub);
      if (set.size === 0) listeners.delete(key);
    };
  }, [key, enabled, ttl]);

  const reload = useCallback(async ({ silent = false } = {}) => {
    if (!key) return undefined;
    setError('');
    if (!silent && mem.get(key) === undefined) setLoading(true);
    try {
      return await loadCached(key, () => fetcherRef.current(), { ttl, force: true });
    } catch (e) {
      if (mem.get(key) === undefined) setError(e.message || 'Gagal memuat data');
      onErrorRef.current?.(e);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [key, ttl]);

  const mutate = useCallback((updater) => {
    if (!key) return;
    const cur = mem.get(key)?.data;
    const next = typeof updater === 'function' ? updater(cur) : updater;
    setCache(key, next);
  }, [key]);

  return { data, loading, error, reload, mutate };
}
