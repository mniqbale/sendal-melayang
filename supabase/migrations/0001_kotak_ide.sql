-- Kotak ide Sendal Melayang. Tidak bisa dibaca atau ditulis dari browser:
-- satu-satunya jalan masuk adalah Edge Function "kirim-ide", yang memanggil terima_ide().
create table public.ide (
  id bigint generated always as identity primary key,
  dibuat timestamptz not null default now(),
  judul text not null check (char_length(judul) between 3 and 120),
  kategori text not null check (char_length(kategori) between 2 and 40),
  cerita text not null default '' check (char_length(cerita) <= 1000),
  akun text not null default '' check (char_length(akun) <= 60),
  versi text not null default '' check (char_length(versi) <= 20),
  status text not null default 'baru' check (status in ('baru', 'dilirik', 'dikerjakan', 'jadi', 'lewat'))
);
comment on table public.ide is 'Ide pemain. Kolom status diubah pembuat game lewat dashboard.';

-- Pembatas kiriman. Isinya kode acak harian dari alamat pengirim, bukan alamatnya, dan dihapus setelah sehari.
create table public.ide_batas (
  id bigint generated always as identity primary key,
  pengirim text not null,
  kapan timestamptz not null default now()
);
create index ide_batas_pengirim on public.ide_batas (pengirim, kapan);
create index ide_batas_kapan on public.ide_batas (kapan);

alter table public.ide enable row level security;
alter table public.ide_batas enable row level security;
revoke all on public.ide, public.ide_batas from public, anon, authenticated;

-- Hasil: 'ok', 'pelan' (terlalu cepat atau sudah banyak hari ini), 'penuh' (kotaknya penuh hari ini).
create function public.terima_ide(p_pengirim text, p_judul text, p_kategori text, p_cerita text, p_akun text, p_versi text)
returns text language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(7203);
  delete from public.ide_batas where kapan < now() - interval '1 day';
  if (select count(*) from public.ide_batas) >= 300 then return 'penuh'; end if;
  if (select count(*) from public.ide_batas where pengirim = p_pengirim) >= 5
     or exists (select 1 from public.ide_batas where pengirim = p_pengirim and kapan > now() - interval '15 seconds')
  then return 'pelan'; end if;
  insert into public.ide_batas (pengirim) values (p_pengirim);
  insert into public.ide (judul, kategori, cerita, akun, versi) values (p_judul, p_kategori, p_cerita, p_akun, p_versi);
  return 'ok';
end $$;
revoke all on function public.terima_ide(text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.terima_ide(text, text, text, text, text, text) to service_role;
grant select, insert, update, delete on public.ide, public.ide_batas to service_role;
