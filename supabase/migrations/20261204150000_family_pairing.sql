alter table notices add column if not exists device text not null default '';
alter table notices alter column device drop default;
delete from notices where device = '';
create index if not exists notices_device_created on notices (device, created_at desc);

drop policy if exists progress_auth_select on progress;
drop policy if exists challenges_auth_select on challenges;
drop policy if exists challenges_auth_update on challenges;
drop policy if exists notices_auth_select on notices;
drop policy if exists notices_auth_insert on notices;

drop policy if exists notices_anon_select on notices;
drop policy if exists notices_anon_insert on notices;
create policy notices_anon_select on notices for select to anon
  using (device = device_hdr());
create policy notices_anon_insert on notices for insert to anon
  with check (device = device_hdr());
