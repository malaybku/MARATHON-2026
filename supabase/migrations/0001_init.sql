-- ============================================================
-- MARATHON-2026 :: initial schema
-- BANKURA MORNING WALKERS GROUP
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  role text not null default 'registration_operator'
    check (role in ('super_admin','event_manager','registration_operator')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists profiles_role_idx on public.profiles(role);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.email, ''),
    'registration_operator'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.has_role(roles text[])
returns boolean language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = any(roles)
  );
$$;

-- ---------- events ----------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  event_year int not null,
  event_date date,
  reporting_time text,
  starting_time text,
  starting_point text,
  finishing_point text,
  description text,
  registration_open boolean not null default false,
  registration_close date,
  registration_fee numeric(10,2),
  logo_url text,
  banner_url text,
  minimum_age int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- marathon_routes ----------
create table if not exists public.marathon_routes (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  location_name text not null,
  latitude double precision,
  longitude double precision,
  sequence_order int not null,
  description text,
  is_start boolean not null default false,
  is_finish boolean not null default false,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists marathon_routes_event_idx on public.marathon_routes(event_id, sequence_order);

-- verified road geometry for the animated map (OSRM polyline)
create table if not exists public.route_paths (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  geometry jsonb not null,
  distance_meters numeric(10,2),
  duration_seconds int,
  is_verified boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ---------- registration_counters ----------
create table if not exists public.registration_counters (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  counter_type text not null check (counter_type in ('registration','bib')),
  current_value int not null default 0,
  prefix text not null,
  updated_at timestamptz not null default now(),
  unique (event_id, counter_type)
);

-- Atomic, concurrency-safe ID allocation
create or replace function public.allocate_registration_id(p_event_id uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_prefix text;
  v_value int;
begin
  update public.registration_counters
     set current_value = current_value + 1, updated_at = now()
   where event_id = p_event_id and counter_type = 'registration'
   returning prefix, current_value into v_prefix, v_value;
  if v_prefix is null then
    raise exception 'registration counter not configured for event %', p_event_id;
  end if;
  return v_prefix || lpad(v_value::text, 5, '0');
end $$;

create or replace function public.allocate_bib(p_event_id uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_prefix text;
  v_value int;
begin
  update public.registration_counters
     set current_value = current_value + 1, updated_at = now()
   where event_id = p_event_id and counter_type = 'bib'
   returning prefix, current_value into v_prefix, v_value;
  if v_prefix is null then
    raise exception 'bib counter not configured for event %', p_event_id;
  end if;
  return v_prefix || (1000 + v_value)::text;
end $$;

-- ---------- participants ----------
create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  registration_id text unique not null default '',
  bib_number text unique,
  event_id uuid not null references public.events(id),
  full_name text not null,
  bib_name text,
  date_of_birth date,
  age int,
  gender text check (gender in ('male','female','other')),
  blood_group text,
  government_id_number text,
  mobile_number text not null,
  email text,
  emergency_contact_name text,
  emergency_relationship text,
  emergency_phone text,
  residential_address text,
  medical_conditions text,
  allergy text,
  asthma boolean not null default false,
  regular_medication text,
  race_category text,
  t_shirt_size text check (t_shirt_size in ('XS','S','M','L','XL','XXL')),
  estimated_finish_time text,
  previous_timing_link text,
  running_club text,
  guardian_name text,
  guardian_relationship text,
  guardian_mobile text,
  guardian_id_number text,
  guardian_presence boolean,
  participant_signature_document_id uuid,
  guardian_signature_document_id uuid,
  declaration_accepted boolean not null default false,
  registration_status text not null default 'submitted'
    check (registration_status in ('submitted','under_review','approved','rejected','payment_pending','payment_completed')),
  payment_status text not null default 'not_required'
    check (payment_status in ('not_required','pending','completed','refunded')),
  registration_fee numeric(10,2),
  admin_remarks text,
  bib_assigned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists participants_event_idx on public.participants(event_id);
create index if not exists participants_status_idx on public.participants(registration_status);
create index if not exists participants_mobile_idx on public.participants(mobile_number);
create index if not exists participants_created_idx on public.participants(created_at);

-- ---------- uploaded_documents ----------
create table if not exists public.uploaded_documents (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.participants(id) on delete cascade,
  document_type text not null check (document_type in (
    'scanned_registration_form','participant_photo','age_proof','guardian_id',
    'participant_signature','guardian_signature','medical_document')),
  original_filename text not null,
  storage_path text not null unique,
  mime_type text not null,
  file_size bigint not null,
  uploaded_by text not null default 'public',
  created_at timestamptz not null default now()
);
create index if not exists uploaded_documents_participant_idx on public.uploaded_documents(participant_id);

-- ---------- payments ----------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.participants(id) on delete cascade,
  amount numeric(10,2) not null,
  payment_method text not null check (payment_method in ('upi','card','cash','other')),
  transaction_id text,
  payment_status text not null default 'pending' check (payment_status in ('pending','completed','failed','refunded')),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists payments_participant_idx on public.payments(participant_id);

-- ---------- gallery_images ----------
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  image_path text not null,
  title text,
  category text not null default 'event',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists gallery_images_event_idx on public.gallery_images(event_id, sort_order);

-- ---------- event_settings ----------
create table if not exists public.event_settings (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  setting_key text not null,
  setting_value jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now(),
  unique (event_id, setting_key)
);

-- ---------- audit_logs ----------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_entity_idx on public.audit_logs(entity_type, entity_id);

create or replace function public.log_participant_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_admin uuid := auth.uid();
begin
  if tg_op = 'INSERT' then
    insert into public.audit_logs (admin_id, action, entity_type, entity_id, details)
    values (v_admin, 'insert', 'participant', new.id::text,
            jsonb_build_object('registration_id', new.registration_id, 'full_name', new.full_name));
    return new;
  elsif tg_op = 'UPDATE' then
    insert into public.audit_logs (admin_id, action, entity_type, entity_id, details)
    values (v_admin, 'update', 'participant', new.id::text,
            jsonb_build_object(
              'registration_status', jsonb_build_object('from', old.registration_status, 'to', new.registration_status),
              'payment_status', jsonb_build_object('from', old.payment_status, 'to', new.payment_status),
              'bib_number', jsonb_build_object('from', old.bib_number, 'to', new.bib_number),
              'admin_remarks', new.admin_remarks));
    return new;
  else
    insert into public.audit_logs (admin_id, action, entity_type, entity_id, details)
    values (v_admin, 'delete', 'participant', old.id::text,
            jsonb_build_object('registration_id', old.registration_id));
    return old;
  end if;
end $$;

drop trigger if exists participants_audit on public.participants;
create trigger participants_audit
  after insert or update or delete on public.participants
  for each row execute function public.log_participant_change();

-- ---------- public verification view (limited fields only) ----------
drop view if exists public.public_registrations;
create view public.public_registrations
with (security_barrier = true) as
  select registration_id, bib_number, full_name, race_category,
         registration_status, event_id, created_at
  from public.participants;
grant select on public.public_registrations to anon, authenticated;
