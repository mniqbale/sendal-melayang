-- Papan Skor. Sama seperti kotak ide: tertutup dari browser, satu-satunya jalan masuk adalah Edge Function "papan-skor".
create table public.skor (
  id bigint generated always as identity primary key,
  pemain text not null,
  map text not null check (map in ('perempatan', 'rel', 'pasar')),
  minggu date not null,
  skor integer not null check (skor between 1 and 20000000),
  level smallint not null check (level between 1 and 200),
  nama text not null check (char_length(nama) between 2 and 20),
  negara text check (negara ~ '^[A-Z]{2}$'),
  versi text not null default '' check (char_length(versi) <= 20),
  tampil boolean not null default true,
  dibuat timestamptz not null default now(),
  unique (pemain, map, minggu)
);
comment on column public.skor.pemain is 'Kode acak perangkat yang sudah disamarkan. Bukan akun, email, atau alamat IP.';
comment on column public.skor.tampil is 'Ganti ke false untuk menyembunyikan. Skor berikutnya dari pemain yang sama ikut tersembunyi.';
create index skor_papan on public.skor (map, minggu, skor desc) where tampil;
create index skor_semua on public.skor (map, skor desc) where tampil;

-- Tiket main yang sudah dipakai, supaya satu permainan cuma bisa dikirim sekali.
create table public.skor_tiket (kode text primary key, pengirim text not null, kapan timestamptz not null default now());
create index skor_tiket_pengirim on public.skor_tiket (pengirim, kapan);
create index skor_tiket_kapan on public.skor_tiket (kapan);

alter table public.skor enable row level security;
alter table public.skor_tiket enable row level security;
revoke all on public.skor, public.skor_tiket from public, anon, authenticated;
grant select, insert, update, delete on public.skor, public.skor_tiket to service_role;

-- Senin minggu ini, waktu Jakarta.
create function public.minggu_ini() returns date language sql stable set search_path = '' as
$$ select date_trunc('week', now() at time zone 'Asia/Jakarta')::date $$;

create function public.ambil_papan(p_map text, p_semua boolean)
returns table (nama text, negara text, skor integer, level smallint) language sql stable security invoker set search_path = '' as $$
  select t.nama, t.negara, t.skor, t.level from (
    select distinct on (s.pemain) s.pemain, s.nama, s.negara, s.skor, s.level, s.dibuat
    from public.skor s
    where s.map = p_map and s.tampil and (p_semua or s.minggu = public.minggu_ini())
    order by s.pemain, s.skor desc, s.dibuat
  ) t order by t.skor desc, t.dibuat limit 50
$$;

create function public.terima_skor(p_pengirim text, p_tiket text, p_pemain text, p_map text, p_skor integer, p_level integer, p_nama text, p_negara text, p_versi text)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare v_minggu date := public.minggu_ini(); v_terbaik integer; v_tampil boolean;
begin
  perform pg_catalog.pg_advisory_xact_lock(7204);
  delete from public.skor_tiket where kapan < now() - interval '1 day';
  if exists (select 1 from public.skor_tiket where kode = p_tiket) then return '{"hasil":"sudah"}'; end if;
  if (select count(*) from public.skor_tiket) >= 5000 then return '{"hasil":"penuh"}'; end if;
  if (select count(*) from public.skor_tiket where pengirim = p_pengirim) >= 60 then return '{"hasil":"pelan"}'; end if;
  insert into public.skor_tiket (kode, pengirim) values (p_tiket, p_pengirim);

  v_tampil := not exists (select 1 from public.skor where pemain = p_pemain and not tampil);
  insert into public.skor as s (pemain, map, minggu, skor, level, nama, negara, versi, tampil)
  values (p_pemain, p_map, v_minggu, p_skor, p_level, p_nama, p_negara, p_versi, v_tampil)
  on conflict (pemain, map, minggu) do update set
    nama = excluded.nama, negara = excluded.negara,
    dibuat = case when excluded.skor > s.skor then now() else s.dibuat end,
    level = case when excluded.skor > s.skor then excluded.level else s.level end,
    versi = case when excluded.skor > s.skor then excluded.versi else s.versi end,
    skor = greatest(s.skor, excluded.skor)
  returning s.skor into v_terbaik;
  return jsonb_build_object('hasil', 'ok', 'terbaik', v_terbaik, 'peringkat',
    1 + (select count(*) from public.skor s where s.map = p_map and s.minggu = v_minggu and s.tampil and s.pemain <> p_pemain and s.skor > v_terbaik));
end $$;

create function public.hapus_skor(p_pemain text) returns integer language sql security invoker set search_path = '' as $$
  with d as (delete from public.skor where pemain = p_pemain and tampil returning 1) select count(*)::integer from d
$$;

revoke all on function public.minggu_ini(), public.ambil_papan(text, boolean), public.hapus_skor(text),
  public.terima_skor(text, text, text, text, integer, integer, text, text, text) from public, anon, authenticated;
grant execute on function public.minggu_ini(), public.ambil_papan(text, boolean), public.hapus_skor(text),
  public.terima_skor(text, text, text, text, integer, integer, text, text, text) to service_role;
