begin;

create table public.auditquest_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  revision integer not null check (revision > 0),
  payload jsonb not null,
  saved_at timestamptz not null default now(),
  primary key (user_id, revision),
  constraint auditquest_payload_shape check (
    jsonb_typeof(payload) = 'object'
    and payload ? 'version'
    and payload->'version' = '1'::jsonb
    and payload ? 'prefs'
    and jsonb_typeof(payload->'prefs') = 'object'
    and octet_length(payload::text) <= 8388608
  )
);

alter table public.auditquest_progress enable row level security;
revoke all on public.auditquest_progress from public, anon, authenticated;
grant select on public.auditquest_progress to authenticated;

create policy "Read own progress revisions" on public.auditquest_progress
  for select to authenticated
  using (user_id = (select auth.uid()));

-- The revision comparison and insert run in one transaction. Serializing
-- writers by account also handles two devices writing the first revision.
create function public.save_auditquest_progress(
  p_user_id uuid,
  p_expected_revision integer,
  p_payload jsonb
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_revision integer;
begin
  if auth.uid() is null or p_user_id is distinct from auth.uid() then
    raise exception 'Forbidden account' using errcode = '42501';
  end if;
  if p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'Invalid revision' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user_id::text, 0));
  select coalesce(max(revision), 0) into current_revision
    from public.auditquest_progress where user_id = p_user_id;
  if current_revision <> p_expected_revision then
    return null;
  end if;

  insert into public.auditquest_progress(user_id, revision, payload)
    values (p_user_id, current_revision + 1, p_payload);

  -- Retain enough server revisions for interrupted sync sessions. Conflict
  -- resolution also saves the unselected complete copy locally.
  delete from public.auditquest_progress
    where user_id = p_user_id and revision <= current_revision - 19;

  return current_revision + 1;
end;
$$;

revoke all on function public.save_auditquest_progress(uuid, integer, jsonb) from public, anon, authenticated;
grant execute on function public.save_auditquest_progress(uuid, integer, jsonb) to authenticated;

commit;
