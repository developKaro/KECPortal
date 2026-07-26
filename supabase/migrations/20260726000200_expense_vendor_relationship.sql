-- Restore the PostgREST relationship used by the expense ledger.
-- The legacy vendor_id column predates its foreign-key metadata.

do $$
begin
    if not exists (
        select 1
        from pg_constraint
        where conname = 'expenses_vendor_id_fkey'
          and conrelid = 'public.expenses'::regclass
    ) then
        alter table public.expenses
            add constraint expenses_vendor_id_fkey
            foreign key (vendor_id)
            references public.vendors(id)
            on delete restrict
            not valid;

        alter table public.expenses
            validate constraint expenses_vendor_id_fkey;
    end if;
end
$$;

create index if not exists expenses_vendor_idx
    on public.expenses (vendor_id)
    where vendor_id is not null;
