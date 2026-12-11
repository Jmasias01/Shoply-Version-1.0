-- Migración para bases de datos existentes en Supabase:
-- 1. Agrega límite de gasto opcional a shopping_trips
-- 2. Crea el catálogo de productos por código de barras y precios opcionales por tienda
-- 3. Inserta el primer producto de prueba (Leche Laive Sin Lactosa Caja 946 mL - precio Plaza Vea)

alter table public.shopping_trips
  add column if not exists limite_gasto numeric(8, 2)
  check (limite_gasto is null or (limite_gasto > 0 and limite_gasto <= 99999.99));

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

alter table public.products enable row level security;
alter table public.product_prices enable row level security;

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