-- Google Places usage counter + hard limit. Run in the Supabase SQL editor.
create table public.api_usage (
  api text not null,
  period_start date not null,
  count int not null default 0,
  blocked int not null default 0,       -- calls refused because the limit was reached
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_accessed_at timestamptz,
  primary key (api, period_start)
);
alter table public.api_usage enable row level security;
create policy "api_usage owner read" on public.api_usage for select using (public.is_owner());
-- no write policies: only bump_api_usage (service role) writes.

-- Atomically counts one call; refuses it once p_limit is reached (null = no limit).
create or replace function public.bump_api_usage(p_api text, p_period date, p_limit int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c int;
begin
  insert into api_usage (api, period_start) values (p_api, p_period) on conflict do nothing;
  update api_usage set count = count + 1, last_accessed_at = now(), updated_at = now()
    where api = p_api and period_start = p_period and (p_limit is null or count < p_limit)
    returning count into c;
  if c is null then
    update api_usage set blocked = blocked + 1, updated_at = now() where api = p_api and period_start = p_period;
    return jsonb_build_object('allowed', false);
  end if;
  return jsonb_build_object('allowed', true, 'count', c);
end $$;
revoke execute on function public.bump_api_usage(text, date, int) from public, anon, authenticated;
