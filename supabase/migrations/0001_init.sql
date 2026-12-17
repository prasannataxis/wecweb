-- WEC backend schema. Run once in the Supabase SQL editor (or `supabase db push`).
create extension if not exists pgcrypto;

-- ---------- helpers ----------
create or replace function public.set_audit() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  role text not null default 'editor' check (role in ('owner','editor')),
  active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create trigger profiles_audit before update on public.profiles for each row execute function public.set_audit();

-- role helpers (security definer so RLS policies don't recurse)
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and active) $$;
create or replace function public.is_owner() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and active and role = 'owner') $$;

-- First user to sign up becomes owner; later ones are created by the users function.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, role)
  values (new.id, new.email, case when exists (select 1 from profiles) then 'editor' else 'owner' end);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Called by the admin app right after sign-in.
create or replace function public.touch_login() returns void language sql security definer set search_path = public as
$$ update profiles set last_login_at = now() where id = auth.uid() $$;

-- ---------- site settings / secrets ----------
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create trigger site_settings_audit before insert or update on public.site_settings for each row execute function public.set_audit();

create table public.app_secrets (
  key text primary key,
  value text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create trigger app_secrets_audit before insert or update on public.app_secrets for each row execute function public.set_audit();

-- ---------- content (one row per item; `data` mirrors the app's *Data types; defaults stay in code) ----------
do $$
declare t text;
begin
  foreach t in array array['vehicles','services','tours','events'] loop
    execute format($f$
      create table public.%1$I (
        slug text primary key,
        name text,
        data jsonb not null default '{}'::jsonb,
        published boolean not null default true,
        sort_order int not null default 0,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now(),
        updated_by uuid,
        last_accessed_at timestamptz
      )$f$, t);
    execute format('create trigger %1$s_audit before insert or update on public.%1$I for each row execute function public.set_audit()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "%1$s public read" on public.%1$I for select using (published or public.is_staff())', t);
    execute format('create policy "%1$s staff write" on public.%1$I for all using (public.is_staff()) with check (public.is_staff())', t);
  end loop;
end $$;

-- deletions of default items (tombstones) so a removed default doesn't reappear
create table public.deleted_items (
  kind text not null, slug text not null,
  deleted_at timestamptz not null default now(), deleted_by uuid,
  primary key (kind, slug)
);

-- ---------- media ----------
create table public.media (
  path text primary key,            -- object path inside bucket site-media
  alt text,
  owner_kind text, owner_slug text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create trigger media_audit before insert or update on public.media for each row execute function public.set_audit();

insert into storage.buckets (id, name, public) values ('site-media','site-media', true) on conflict do nothing;
create policy "site-media public read" on storage.objects for select using (bucket_id = 'site-media');
create policy "site-media staff write" on storage.objects for all using (bucket_id = 'site-media' and public.is_staff()) with check (bucket_id = 'site-media' and public.is_staff());

-- ---------- analytics ----------
create table public.page_views (
  id bigint generated always as identity primary key,
  ts timestamptz not null default now(),
  path text not null,
  section text,
  referrer text,
  country text, region text, city text,
  ip_anon text,
  device text, browser text,
  session_id text
);
create index page_views_ts_idx on public.page_views (ts desc);

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.app_secrets enable row level security;
alter table public.deleted_items enable row level security;
alter table public.media enable row level security;
alter table public.page_views enable row level security;

create policy "profiles self or staff read" on public.profiles for select using (id = auth.uid() or public.is_owner());
create policy "profiles owner write" on public.profiles for update using (public.is_owner()) with check (public.is_owner());

create policy "settings public read" on public.site_settings for select using (is_public or public.is_staff());
create policy "settings staff write" on public.site_settings for all using (public.is_staff()) with check (public.is_staff());

create policy "secrets owner only" on public.app_secrets for all using (public.is_owner()) with check (public.is_owner());

create policy "deleted public read" on public.deleted_items for select using (true);
create policy "deleted staff write" on public.deleted_items for all using (public.is_staff()) with check (public.is_staff());

create policy "media public read" on public.media for select using (true);
create policy "media staff write" on public.media for all using (public.is_staff()) with check (public.is_staff());

create policy "page_views staff read" on public.page_views for select using (public.is_staff());
-- no insert policy: only the service-role key (Pages Function) writes page views.

-- ---------- analytics RPCs (staff only) ----------
create or replace function public.analytics_summary(days int default 30) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare since timestamptz := now() - make_interval(days => days); r jsonb;
begin
  if not is_staff() then raise exception 'forbidden'; end if;
  select jsonb_build_object(
    'views', (select count(*) from page_views where ts >= since),
    'visitors', (select count(distinct session_id) from page_views where ts >= since),
    'daily', (select coalesce(jsonb_agg(x order by x.day), '[]') from (select date_trunc('day', ts)::date as day, count(*) views, count(distinct session_id) visitors from page_views where ts >= since group by 1) x),
    'pages', (select coalesce(jsonb_agg(x), '[]') from (select path, count(*) views from page_views where ts >= since group by 1 order by 2 desc limit 15) x),
    'sections', (select coalesce(jsonb_agg(x), '[]') from (select coalesce(section,'other') section, count(*) views from page_views where ts >= since group by 1 order by 2 desc) x),
    'locations', (select coalesce(jsonb_agg(x), '[]') from (select country, region, city, count(*) views, count(distinct session_id) visitors from page_views where ts >= since group by 1,2,3 order by 4 desc limit 20) x),
    'referrers', (select coalesce(jsonb_agg(x), '[]') from (select coalesce(nullif(referrer,''),'Direct') referrer, count(*) views from page_views where ts >= since group by 1 order by 2 desc limit 10) x),
    'devices', (select coalesce(jsonb_agg(x), '[]') from (select coalesce(device,'unknown') device, coalesce(browser,'unknown') browser, count(*) views from page_views where ts >= since group by 1,2 order by 3 desc limit 10) x),
    'recent', (select coalesce(jsonb_agg(x), '[]') from (select ts, path, country, region, city, ip_anon from page_views order by ts desc limit 25) x)
  ) into r;
  return r;
end $$;

-- Bumps last_accessed_at on a content row (service role only, called by /api/track).
create or replace function public.touch_content(kind text, item text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if kind not in ('vehicles','services','tours','events') then return; end if;
  execute format('update public.%I set last_accessed_at = now() where slug = $1', kind) using item;
end $$;
revoke execute on function public.touch_content(text, text) from public, anon, authenticated;

-- ---------- retention: 90 days (needs pg_cron: Dashboard > Database > Extensions) ----------
-- select cron.schedule('purge-page-views', '17 3 * * *', $$ delete from public.page_views where ts < now() - interval '90 days' $$);
