-- =====================================================================
--  Radha Krishna Reddi Portfolio — Supabase schema
--  Run the WHOLE file once in: Supabase Dashboard -> SQL Editor -> New query
-- =====================================================================

-- 1) Admin allow-list: only users listed here can manage the portfolio.
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- 2) Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  category text not null check (category in (
    'conference-posters','brochures','final-programs','id-cards','certificates',
    'abstract-books','branding-logos','event-branding','social-media','ui-ux')),
  description text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (category, slug)
);

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  path text not null,
  width integer not null,
  height integer not null,
  position integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists project_images_project_idx on public.project_images(project_id, position);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

-- 3) Row Level Security: visitors only ever see PUBLISHED projects; drafts are private.
alter table public.admins enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select to authenticated using (user_id = auth.uid());

drop policy if exists "projects read" on public.projects;
create policy "projects read" on public.projects for select to anon, authenticated
  using (status = 'published' or public.is_admin());
drop policy if exists "projects insert" on public.projects;
create policy "projects insert" on public.projects for insert to authenticated with check (public.is_admin());
drop policy if exists "projects update" on public.projects;
create policy "projects update" on public.projects for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "projects delete" on public.projects;
create policy "projects delete" on public.projects for delete to authenticated using (public.is_admin());

drop policy if exists "images read" on public.project_images;
create policy "images read" on public.project_images for select to anon, authenticated
  using (public.is_admin() or exists (select 1 from public.projects p where p.id = project_id and p.status = 'published'));
drop policy if exists "images insert" on public.project_images;
create policy "images insert" on public.project_images for insert to authenticated with check (public.is_admin());
drop policy if exists "images update" on public.project_images;
create policy "images update" on public.project_images for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "images delete" on public.project_images;
create policy "images delete" on public.project_images for delete to authenticated using (public.is_admin());

-- 4) Storage bucket for uploaded images
insert into storage.buckets (id, name, public) values ('portfolio', 'portfolio', true)
on conflict (id) do nothing;

drop policy if exists "portfolio public read" on storage.objects;
create policy "portfolio public read" on storage.objects for select to anon, authenticated using (bucket_id = 'portfolio');
drop policy if exists "portfolio admin insert" on storage.objects;
create policy "portfolio admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio' and public.is_admin());
drop policy if exists "portfolio admin update" on storage.objects;
create policy "portfolio admin update" on storage.objects for update to authenticated using (bucket_id = 'portfolio' and public.is_admin());
drop policy if exists "portfolio admin delete" on storage.objects;
create policy "portfolio admin delete" on storage.objects for delete to authenticated using (bucket_id = 'portfolio' and public.is_admin());

-- 5) AFTER you create your admin user (Authentication -> Users -> Add user),
--    run this ONE line with your own email to authorise yourself:
--
--    insert into public.admins (user_id) select id from auth.users where email = 'YOUR-EMAIL@example.com';
