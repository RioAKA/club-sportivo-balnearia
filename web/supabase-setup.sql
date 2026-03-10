-- ============================================
-- CLUB SPORTIVO BALNEARIA — Supabase Setup SQL
-- Ejecutar en el SQL Editor de Supabase
-- ============================================

-- 1. PROFILES (extiende auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz default now()
);

-- Trigger para crear perfil automáticamente al registrarse
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. SPORTS
-- NOTA: slug NO es único porque Fútbol tiene subcategorías múltiples con mismo slug.
-- Se usa UNIQUE en (slug, subcategory) como índice compuesto.
create table if not exists public.sports (
  id serial primary key,
  name text not null,
  slug text not null,
  subcategory text,
  created_at timestamptz default now(),
  unique (slug, subcategory)
);

-- Datos iniciales de deportes
insert into public.sports (name, slug, subcategory) values
  ('Fútbol', 'futbol', null),
  ('Fútbol — Primera y Reserva', 'futbol', 'primera-reserva'),
  ('Fútbol — Femenino', 'futbol', 'femenino'),
  ('Fútbol — Inferiores', 'futbol', 'inferiores'),
  ('Básquet', 'basquet', null),
  ('Vóley', 'voley', null),
  ('Patín', 'patin', null),
  ('Pádel', 'padel', null)
on conflict (slug, subcategory) do nothing;

-- 3. NEWS
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text,
  excerpt text,
  image_url text,
  video_url text,
  sport_id int references public.sports(id) on delete set null,
  author_id uuid references public.profiles(id) on delete set null,
  published boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. COMMENTS
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  news_id uuid references public.news(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

alter table public.profiles enable row level security;
alter table public.sports enable row level security;
alter table public.news enable row level security;
alter table public.comments enable row level security;

-- PROFILES
create policy "Profiles visibles para todos" on public.profiles for select using (true);
create policy "Usuario puede actualizar su propio perfil" on public.profiles for update using (auth.uid() = id);

-- SPORTS
create policy "Sports visibles para todos" on public.sports for select using (true);

-- NEWS
create policy "Noticias publicadas visibles para todos" on public.news for select using (published = true);
create policy "Admins ven todas las noticias" on public.news for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Solo admins pueden insertar noticias" on public.news for insert with check (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Solo admins pueden actualizar noticias" on public.news for update using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Solo admins pueden eliminar noticias" on public.news for delete using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- COMMENTS
create policy "Comentarios visibles para todos" on public.comments for select using (true);
create policy "Usuarios autenticados pueden comentar" on public.comments for insert with check (auth.uid() = user_id);
create policy "Usuario puede eliminar su propio comentario" on public.comments for delete using (auth.uid() = user_id);

-- ============================================
-- STORAGE — Bucket para imágenes y videos
-- ============================================
-- Ejecutar en Supabase Dashboard > Storage > New bucket: "media" (public)
-- O con este SQL:
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "Media pública para lectura" on storage.objects for select using (bucket_id = 'media');
create policy "Admins pueden subir media" on storage.objects for insert with check (
  bucket_id = 'media' and
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- ============================================
-- HACER ADMIN A UN USUARIO
-- (Reemplazar el email con el del administrador)
-- ============================================
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'admin@tuclub.com');

-- ============================================
-- MIGRACIÓN V2: columnas categoria y subcategoria en news
-- Ejecutar en el SQL Editor de Supabase
-- ============================================

ALTER TABLE public.news
  ADD COLUMN IF NOT EXISTS categoria text,
  ADD COLUMN IF NOT EXISTS subcategoria text;

-- Índices para filtrado eficiente
CREATE INDEX IF NOT EXISTS idx_news_categoria ON public.news(categoria);
CREATE INDEX IF NOT EXISTS idx_news_subcategoria ON public.news(subcategoria, categoria);

-- Backfill: poblar desde relación existente con sports
UPDATE public.news n
SET
  categoria = s.slug,
  subcategoria = s.subcategory
FROM public.sports s
WHERE n.sport_id = s.id;
