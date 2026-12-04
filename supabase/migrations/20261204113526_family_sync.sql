create table if not exists progress (
  device text not null,
  lesson_id text not null,
  opened int not null default 0,
  done boolean not null default false,
  stars int not null default 0,
  done_at bigint,
  last_opened bigint,
  updated_at timestamptz not null default now(),
  primary key (device, lesson_id)
);

create table if not exists challenges (
  device text not null,
  challenge_id text not null,
  done boolean not null default false,
  confirmed boolean not null default false,
  primary key (device, challenge_id)
);

create table if not exists notices (
  id uuid primary key default gen_random_uuid(),
  text_ml text not null default '',
  text_en text not null default '',
  created_at timestamptz not null default now()
);

create or replace function device_hdr() returns text
language sql stable as $$
  select current_setting('request.headers', true)::json->>'x-device'
$$;

create or replace function keep_confirmed() returns trigger
language plpgsql as $$
begin
  if old.confirmed then new.confirmed := true; end if;
  return new;
end $$;

drop trigger if exists challenges_keep_confirmed on challenges;
create trigger challenges_keep_confirmed before update on challenges
  for each row execute function keep_confirmed();

alter table progress enable row level security;
alter table challenges enable row level security;
alter table notices enable row level security;

drop policy if exists progress_anon_select on progress;
drop policy if exists progress_anon_insert on progress;
drop policy if exists progress_anon_update on progress;
drop policy if exists progress_auth_select on progress;
create policy progress_anon_select on progress for select to anon
  using (device = device_hdr());
create policy progress_anon_insert on progress for insert to anon
  with check (device = device_hdr());
create policy progress_anon_update on progress for update to anon
  using (device = device_hdr()) with check (device = device_hdr());
create policy progress_auth_select on progress for select to authenticated
  using (true);

drop policy if exists challenges_anon_select on challenges;
drop policy if exists challenges_anon_insert on challenges;
drop policy if exists challenges_anon_update on challenges;
drop policy if exists challenges_auth_select on challenges;
drop policy if exists challenges_auth_update on challenges;
create policy challenges_anon_select on challenges for select to anon
  using (device = device_hdr());
create policy challenges_anon_insert on challenges for insert to anon
  with check (device = device_hdr());
create policy challenges_anon_update on challenges for update to anon
  using (device = device_hdr()) with check (device = device_hdr());
create policy challenges_auth_select on challenges for select to authenticated
  using (true);
create policy challenges_auth_update on challenges for update to authenticated
  using (true) with check (true);

drop policy if exists notices_anon_select on notices;
drop policy if exists notices_auth_select on notices;
drop policy if exists notices_auth_insert on notices;
create policy notices_anon_select on notices for select to anon
  using (true);
create policy notices_auth_select on notices for select to authenticated
  using (true);
create policy notices_auth_insert on notices for insert to authenticated
  with check (true);
