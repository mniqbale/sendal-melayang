-- Papan 10 besar dengan posisi pemain sendiri, nama sampai 30 huruf, dan pemain bisa melaporkan nama yang tidak pantas.
alter table public.skor drop constraint skor_nama_check;
alter table public.skor add constraint skor_nama_check check (char_length(nama) between 2 and 30);
alter table public.skor add column laporan smallint not null default 0, add column nama_aman boolean not null default false;
comment on column public.skor.laporan is 'Jumlah pelapor berbeda. Mulai 3, namanya disembunyikan otomatis; skornya tetap tampil.';
comment on column public.skor.nama_aman is 'Ganti ke true kalau namanya sudah kamu cek dan ternyata wajar. Laporannya diabaikan.';

create table public.skor_lapor (
  skor_id bigint not null references public.skor (id) on delete cascade,
  pelapor text not null,
  kapan timestamptz not null default now(),
  primary key (skor_id, pelapor)
);
create index skor_lapor_pelapor on public.skor_lapor (pelapor, kapan);
alter table public.skor_lapor enable row level security;
revoke all on public.skor_lapor from public, anon, authenticated;
grant select, insert, update, delete on public.skor_lapor to service_role;

-- nama kosong (null) berarti disembunyikan karena dilaporkan.
create function public.ambil_papan_v2(p_map text, p_semua boolean)
returns table (id bigint, nama text, negara text, skor integer, level smallint) language sql stable security invoker set search_path = '' as $$
  select t.id, case when t.laporan >= 3 and not t.nama_aman then null else t.nama end, t.negara, t.skor, t.level from (
    select distinct on (s.pemain) s.*
    from public.skor s
    where s.map = p_map and s.tampil and (p_semua or s.minggu = public.minggu_ini())
    order by s.pemain, s.skor desc, s.dibuat
  ) t order by t.skor desc, t.dibuat, t.id limit 10
$$;

-- Posisi satu pemain di antara semua pemain di papan yang sama. null kalau dia belum pernah memasang skor.
create function public.posisi_saya(p_pemain text, p_map text, p_semua boolean) returns jsonb language sql stable security invoker set search_path = '' as $$
  with terbaik as (
    select distinct on (s.pemain) s.id, s.pemain, s.nama, s.negara, s.skor, s.level, s.dibuat
    from public.skor s
    where s.map = p_map and s.tampil and (p_semua or s.minggu = public.minggu_ini())
    order by s.pemain, s.skor desc, s.dibuat
  ), urut as (
    select t.*, row_number() over (order by t.skor desc, t.dibuat, t.id) as posisi, count(*) over () as jumlah from terbaik t
  )
  select jsonb_build_object('id', u.id, 'nama', u.nama, 'negara', u.negara, 'skor', u.skor, 'level', u.level, 'posisi', u.posisi, 'jumlah', u.jumlah)
  from urut u where u.pemain = p_pemain
$$;

create function public.lapor_nama(p_pelapor text, p_id bigint) returns text language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(7205);
  if (select count(*) from public.skor_lapor where pelapor = p_pelapor and kapan > now() - interval '1 day') >= 10 then return 'pelan'; end if;
  if not exists (select 1 from public.skor where id = p_id and tampil) then return 'ok'; end if;
  insert into public.skor_lapor (skor_id, pelapor) values (p_id, p_pelapor) on conflict do nothing;
  update public.skor set laporan = greatest(laporan, (select count(*) from public.skor_lapor where skor_id = p_id)) where id = p_id;
  return 'ok';
end $$;

-- Nama yang sudah dilaporkan tetap tersembunyi di minggu berikutnya. Ganti nama memulai hitungan dari nol.
create function public.jaga_nama() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if new.nama = old.nama then return new; end if;
    delete from public.skor_lapor where skor_id = new.id;
  end if;
  select coalesce(max(s.laporan), 0), coalesce(bool_or(s.nama_aman), false) into new.laporan, new.nama_aman
  from public.skor s where s.pemain = new.pemain and s.nama = new.nama;
  return new;
end $$;
create trigger jaga_nama before insert or update of nama on public.skor for each row execute function public.jaga_nama();

revoke all on function public.ambil_papan_v2(text, boolean), public.posisi_saya(text, text, boolean), public.lapor_nama(text, bigint), public.jaga_nama() from public, anon, authenticated;
grant execute on function public.ambil_papan_v2(text, boolean), public.posisi_saya(text, text, boolean), public.lapor_nama(text, bigint), public.jaga_nama() to service_role;
