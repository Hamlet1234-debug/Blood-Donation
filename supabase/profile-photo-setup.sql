-- Run in Supabase SQL Editor.
-- 1) Add the public profile photo URL column.
alter table public.profiles add column if not exists avatar_url text;

-- 2) Create a public bucket for profile photos (public URLs are displayed in donor search).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', true, 3145728, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 3145728,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];

-- 3) A signed-in user can upload/update/delete only files in their own {auth.uid()}/ folder.
create policy "Users upload own profile photos" on storage.objects
for insert to authenticated
with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users update own profile photos" on storage.objects
for update to authenticated
using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users delete own profile photos" on storage.objects
for delete to authenticated
using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Public read is provided by making the bucket public. Profile row RLS remains unchanged.
