-- Close the two legacy staff-history findings discovered after the main migration.

create or replace function public.sync_staff_current_salary()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
    update public.staff
    set current_salary = new.new_salary
    where id = new.staff_id;
    return new;
end;
$$;

alter table public.staff_salary_history enable row level security;

drop policy if exists staff_salary_history_select on public.staff_salary_history;
create policy staff_salary_history_select
on public.staff_salary_history for select to authenticated
using (private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[]));

drop policy if exists staff_salary_history_insert on public.staff_salary_history;
create policy staff_salary_history_insert
on public.staff_salary_history for insert to authenticated
with check (private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[]));

revoke all on public.staff_salary_history from anon;
grant select, insert on public.staff_salary_history to authenticated;

drop trigger if exists staff_salary_history_prevent_delete on public.staff_salary_history;
create trigger staff_salary_history_prevent_delete
before delete on public.staff_salary_history
for each row execute function private.prevent_hard_delete();

