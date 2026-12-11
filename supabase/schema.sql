create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre_usuario text not null
);

create table if not exists public.shopping_trips (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,

  tienda text not null check (char_length(trim(tienda)) between 1 and 60),
  limite_gasto numeric(8, 2) check (limite_gasto is null or (limite_gasto > 0 and limite_gasto <= 99999.99)),

  fecha date not null default (now() at time zone 'America/Lima')::date,

  estado text not null default 'en_curso' check (estado in ('en_curso', 'finalizado')),
  iniciado_en timestamptz not null default now(),
  finalizado_en timestamptz,

  constraint finalizado_en_coherente check (
    (estado = 'en_curso' and finalizado_en is null)
    or (estado = 'finalizado' and finalizado_en is not null)
  )
);

create unique index if not exists una_compra_en_curso_por_usuario
  on public.shopping_trips (user_id)
  where estado = 'en_curso';

create index if not exists compras_por_usuario_y_fecha
  on public.shopping_trips (user_id, estado, fecha desc);

create table if not exists public.trip_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.shopping_trips (id) on delete cascade,

  nombre text not null check (char_length(nombre) between 1 and 60),
  cantidad int not null default 1 check (cantidad between 1 and 99),
  precio_unitario numeric(6, 2) not null check (precio_unitario > 0 and precio_unitario <= 9999.99),

  origen text not null default 'manual' check (origen in ('etiqueta', 'manual')),

  creado_en timestamptz not null default now()
);

create index if not exists productos_por_compra
  on public.trip_items (trip_id, creado_en desc);

create table if not exists public.products (
  codigo_barras text primary key check (char_length(trim(codigo_barras)) between 4 and 32),
  nombre text not null check (char_length(trim(nombre)) between 1 and 60),
  precio_referencia numeric(6, 2) not null check (precio_referencia > 0 and precio_referencia <= 9999.99),
  actualizado_en timestamptz not null default now()
);

create table if not exists public.product_prices (
  codigo_barras text not null references public.products (codigo_barras) on delete cascade,
  tienda text not null check (char_length(trim(tienda)) between 1 and 60),
  precio numeric(6, 2) not null check (precio > 0 and precio <= 9999.99),
  actualizado_en timestamptz not null default now(),
  primary key (codigo_barras, tienda)
);

alter table public.profiles enable row level security;
alter table public.shopping_trips enable row level security;
alter table public.trip_items enable row level security;
alter table public.products enable row level security;
alter table public.product_prices enable row level security;

drop policy if exists "Ver mi perfil" on public.profiles;
create policy "Ver mi perfil" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Gestionar mis compras" on public.shopping_trips;
create policy "Gestionar mis compras" on public.shopping_trips
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Gestionar productos de mis compras" on public.trip_items;
create policy "Gestionar productos de mis compras" on public.trip_items
  for all to authenticated
  using (
    exists (
      select 1 from public.shopping_trips compra
      where compra.id = trip_items.trip_id
        and compra.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.shopping_trips compra
      where compra.id = trip_items.trip_id
        and compra.user_id = (select auth.uid())
    )
  );

drop policy if exists "Ver catalogo de productos" on public.products;
create policy "Ver catalogo de productos" on public.products
  for select to authenticated
  using (true);

drop policy if exists "Ver precios por tienda" on public.product_prices;
create policy "Ver precios por tienda" on public.product_prices
  for select to authenticated
  using (true);

insert into public.products (codigo_barras, nombre, precio_referencia)
values ('7750151008662', 'Leche Laive Sin Lactosa Caja 946 mL', 5.90)
on conflict (codigo_barras) do update
set nombre = excluded.nombre,
    precio_referencia = excluded.precio_referencia,
    actualizado_en = now();

create or replace function public.crear_perfil_de_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nombre_usuario)
  values (
    new.id,

    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'nombre_usuario'), ''),
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil_de_usuario();

create or replace function public.eliminar_mi_cuenta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  usuario_id uuid := auth.uid();
begin
  if usuario_id is null then
    raise exception 'No autenticado';
  end if;

  delete from auth.users where id = usuario_id;
end;
$$;

revoke all on function public.eliminar_mi_cuenta() from public;
grant execute on function public.eliminar_mi_cuenta() to authenticated;

create extension if not exists pg_cron;

select cron.schedule(
  'borrado-anual-compras',
  '0 5 1 1 *',
  $$
    delete from public.shopping_trips
    where estado = 'finalizado'
      and fecha < date_trunc('year', now() at time zone 'America/Lima')::date;
  $$
);
