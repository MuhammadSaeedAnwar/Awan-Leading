-- Never derive permissions from user-controlled signup metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (new.id, new.raw_user_meta_data->>'full_name',
          new.raw_user_meta_data->>'phone', 'customer');
  return new;
end;
$$;

-- Make the intended Data API access explicit on new Supabase projects.
grant select, update on public.profiles to authenticated;
revoke insert, delete on public.profiles from anon, authenticated;
revoke all on public.profiles from anon;
