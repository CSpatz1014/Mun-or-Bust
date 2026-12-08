-- Apply after mission-upgrade.sql. Safe to rerun.
alter table public.tasks
  add column if not exists blocked boolean not null default false,
  add column if not exists blocker text check (char_length(blocker) <= 500);

update storage.buckets
set allowed_mime_types = array_append(allowed_mime_types,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
where id = 'mission-files'
  and allowed_mime_types is not null
  and not ('application/vnd.openxmlformats-officedocument.wordprocessingml.document' = any(allowed_mime_types));
