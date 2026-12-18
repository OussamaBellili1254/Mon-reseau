-- MON RÉSEAU — initial schema
-- Run in a dedicated Supabase project. The public browser key is safe only with these policies enabled.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin', 'super_admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 140),
  email text not null unique check (char_length(trim(email)) between 3 and 254 and email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}$'),
  phone text not null check (char_length(trim(phone)) between 6 and 40),
  notes text,
  inquiry_count integer not null default 0 check (inquiry_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 4 and 180),
  slug text not null unique,
  reference text not null unique,
  description text not null default '',
  transaction_type text not null check (transaction_type in ('sale', 'rent')),
  category text not null,
  price numeric(14,2) not null default 0 check (price >= 0),
  currency text not null default 'TND' check (currency in ('TND', 'EUR', 'USD')),
  city text not null,
  neighborhood text not null default '',
  address text not null default '',
  surface_m2 numeric(10,2) not null default 0 check (surface_m2 >= 0),
  land_area numeric(10,2) check (land_area is null or land_area >= 0),
  bedrooms integer not null default 0 check (bedrooms >= 0),
  bathrooms integer not null default 0 check (bathrooms >= 0),
  living_rooms integer not null default 0 check (living_rooms >= 0),
  floor integer check (floor is null or floor >= 0),
  total_floors integer check (total_floors is null or total_floors >= 0),
  property_condition text not null default '',
  year_built integer check (year_built is null or year_built between 1800 and 2100),
  parking boolean not null default false,
  garage boolean not null default false,
  swimming_pool boolean not null default false,
  garden boolean not null default false,
  balcony boolean not null default false,
  terrace boolean not null default false,
  elevator boolean not null default false,
  air_conditioning boolean not null default false,
  central_heating boolean not null default false,
  furnished boolean not null default false,
  security boolean not null default false,
  amenities text[] not null default '{}',
  availability_status text not null default 'available' check (availability_status in ('available', 'sold', 'rented')),
  publication_status text not null default 'draft' check (publication_status in ('published', 'draft')),
  is_featured boolean not null default false,
  is_exclusive boolean not null default false,
  latitude double precision,
  longitude double precision,
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((latitude is null and longitude is null) or (latitude between -90 and 90 and longitude between -180 and 180))
);

create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  storage_path text not null,
  url text not null,
  alt_text text,
  is_cover boolean not null default false,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  unique (property_id, storage_path)
);
create index if not exists property_images_order_idx on public.property_images(property_id, sort_order);
create unique index if not exists one_cover_per_property on public.property_images(property_id) where is_cover;

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  property_id uuid references public.properties(id) on delete set null,
  full_name text not null check (char_length(trim(full_name)) between 2 and 140),
  phone text not null check (char_length(trim(phone)) between 6 and 40),
  email text not null check (char_length(trim(email)) between 3 and 254 and email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}$'),
  subject text not null default 'Demande d’information' check (char_length(trim(subject)) between 2 and 200),
  message text not null check (char_length(trim(message)) between 5 and 5000),
  inquiry_type text not null default 'contact' check (inquiry_type in ('contact', 'property', 'visit', 'owner')),
  status text not null default 'new' check (status in ('new', 'contacted', 'in_progress', 'completed')),
  source_page text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists inquiries_status_created_idx on public.inquiries(status, created_at desc);
create index if not exists inquiries_email_idx on public.inquiries(email);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(trim(customer_name)) between 2 and 140),
  role text not null default '',
  review text not null check (char_length(trim(review)) between 15 and 2000),
  rating integer not null default 5 check (rating between 1 and 5),
  review_date date not null default current_date,
  avatar_url text not null default '',
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.website_settings (
  key text primary key default 'main' check (key = 'main'),
  agency_name text not null default 'MON RÉSEAU',
  slogan text not null default 'Votre projet immobilier, notre priorité.',
  logo_url text,
  primary_color text not null default '#022b60' check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  accent_color text not null default '#f97d1b' check (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  phone text not null default '+216 71 000 000',
  whatsapp text not null default '+216 71 000 000',
  email text not null default 'contact@monreseau.tn',
  address text not null default 'Tunis, Tunisie',
  business_hours text not null default 'Lundi – Vendredi · 09:00 – 18:00',
  facebook_url text,
  instagram_url text,
  linkedin_url text,
  hero_title text not null default 'Votre projet immobilier commence ici.',
  hero_subtitle text not null default 'Découvrez une sélection de biens immobiliers et trouvez le logement qui correspond parfaitement à vos ambitions.',
  about_text text not null default 'MON RÉSEAU est une agence immobilière indépendante qui accompagne chaque projet avec exigence, transparence et proximité.',
  experience_years integer not null default 12 check (experience_years >= 0),
  satisfied_clients integer not null default 98 check (satisfied_clients between 0 and 100),
  transactions_completed integer not null default 350 check (transactions_completed >= 0),
  seo_title text,
  seo_description text,
  updated_at timestamptz not null default now()
);

create table if not exists public.property_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.owner_submissions (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 140),
  phone text not null check (char_length(trim(phone)) between 6 and 40),
  email text not null check (char_length(trim(email)) between 3 and 254 and email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}$'),
  city text not null check (char_length(trim(city)) between 2 and 120),
  address text not null check (char_length(trim(address)) between 2 and 240),
  category text not null check (char_length(trim(category)) between 2 and 80),
  transaction_type text not null check (transaction_type in ('sale', 'rent')),
  estimated_price numeric(14,2) check (estimated_price is null or estimated_price >= 0),
  surface_m2 numeric(10,2) check (surface_m2 is null or surface_m2 >= 0),
  description text not null check (char_length(trim(description)) between 15 and 3000),
  image_paths text[] not null default '{}',
  status text not null default 'new' check (status in ('new', 'contacted', 'in_progress', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists owner_submissions_created_idx on public.owner_submissions(created_at desc);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, property_id)
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end;
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'super_admin'));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public, auth as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data->>'full_name', ''), 'user')
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users for each row execute function public.handle_new_auth_user();

create or replace function public.sync_customer_from_inquiry()
returns trigger language plpgsql security definer set search_path = public as $$
declare customer_record public.customers%rowtype;
begin
  insert into public.customers (full_name, email, phone, inquiry_count)
  values (trim(new.full_name), lower(trim(new.email)), trim(new.phone), 1)
  on conflict (email) do update set inquiry_count = public.customers.inquiry_count + 1, updated_at = now()
  returning * into customer_record;
  new.customer_id := customer_record.id;
  new.email := lower(trim(new.email));
  return new;
end;
$$;
drop trigger if exists inquiry_sync_customer on public.inquiries;
create trigger inquiry_sync_customer before insert on public.inquiries for each row execute function public.sync_customer_from_inquiry();

create or replace function public.sync_customer_from_owner_submission()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.customers (full_name, email, phone, inquiry_count)
  values (trim(new.full_name), lower(trim(new.email)), trim(new.phone), 0)
  on conflict (email) do update set updated_at = now();
  new.email := lower(trim(new.email));
  return new;
end;
$$;
drop trigger if exists owner_submission_sync_customer on public.owner_submissions;
create trigger owner_submission_sync_customer before insert on public.owner_submissions for each row execute function public.sync_customer_from_owner_submission();

-- Useful indexes for catalogue filters and admin workflows.
create index if not exists properties_public_catalog_idx on public.properties(publication_status, transaction_type, category, city);
create index if not exists properties_price_idx on public.properties(price);
create index if not exists properties_created_idx on public.properties(created_at desc);
create index if not exists inquiries_property_idx on public.inquiries(property_id);

-- RLS is enabled on all application tables. Public clients can only read published catalogue data and submit forms.
alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.inquiries enable row level security;
alter table public.testimonials enable row level security;
alter table public.website_settings enable row level security;
alter table public.property_categories enable row level security;
alter table public.owner_submissions enable row level security;
alter table public.favorites enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Profiles: a user can read their own profile; admins can manage profiles. Users cannot promote themselves.
drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_update_self_limited on public.profiles;
create policy profiles_update_self_limited on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and role = 'user');
drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public catalogue reads; all writes require the admin role.
drop policy if exists properties_public_published_read on public.properties;
create policy properties_public_published_read on public.properties for select to anon, authenticated using (publication_status = 'published');
drop policy if exists properties_admin_all on public.properties;
create policy properties_admin_all on public.properties for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists property_images_published_read on public.property_images;
create policy property_images_published_read on public.property_images for select to anon, authenticated using (exists (select 1 from public.properties p where p.id = property_id and p.publication_status = 'published'));
drop policy if exists property_images_admin_all on public.property_images;
create policy property_images_admin_all on public.property_images for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Private lead data. Anonymous users can submit, but cannot read, update, or delete submissions.
drop policy if exists inquiries_public_submit on public.inquiries;
create policy inquiries_public_submit on public.inquiries for insert to anon, authenticated with check (status = 'new');
drop policy if exists inquiries_admin_all on public.inquiries;
create policy inquiries_admin_all on public.inquiries for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists customers_admin_all on public.customers;
create policy customers_admin_all on public.customers for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists owner_submissions_public_submit on public.owner_submissions;
create policy owner_submissions_public_submit on public.owner_submissions for insert to anon, authenticated with check (status = 'new');
drop policy if exists owner_submissions_admin_all on public.owner_submissions;
create policy owner_submissions_admin_all on public.owner_submissions for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public testimonials/settings/category reads are deliberately restricted to the public version only.
drop policy if exists testimonials_public_published_read on public.testimonials;
create policy testimonials_public_published_read on public.testimonials for select to anon, authenticated using (is_published = true);
drop policy if exists testimonials_admin_all on public.testimonials;
create policy testimonials_admin_all on public.testimonials for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists website_settings_public_main_read on public.website_settings;
create policy website_settings_public_main_read on public.website_settings for select to anon, authenticated using (key = 'main');
drop policy if exists website_settings_admin_all on public.website_settings;
create policy website_settings_admin_all on public.website_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists property_categories_public_active_read on public.property_categories;
create policy property_categories_public_active_read on public.property_categories for select to anon, authenticated using (is_active = true);
drop policy if exists property_categories_admin_all on public.property_categories;
create policy property_categories_admin_all on public.property_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Favorites are private to signed-in accounts. Anonymous visitors use browser-local favorites.
drop policy if exists favorites_owner_all on public.favorites;
create policy favorites_owner_all on public.favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Newsletter: public insert only; no public enumeration of email addresses.
drop policy if exists newsletter_public_insert on public.newsletter_subscribers;
create policy newsletter_public_insert on public.newsletter_subscribers for insert to anon, authenticated with check (is_active = true);
drop policy if exists newsletter_admin_all on public.newsletter_subscribers;
create policy newsletter_admin_all on public.newsletter_subscribers for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- updated_at triggers
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['profiles','customers','properties','inquiries','testimonials','website_settings','owner_submissions'] LOOP
    EXECUTE format('drop trigger if exists set_updated_at on public.%I', t);
    EXECUTE format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  END LOOP;
END;
$$;

-- Storage: public images are already watermarked/compressed in the browser before upload.
-- Original owner-submission photos go into private storage and are never exposed with public URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('property-photos', 'property-photos', true, 12582912, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('owner-submissions', 'owner-submissions', false, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists property_photo_public_read on storage.objects;
create policy property_photo_public_read on storage.objects for select to anon, authenticated using (bucket_id = 'property-photos');
drop policy if exists property_photo_admin_insert on storage.objects;
create policy property_photo_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'property-photos' and public.is_admin());
drop policy if exists property_photo_admin_update on storage.objects;
create policy property_photo_admin_update on storage.objects for update to authenticated using (bucket_id = 'property-photos' and public.is_admin()) with check (bucket_id = 'property-photos' and public.is_admin());
drop policy if exists property_photo_admin_delete on storage.objects;
create policy property_photo_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'property-photos' and public.is_admin());
drop policy if exists owner_photo_public_upload on storage.objects;
create policy owner_photo_public_upload on storage.objects for insert to anon, authenticated with check (
  bucket_id = 'owner-submissions'
  and name ~ '^incoming/[0-9a-fA-F-]{36}/[^/]+$'
  and coalesce(metadata->>'mimetype', '') in ('image/jpeg','image/png','image/webp','image/heic')
);
drop policy if exists owner_photo_admin_read on storage.objects;
create policy owner_photo_admin_read on storage.objects for select to authenticated using (bucket_id = 'owner-submissions' and public.is_admin());
drop policy if exists owner_photo_admin_delete on storage.objects;
create policy owner_photo_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'owner-submissions' and public.is_admin());

-- Explicit API grants complement RLS. These are intentionally table-scoped.
grant usage on schema public to anon, authenticated;
grant select on public.properties, public.property_images, public.testimonials, public.website_settings, public.property_categories to anon, authenticated;
grant insert on public.inquiries, public.owner_submissions, public.newsletter_subscribers to anon, authenticated;
grant select, insert, update, delete on public.properties, public.property_images, public.inquiries, public.profiles, public.testimonials, public.website_settings, public.customers, public.property_categories, public.owner_submissions, public.favorites, public.newsletter_subscribers to authenticated;

-- Initial public settings and category definitions.
insert into public.website_settings (key) values ('main') on conflict (key) do nothing;
insert into public.property_categories (slug, label, sort_order) values
  ('villa', 'Villas', 1), ('apartment', 'Appartements', 2), ('house', 'Maisons', 3), ('land', 'Terrains', 4),
  ('commercial', 'Commerces', 5), ('office', 'Bureaux', 6), ('professional', 'Locaux professionnels', 7), ('new_build', 'Programmes neufs', 8)
on conflict (slug) do update set label = excluded.label, sort_order = excluded.sort_order, is_active = true;

-- Enable live catalogue and lead updates if the Supabase Realtime publication is available.
DO $$
DECLARE t text;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH t IN ARRAY ARRAY['properties','property_images','testimonials','website_settings','inquiries','owner_submissions','customers'] LOOP
      IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = t) THEN
        EXECUTE format('alter publication supabase_realtime add table public.%I', t);
      END IF;
    END LOOP;
  END IF;
END;
$$;
