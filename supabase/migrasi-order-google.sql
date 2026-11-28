-- Jalankan sekali di Supabase: SQL Editor > New query > Run
-- Aman dijalankan ulang. Menambahkan tabel pesanan (orders) dan bucket bukti pembayaran.

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  amount integer not null default 0,
  proof_url text,
  note text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists orders_user_idx on orders(user_id, created_at desc);
create index if not exists orders_status_idx on orders(status, created_at desc);

alter table orders enable row level security;

-- Bucket privat untuk menyimpan bukti pembayaran QRIS (diakses lewat signed URL server)
insert into storage.buckets (id, name, public) values ('bukti', 'bukti', false) on conflict do nothing;
