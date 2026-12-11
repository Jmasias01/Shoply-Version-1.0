-- Migración: función RPC para que un usuario autenticado pueda eliminar
-- permanentemente su propia cuenta y todos sus datos (profiles, shopping_trips, trip_items)
-- mediante los ON DELETE CASCADE ya definidos en el esquema.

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
