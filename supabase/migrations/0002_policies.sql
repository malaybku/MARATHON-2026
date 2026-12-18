-- ============================================================
-- MARATHON-2026 :: Row Level Security
-- ============================================================

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.marathon_routes enable row level security;
alter table public.route_paths enable row level security;
alter table public.participants enable row level security;
alter table public.uploaded_documents enable row level security;
alter table public.payments enable row level security;
alter table public.gallery_images enable row level security;
alter table public.event_settings enable row level security;
alter table public.registration_counters enable row level security;
alter table public.audit_logs enable row level security;

-- ---------- profiles ----------
create policy "profiles: read own"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_role(array['super_admin','event_manager','registration_operator']));

create policy "profiles: update own non-role fields"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

create policy "profiles: super admin manages all"
  on public.profiles for update to authenticated
  using (public.has_role(array['super_admin']))
  with check (public.has_role(array['super_admin']));

create policy "profiles: super admin inserts admins"
  on public.profiles for insert to authenticated
  with check (public.has_role(array['super_admin']));

-- ---------- events ----------
create policy "events: public read"
  on public.events for select to anon, authenticated using (true);

create policy "events: admin write"
  on public.events for all to authenticated
  using (public.has_role(array['super_admin','event_manager']))
  with check (public.has_role(array['super_admin','event_manager']));

-- ---------- marathon_routes / route_paths ----------
create policy "routes: public read"
  on public.marathon_routes for select to anon, authenticated using (true);
create policy "routes: admin write"
  on public.marathon_routes for all to authenticated
  using (public.has_role(array['super_admin','event_manager']))
  with check (public.has_role(array['super_admin','event_manager']));

create policy "route_paths: public read"
  on public.route_paths for select to anon, authenticated using (true);
create policy "route_paths: admin write"
  on public.route_paths for all to authenticated
  using (public.has_role(array['super_admin','event_manager']))
  with check (public.has_role(array['super_admin','event_manager']));

-- ---------- participants (NO public read — sensitive data) ----------
create policy "participants: admin read"
  on public.participants for select to authenticated
  using (public.has_role(array['super_admin','event_manager','registration_operator']));

-- public registrations are created only through the server-side registration
-- endpoint which uses the service-role key; no anon insert policy on purpose.

create policy "participants: operator update limited"
  on public.participants for update to authenticated
  using (public.has_role(array['registration_operator']))
  with check (public.has_role(array['registration_operator']));

create policy "participants: managers update"
  on public.participants for update to authenticated
  using (public.has_role(array['super_admin','event_manager']))
  with check (public.has_role(array['super_admin','event_manager']));

create policy "participants: super admin delete"
  on public.participants for delete to authenticated
  using (public.has_role(array['super_admin']));

-- ---------- uploaded_documents ----------
create policy "documents: staff read"
  on public.uploaded_documents for select to authenticated
  using (public.has_role(array['super_admin','event_manager','registration_operator']));
create policy "documents: staff write"
  on public.uploaded_documents for all to authenticated
  using (public.has_role(array['super_admin','event_manager','registration_operator']))
  with check (public.has_role(array['super_admin','event_manager','registration_operator']));

-- ---------- payments ----------
create policy "payments: staff read"
  on public.payments for select to authenticated
  using (public.has_role(array['super_admin','event_manager']));
create policy "payments: managers write"
  on public.payments for all to authenticated
  using (public.has_role(array['super_admin','event_manager']))
  with check (public.has_role(array['super_admin','event_manager']));

-- ---------- gallery ----------
create policy "gallery: public read"
  on public.gallery_images for select to anon, authenticated using (true);
create policy "gallery: admin write"
  on public.gallery_images for all to authenticated
  using (public.has_role(array['super_admin','event_manager']))
  with check (public.has_role(array['super_admin','event_manager']));

-- ---------- event_settings ----------
create policy "settings: public read"
  on public.event_settings for select to anon, authenticated using (true);
create policy "settings: admin write"
  on public.event_settings for all to authenticated
  using (public.has_role(array['super_admin','event_manager']))
  with check (public.has_role(array['super_admin','event_manager']));

-- ---------- registration_counters (no public access) ----------
create policy "counters: admin read"
  on public.registration_counters for select to authenticated
  using (public.has_role(array['super_admin','event_manager','registration_operator']));
create policy "counters: admin write"
  on public.registration_counters for all to authenticated
  using (public.has_role(array['super_admin']))
  with check (public.has_role(array['super_admin']));

-- ---------- audit_logs ----------
create policy "audit: super admin read"
  on public.audit_logs for select to authenticated
  using (public.has_role(array['super_admin']));

-- ============================================================
-- Storage buckets
-- ============================================================
insert into storage.buckets (id, name, public)
values
  ('participant-documents', 'participant-documents', false),
  ('participant-photos',    'participant-photos',    false),
  ('event-gallery',         'event-gallery',         true),
  ('event-assets',          'event-assets',          true)
on conflict (id) do nothing;

-- private participant documents: staff-only access
create policy "documents bucket: staff read"
  on storage.objects for select to authenticated
  using (bucket_id in ('participant-documents','participant-photos')
         and public.has_role(array['super_admin','event_manager','registration_operator']));

create policy "documents bucket: staff write"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('participant-documents','participant-photos')
              and public.has_role(array['super_admin','event_manager','registration_operator']));

create policy "documents bucket: staff delete"
  on storage.objects for delete to authenticated
  using (bucket_id in ('participant-documents','participant-photos')
         and public.has_role(array['super_admin','event_manager']));

-- public buckets: read-only for everyone, write via service role / admins
create policy "public buckets: read"
  on storage.objects for select to anon, authenticated
  using (bucket_id in ('event-gallery','event-assets'));

create policy "public buckets: admin write"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('event-gallery','event-assets')
              and public.has_role(array['super_admin','event_manager']));

create policy "public buckets: admin delete"
  on storage.objects for delete to authenticated
  using (bucket_id in ('event-gallery','event-assets')
         and public.has_role(array['super_admin','event_manager']));
