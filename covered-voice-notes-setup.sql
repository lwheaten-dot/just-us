-- Covered voice notes: run once in the Supabase SQL Editor.
-- Creates a PRIVATE storage bucket only the two allowlisted
-- couple members can upload to / listen from. No public access.
insert into storage.buckets (id, name, public)
values ('voice-notes', 'voice-notes', false)
on conflict (id) do nothing;

drop policy if exists covered_voice_select on storage.objects;
create policy covered_voice_select on storage.objects
  for select to authenticated
  using (bucket_id = 'voice-notes' and public.is_couple_member());

drop policy if exists covered_voice_insert on storage.objects;
create policy covered_voice_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'voice-notes' and public.is_couple_member()
              and (storage.foldername(name))[1] = public.current_role());

drop policy if exists covered_voice_delete on storage.objects;
create policy covered_voice_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'voice-notes' and public.is_couple_member()
         and (storage.foldername(name))[1] = public.current_role());
