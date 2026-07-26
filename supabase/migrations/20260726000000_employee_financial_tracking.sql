-- Employee management and financial tracking for Khushi Event Creations.
-- This migration is intentionally idempotent so it can be reapplied safely.

create extension if not exists pgcrypto;
create schema if not exists private;

create table if not exists public.portal_members (
    auth_user_id uuid primary key references auth.users(id) on delete restrict,
    role text not null default 'Viewer'
        check (role in ('Admin', 'Manager', 'Finance', 'Viewer')),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- Bootstrap the sole pre-existing Auth account as the initial administrator.
-- No account is auto-promoted once more than one Auth account exists.
insert into public.portal_members (auth_user_id, role)
select id, 'Admin'
from auth.users
where (select count(*) from auth.users) = 1
on conflict (auth_user_id) do nothing;

create sequence if not exists public.employee_code_seq start with 1;

create table if not exists public.employees (
    id uuid primary key default gen_random_uuid(),
    employee_code text not null unique default (
        'EMP-' || to_char(current_date, 'YYYY') || '-' ||
        lpad(nextval('public.employee_code_seq')::text, 5, '0')
    ),
    auth_user_id uuid unique references auth.users(id) on delete set null,
    full_name text not null,
    date_of_birth date,
    gender text check (gender is null or gender in ('Female', 'Male', 'Non-binary', 'Prefer not to say', 'Other')),
    phone text,
    alternate_phone text,
    email text,
    address text,
    city text,
    state text,
    pincode text,
    department text,
    designation text,
    employment_type text not null default 'Permanent'
        check (employment_type in ('Permanent', 'Contract', 'Freelance', 'Intern', 'Part-time')),
    join_date date,
    reporting_manager_id uuid references public.employees(id) on delete set null,
    current_salary numeric(14,2) not null default 0 check (current_salary >= 0),
    salary_frequency text not null default 'Monthly'
        check (salary_frequency in ('Monthly', 'Daily', 'Per Event', 'Hourly')),
    bank_account_name text,
    bank_account_number text,
    bank_name text,
    bank_ifsc text,
    upi_id text,
    aadhaar_number text,
    pan_number text,
    photo_path text,
    status text not null default 'Active'
        check (status in ('Active', 'Inactive', 'On Leave', 'Exited')),
    exit_date date,
    exit_reason text,
    final_settlement_amount numeric(14,2) not null default 0 check (final_settlement_amount >= 0),
    pending_salary numeric(14,2) not null default 0 check (pending_salary >= 0),
    pending_incentives numeric(14,2) not null default 0 check (pending_incentives >= 0),
    total_events integer not null default 0 check (total_events >= 0),
    active_events integer not null default 0 check (active_events >= 0),
    completed_events integer not null default 0 check (completed_events >= 0),
    total_hours_worked numeric(12,2) not null default 0 check (total_hours_worked >= 0),
    average_rating numeric(4,2) not null default 0 check (average_rating between 0 and 5),
    total_incentives_earned numeric(14,2) not null default 0 check (total_incentives_earned >= 0),
    total_incentives_paid numeric(14,2) not null default 0 check (total_incentives_paid >= 0),
    total_payments numeric(14,2) not null default 0 check (total_payments >= 0),
    pending_payments numeric(14,2) not null default 0 check (pending_payments >= 0),
    notes text,
    is_active boolean not null default true,
    deleted_at timestamptz,
    deleted_by uuid references auth.users(id) on delete set null,
    created_by uuid references auth.users(id) on delete set null,
    updated_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    check (
        (status not in ('Inactive', 'Exited'))
        or exit_date is not null
        or is_active = false
    )
);

create unique index if not exists employees_phone_unique
    on public.employees (lower(phone)) where phone is not null and deleted_at is null;
create unique index if not exists employees_email_unique
    on public.employees (lower(email)) where email is not null and deleted_at is null;
create index if not exists employees_department_idx on public.employees (department);
create index if not exists employees_status_idx on public.employees (status, is_active);
create index if not exists employees_manager_idx on public.employees (reporting_manager_id);
create index if not exists employees_auth_user_idx on public.employees (auth_user_id);
create index if not exists employees_deleted_at_idx on public.employees (deleted_at);

create table if not exists public.employee_salary_history (
    id uuid primary key default gen_random_uuid(),
    employee_id uuid not null references public.employees(id) on delete restrict,
    previous_salary numeric(14,2) not null default 0 check (previous_salary >= 0),
    new_salary numeric(14,2) not null check (new_salary >= 0),
    effective_date date not null default current_date,
    reason text not null,
    updated_by uuid references auth.users(id) on delete set null,
    deleted_at timestamptz,
    deleted_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now()
);
create index if not exists employee_salary_history_employee_idx
    on public.employee_salary_history (employee_id, effective_date desc);

create table if not exists public.employee_event_assignments (
    id uuid primary key default gen_random_uuid(),
    employee_id uuid not null references public.employees(id) on delete restrict,
    event_id uuid not null references public.events(id) on delete restrict,
    assignment_type text not null check (assignment_type in ('Manager', 'Staff')),
    role text not null,
    assigned_date timestamptz not null default now(),
    relieved_date timestamptz,
    status text not null default 'Assigned'
        check (status in ('Assigned', 'Confirmed', 'In Progress', 'Completed', 'Relieved', 'Cancelled')),
    hours_worked numeric(10,2) not null default 0 check (hours_worked >= 0),
    attendance_status text not null default 'Pending'
        check (attendance_status in ('Pending', 'Assigned', 'Present', 'Absent', 'Partial', 'Completed', 'Cancelled')),
    performance_rating numeric(3,2) check (performance_rating is null or performance_rating between 1 and 5),
    incentive_eligible boolean not null default true,
    incentive_rate numeric(7,4) not null default 0 check (incentive_rate between 0 and 100),
    incentive_amount numeric(14,2) not null default 0 check (incentive_amount >= 0),
    payment_amount numeric(14,2) not null default 0 check (payment_amount >= 0),
    payment_status text not null default 'Pending'
        check (payment_status in ('Pending', 'Partially Paid', 'Paid', 'Cancelled')),
    notes text,
    deleted_at timestamptz,
    deleted_by uuid references auth.users(id) on delete set null,
    created_by uuid references auth.users(id) on delete set null,
    updated_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create index if not exists employee_event_assignments_employee_idx
    on public.employee_event_assignments (employee_id, assigned_date desc);
create index if not exists employee_event_assignments_event_idx
    on public.employee_event_assignments (event_id, assignment_type, status);
create unique index if not exists one_active_event_manager_idx
    on public.employee_event_assignments (event_id)
    where assignment_type = 'Manager'
      and status in ('Assigned', 'Confirmed', 'In Progress')
      and deleted_at is null;
create unique index if not exists active_employee_event_assignment_idx
    on public.employee_event_assignments (event_id, employee_id, assignment_type)
    where status in ('Assigned', 'Confirmed', 'In Progress') and deleted_at is null;

create table if not exists public.employee_payments (
    id uuid primary key default gen_random_uuid(),
    employee_id uuid not null references public.employees(id) on delete restrict,
    assignment_id uuid references public.employee_event_assignments(id) on delete restrict,
    event_id uuid references public.events(id) on delete restrict,
    payment_date date not null default current_date,
    pay_period_from date,
    pay_period_to date,
    amount numeric(14,2) not null check (amount > 0),
    payment_type text not null default 'Salary'
        check (payment_type in ('Salary', 'Advance', 'Settlement', 'Reimbursement', 'Incentive')),
    payment_method text check (payment_method is null or payment_method in ('Cash', 'Bank Transfer', 'Cheque', 'Card', 'UPI', 'Other')),
    reference_number text,
    payment_status text not null default 'Pending'
        check (payment_status in ('Pending', 'Processing', 'Approved', 'Paid', 'Completed', 'Failed', 'Cancelled', 'Reversed')),
    notes text,
    deleted_at timestamptz,
    deleted_by uuid references auth.users(id) on delete set null,
    created_by uuid references auth.users(id) on delete set null,
    updated_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    check (pay_period_to is null or pay_period_from is null or pay_period_to >= pay_period_from)
);
create index if not exists employee_payments_employee_idx
    on public.employee_payments (employee_id, payment_date desc);
create index if not exists employee_payments_event_idx on public.employee_payments (event_id);
create index if not exists employee_payments_status_idx on public.employee_payments (payment_status);

create table if not exists public.employee_incentives (
    id uuid primary key default gen_random_uuid(),
    employee_id uuid not null references public.employees(id) on delete restrict,
    assignment_id uuid references public.employee_event_assignments(id) on delete restrict,
    event_id uuid references public.events(id) on delete restrict,
    incentive_type text not null
        check (incentive_type in ('Manager', 'Staff', 'Monthly', 'Yearly', 'Other')),
    period_month smallint check (period_month is null or period_month between 1 and 12),
    period_year smallint check (period_year is null or period_year between 2000 and 2200),
    base_amount numeric(14,2) not null default 0 check (base_amount >= 0),
    rate numeric(7,4) not null default 0 check (rate between 0 and 100),
    amount numeric(14,2) not null default 0 check (amount >= 0),
    status text not null default 'Pending'
        check (status in ('Pending', 'Approved', 'Paid', 'Rejected', 'Cancelled', 'Ineligible')),
    eligible_at timestamptz not null default now(),
    approved_at timestamptz,
    paid_at timestamptz,
    payment_id uuid references public.employee_payments(id) on delete restrict,
    notes text,
    deleted_at timestamptz,
    deleted_by uuid references auth.users(id) on delete set null,
    created_by uuid references auth.users(id) on delete set null,
    updated_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create unique index if not exists employee_incentives_assignment_type_unique
    on public.employee_incentives (assignment_id, incentive_type)
    where assignment_id is not null and deleted_at is null;
create index if not exists employee_incentives_employee_idx
    on public.employee_incentives (employee_id, status, eligible_at desc);
create index if not exists employee_incentives_period_idx
    on public.employee_incentives (period_year, period_month);

create table if not exists public.employee_documents (
    id uuid primary key default gen_random_uuid(),
    employee_id uuid not null references public.employees(id) on delete restrict,
    document_type text not null default 'Other'
        check (document_type in ('Aadhaar', 'PAN', 'Resume', 'Offer Letter', 'Photo', 'Agreement', 'Other')),
    document_name text not null,
    file_name text not null,
    file_path text not null,
    file_size bigint check (file_size is null or file_size >= 0),
    mime_type text,
    is_verified boolean not null default false,
    verified_by uuid references auth.users(id) on delete set null,
    verified_at timestamptz,
    deleted_at timestamptz,
    deleted_by uuid references auth.users(id) on delete set null,
    uploaded_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create index if not exists employee_documents_employee_idx
    on public.employee_documents (employee_id, document_type, created_at desc);

create table if not exists public.employee_activity_logs (
    id uuid primary key default gen_random_uuid(),
    employee_id uuid not null references public.employees(id) on delete restrict,
    activity_type text not null,
    entity_type text,
    entity_id uuid,
    summary text not null,
    details jsonb not null default '{}'::jsonb,
    performed_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now()
);
create index if not exists employee_activity_logs_employee_idx
    on public.employee_activity_logs (employee_id, created_at desc);
create index if not exists employee_activity_logs_entity_idx
    on public.employee_activity_logs (entity_type, entity_id);

-- Extend the existing finance schema. All additions are nullable or defaulted for compatibility.
alter table public.expenses add column if not exists customer_id uuid;
alter table public.expenses add column if not exists employee_id uuid;
alter table public.expenses add column if not exists investor_id uuid;
alter table public.expenses add column if not exists receipt_path text;
alter table public.expenses add column if not exists receipt_url text;
alter table public.expenses add column if not exists receipt_name text;
alter table public.expenses add column if not exists receipt_mime_type text;
alter table public.expenses add column if not exists receipt_size bigint;
alter table public.expenses add column if not exists approval_status text not null default 'Pending';
alter table public.expenses add column if not exists approved_by uuid;
alter table public.expenses add column if not exists approved_at timestamptz;
alter table public.expenses add column if not exists rejected_reason text;
alter table public.expenses add column if not exists payment_transaction_id uuid;
alter table public.expenses add column if not exists deleted_at timestamptz;
alter table public.expenses add column if not exists deleted_by uuid;

alter table public.payment_transactions add column if not exists event_id uuid;
alter table public.payment_transactions add column if not exists customer_id uuid;
alter table public.payment_transactions add column if not exists employee_id uuid;
alter table public.payment_transactions add column if not exists vendor_id uuid;
alter table public.payment_transactions add column if not exists investor_id uuid;
alter table public.payment_transactions add column if not exists expense_id uuid;
alter table public.payment_transactions add column if not exists category text;
alter table public.payment_transactions add column if not exists deleted_at timestamptz;
alter table public.payment_transactions add column if not exists deleted_by uuid;

do $$
begin
    if not exists (select 1 from pg_constraint where conname = 'expenses_customer_id_fkey') then
        alter table public.expenses add constraint expenses_customer_id_fkey
            foreign key (customer_id) references public.customers(id) on delete restrict;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'expenses_employee_id_fkey') then
        alter table public.expenses add constraint expenses_employee_id_fkey
            foreign key (employee_id) references public.employees(id) on delete restrict;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'expenses_investor_id_fkey') then
        alter table public.expenses add constraint expenses_investor_id_fkey
            foreign key (investor_id) references public.investors(id) on delete restrict;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'expenses_approved_by_fkey') then
        alter table public.expenses add constraint expenses_approved_by_fkey
            foreign key (approved_by) references auth.users(id) on delete set null;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'expenses_deleted_by_fkey') then
        alter table public.expenses add constraint expenses_deleted_by_fkey
            foreign key (deleted_by) references auth.users(id) on delete set null;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'expenses_approval_status_check') then
        alter table public.expenses add constraint expenses_approval_status_check
            check (approval_status in ('Pending', 'Under Review', 'Approved', 'Rejected')) not valid;
        alter table public.expenses validate constraint expenses_approval_status_check;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'payment_transactions_event_id_fkey') then
        alter table public.payment_transactions add constraint payment_transactions_event_id_fkey
            foreign key (event_id) references public.events(id) on delete restrict;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'payment_transactions_customer_id_fkey') then
        alter table public.payment_transactions add constraint payment_transactions_customer_id_fkey
            foreign key (customer_id) references public.customers(id) on delete restrict;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'payment_transactions_employee_id_fkey') then
        alter table public.payment_transactions add constraint payment_transactions_employee_id_fkey
            foreign key (employee_id) references public.employees(id) on delete restrict;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'payment_transactions_vendor_id_fkey') then
        alter table public.payment_transactions add constraint payment_transactions_vendor_id_fkey
            foreign key (vendor_id) references public.vendors(id) on delete restrict;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'payment_transactions_investor_id_fkey') then
        alter table public.payment_transactions add constraint payment_transactions_investor_id_fkey
            foreign key (investor_id) references public.investors(id) on delete restrict;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'payment_transactions_expense_id_fkey') then
        alter table public.payment_transactions add constraint payment_transactions_expense_id_fkey
            foreign key (expense_id) references public.expenses(id) on delete restrict;
    end if;
    if not exists (select 1 from pg_constraint where conname = 'payment_transactions_deleted_by_fkey') then
        alter table public.payment_transactions add constraint payment_transactions_deleted_by_fkey
            foreign key (deleted_by) references auth.users(id) on delete set null;
    end if;
end $$;

alter table public.payment_transactions drop constraint if exists payment_transactions_transaction_type_check;
alter table public.payment_transactions add constraint payment_transactions_transaction_type_check
    check (transaction_type in (
        'Customer Payment', 'Vendor Payment', 'Staff Payment', 'Investor Payment',
        'Refund', 'Interest Payout', 'Bonus Payout', 'Withdrawal',
        'Salary Payment', 'Incentive Payment', 'Operational Expense', 'Investor Settlement'
    )) not valid;
alter table public.payment_transactions validate constraint payment_transactions_transaction_type_check;

create index if not exists expenses_customer_idx on public.expenses (customer_id);
create index if not exists expenses_employee_idx on public.expenses (employee_id);
create index if not exists expenses_investor_idx on public.expenses (investor_id);
create index if not exists expenses_approval_idx on public.expenses (approval_status, expense_status);
create index if not exists expenses_deleted_idx on public.expenses (deleted_at);
create index if not exists payment_transactions_event_idx on public.payment_transactions (event_id);
create index if not exists payment_transactions_customer_idx on public.payment_transactions (customer_id);
create index if not exists payment_transactions_employee_idx on public.payment_transactions (employee_id);
create index if not exists payment_transactions_vendor_idx on public.payment_transactions (vendor_id);
create index if not exists payment_transactions_investor_idx on public.payment_transactions (investor_id);
create index if not exists payment_transactions_date_idx on public.payment_transactions (transaction_date, status);
create unique index if not exists payment_transactions_reference_unique
    on public.payment_transactions (reference_table, reference_id)
    where reference_id is not null and deleted_at is null;

-- Canonical operational categories requested by the finance brief.
insert into public.expense_categories
    (category_code, category_name, category_type, description, is_active)
values
    ('OFFICE', 'Office', 'Administrative', 'Office and administrative operating costs', true),
    ('MARKETING', 'Marketing', 'Marketing', 'Marketing campaigns and promotions', true),
    ('FUEL', 'Fuel', 'Logistics', 'Fuel and petrol costs', true),
    ('EQUIPMENT', 'Equipment', 'Other', 'Equipment purchase, hire, and maintenance', true),
    ('TRAVEL', 'Travel', 'Logistics', 'Employee and event travel', true),
    ('CATERING', 'Catering', 'Catering', 'Food and catering expenses', true),
    ('PRINTING', 'Printing', 'Administrative', 'Printing and stationery', true),
    ('SALARY', 'Salary', 'Staff', 'Employee salary expense', true),
    ('INCENTIVE', 'Incentive', 'Staff', 'Employee incentive expense', true),
    ('CUSTOMER_REFUND', 'Customer Refund', 'Other', 'Customer refund expense', true),
    ('INVESTOR_SETTLEMENT', 'Investor Settlement', 'Other', 'Investor interest and settlement', true)
on conflict (category_code) do update
set category_name = excluded.category_name,
    category_type = excluded.category_type,
    description = excluded.description,
    is_active = true;

-- Preserve any records from the legacy staff model without changing their IDs.
insert into public.employees (
    id, employee_code, full_name, phone, alternate_phone, email, address, city, state,
    employment_type, join_date, current_salary, bank_account_name, bank_account_number,
    bank_ifsc, status, exit_date, exit_reason, final_settlement_amount, notes,
    is_active, created_at, updated_at
)
select
    s.id,
    s.staff_code,
    s.full_name,
    s.mobile,
    s.alternate_mobile,
    s.email,
    s.address_line1,
    s.city,
    s.state,
    case
        when s.employment_type in ('Permanent', 'Contract', 'Freelance', 'Intern', 'Part-time')
            then s.employment_type
        when s.employment_type = 'Full-time' then 'Permanent'
        else 'Freelance'
    end,
    s.date_of_joining,
    coalesce(s.current_salary, 0),
    s.bank_account_name,
    s.bank_account_number,
    s.bank_ifsc,
    case when s.status = 'Active' then 'Active' else 'Inactive' end,
    s.exit_date,
    s.exit_reason,
    coalesce(s.final_settlement_amount, 0),
    s.notes,
    s.status = 'Active',
    coalesce(s.created_at, now()),
    coalesce(s.updated_at, now())
from public.staff s
on conflict (id) do nothing;

insert into public.employee_salary_history
    (id, employee_id, previous_salary, new_salary, effective_date, reason, updated_by, created_at)
select
    h.id, h.staff_id, coalesce(h.previous_salary, 0), h.new_salary,
    h.effective_date, coalesce(h.reason, 'Migrated salary revision'), h.updated_by, h.created_at
from public.staff_salary_history h
where exists (select 1 from public.employees e where e.id = h.staff_id)
on conflict (id) do nothing;

create or replace function private.has_portal_role(required_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select (select auth.uid()) is not null
       and exists (
            select 1
            from public.portal_members member
            where member.auth_user_id = (select auth.uid())
              and member.is_active
              and member.role = any(required_roles)
       );
$$;

create or replace function private.can_access_employee(target_employee_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select (select auth.uid()) is not null
       and (
            private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[])
            or exists (
                select 1
                from public.employees employee
                where employee.id = target_employee_id
                  and employee.auth_user_id = (select auth.uid())
                  and employee.is_active
                  and employee.deleted_at is null
            )
       );
$$;

revoke all on function private.has_portal_role(text[]) from public, anon;
revoke all on function private.can_access_employee(uuid) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.has_portal_role(text[]) to authenticated;
grant execute on function private.can_access_employee(uuid) to authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
    new.updated_at := now();
    new.updated_by := coalesce(new.updated_by, (select auth.uid()));
    return new;
end;
$$;

create or replace function private.set_updated_at_without_user()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
    new.updated_at := now();
    return new;
end;
$$;

create or replace function private.prevent_hard_delete()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
    raise exception 'Historical records cannot be permanently deleted. Set deleted_at instead.';
end;
$$;

create or replace function private.capture_employee_salary_history()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
    effective_on date;
    revision_reason text;
begin
    if old.current_salary is distinct from new.current_salary then
        effective_on := coalesce(nullif(current_setting('app.salary_effective_date', true), '')::date, current_date);
        revision_reason := coalesce(nullif(current_setting('app.salary_reason', true), ''), 'Salary revised');

        insert into public.employee_salary_history (
            employee_id, previous_salary, new_salary, effective_date, reason, updated_by
        ) values (
            new.id, old.current_salary, new.current_salary, effective_on, revision_reason,
            coalesce(new.updated_by, (select auth.uid()))
        );
    end if;
    return new;
end;
$$;

create or replace function public.revise_employee_salary(
    p_employee_id uuid,
    p_new_salary numeric,
    p_effective_date date,
    p_reason text
)
returns public.employees
language plpgsql
security invoker
set search_path = ''
as $$
declare
    changed_employee public.employees;
begin
    if not private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[]) then
        raise exception 'Not authorized to revise employee salary';
    end if;
    if p_new_salary < 0 then
        raise exception 'Salary cannot be negative';
    end if;
    if nullif(trim(p_reason), '') is null then
        raise exception 'A salary revision reason is required';
    end if;

    perform set_config('app.salary_effective_date', coalesce(p_effective_date, current_date)::text, true);
    perform set_config('app.salary_reason', trim(p_reason), true);

    update public.employees
    set current_salary = p_new_salary,
        updated_by = (select auth.uid()),
        updated_at = now()
    where id = p_employee_id and deleted_at is null
    returning * into changed_employee;

    if changed_employee.id is null then
        raise exception 'Employee not found';
    end if;
    return changed_employee;
end;
$$;

revoke all on function public.revise_employee_salary(uuid, numeric, date, text) from public, anon;
grant execute on function public.revise_employee_salary(uuid, numeric, date, text) to authenticated;

create or replace function private.refresh_employee_statistics(target_employee_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
    update public.employees employee
    set total_events = stats.total_events,
        active_events = stats.active_events,
        completed_events = stats.completed_events,
        total_hours_worked = stats.total_hours,
        average_rating = stats.average_rating,
        total_incentives_earned = stats.incentives_earned,
        total_incentives_paid = stats.incentives_paid,
        total_payments = stats.payments_completed,
        pending_payments = greatest(
            employee.pending_salary + employee.pending_incentives
            + stats.assignment_value - stats.payments_completed,
            0
        ),
        updated_at = now()
    from (
        select
            target_employee_id as employee_id,
            (select count(distinct a.event_id)::integer
             from public.employee_event_assignments a
             where a.employee_id = target_employee_id and a.deleted_at is null and a.status <> 'Cancelled') as total_events,
            (select count(distinct a.event_id)::integer
             from public.employee_event_assignments a
             join public.events ev on ev.id = a.event_id
             where a.employee_id = target_employee_id and a.deleted_at is null
               and a.status in ('Assigned', 'Confirmed', 'In Progress')
               and ev.status not in ('Completed', 'Closed', 'Cancelled')) as active_events,
            (select count(distinct a.event_id)::integer
             from public.employee_event_assignments a
             join public.events ev on ev.id = a.event_id
             where a.employee_id = target_employee_id and a.deleted_at is null
               and a.status <> 'Cancelled' and ev.status in ('Completed', 'Closed')) as completed_events,
            coalesce((select sum(a.hours_worked) from public.employee_event_assignments a
                      where a.employee_id = target_employee_id and a.deleted_at is null), 0) as total_hours,
            coalesce((select avg(a.performance_rating) from public.employee_event_assignments a
                      where a.employee_id = target_employee_id and a.deleted_at is null
                        and a.performance_rating is not null), 0) as average_rating,
            coalesce((select sum(i.amount) from public.employee_incentives i
                      where i.employee_id = target_employee_id and i.deleted_at is null
                        and i.status in ('Pending', 'Approved', 'Paid')), 0) as incentives_earned,
            coalesce((select sum(i.amount) from public.employee_incentives i
                      where i.employee_id = target_employee_id and i.deleted_at is null
                        and i.status = 'Paid'), 0) as incentives_paid,
            coalesce((select sum(p.amount) from public.employee_payments p
                      where p.employee_id = target_employee_id and p.deleted_at is null
                        and p.payment_status in ('Paid', 'Completed')), 0) as payments_completed,
            coalesce((select sum(a.payment_amount) from public.employee_event_assignments a
                      where a.employee_id = target_employee_id and a.deleted_at is null
                        and a.payment_status <> 'Cancelled'), 0) as assignment_value
    ) stats
    where employee.id = stats.employee_id;
end;
$$;

create or replace function private.refresh_employee_statistics_trigger()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
    perform private.refresh_employee_statistics(coalesce(new.employee_id, old.employee_id));
    if tg_op = 'UPDATE' and old.employee_id is distinct from new.employee_id then
        perform private.refresh_employee_statistics(old.employee_id);
    end if;
    return coalesce(new, old);
end;
$$;

create or replace function private.sync_assignment_incentive()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
    calculated_amount numeric(14,2);
    event_day date;
begin
    select coalesce(ev.event_date, new.assigned_date::date)
    into event_day
    from public.events ev
    where ev.id = new.event_id;

    calculated_amount := case
        when new.incentive_amount > 0 then new.incentive_amount
        else round(new.payment_amount * new.incentive_rate / 100.0, 2)
    end;

    if new.incentive_eligible and new.status <> 'Cancelled' then
        insert into public.employee_incentives (
            employee_id, assignment_id, event_id, incentive_type,
            period_month, period_year, base_amount, rate, amount, status,
            eligible_at, created_by, updated_by
        ) values (
            new.employee_id, new.id, new.event_id, new.assignment_type,
            extract(month from event_day)::smallint,
            extract(year from event_day)::smallint,
            new.payment_amount, new.incentive_rate, calculated_amount,
            case when calculated_amount > 0 then 'Pending' else 'Ineligible' end,
            new.assigned_date, new.created_by, new.updated_by
        )
        on conflict (assignment_id, incentive_type)
            where assignment_id is not null and deleted_at is null
        do update set
            employee_id = excluded.employee_id,
            event_id = excluded.event_id,
            period_month = excluded.period_month,
            period_year = excluded.period_year,
            base_amount = excluded.base_amount,
            rate = excluded.rate,
            amount = excluded.amount,
            status = case
                when public.employee_incentives.status = 'Paid' then 'Paid'
                else excluded.status
            end,
            updated_by = excluded.updated_by,
            updated_at = now();
    else
        update public.employee_incentives
        set status = 'Ineligible', updated_by = new.updated_by, updated_at = now()
        where assignment_id = new.id and status <> 'Paid' and deleted_at is null;
    end if;
    return new;
end;
$$;

create or replace function private.log_employee_activity()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
    target_employee_id uuid;
    target_id uuid;
begin
    if tg_table_name = 'employees' then
        target_employee_id := coalesce(new.id, old.id);
    else
        target_employee_id := coalesce(new.employee_id, old.employee_id);
    end if;
    target_id := coalesce(new.id, old.id);

    if target_employee_id is not null then
        insert into public.employee_activity_logs (
            employee_id, activity_type, entity_type, entity_id, summary, details, performed_by
        ) values (
            target_employee_id,
            initcap(lower(tg_op)),
            tg_table_name,
            target_id,
            initcap(replace(tg_table_name, '_', ' ')) || ' ' || lower(tg_op),
            jsonb_build_object('table', tg_table_name, 'operation', tg_op),
            (select auth.uid())
        );
    end if;
    return coalesce(new, old);
end;
$$;

create or replace function private.sync_employee_payment_transaction()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
    if new.deleted_at is null and new.payment_status in ('Processing', 'Approved', 'Paid', 'Completed') then
        insert into public.payment_transactions (
            transaction_code, transaction_type, reference_table, reference_id,
            amount, direction, transaction_date, reference_number, status,
            remarks, employee_id, event_id, category, created_by
        ) values (
            'TXN-' || to_char(new.payment_date, 'YYYYMMDD') || '-' || upper(substr(replace(new.id::text, '-', ''), 1, 8)),
            case when new.payment_type = 'Incentive' then 'Incentive Payment' else 'Salary Payment' end,
            'employee_payments', new.id, new.amount, 'Outflow', new.payment_date,
            new.reference_number,
            case when new.payment_status in ('Paid', 'Completed') then 'Completed' else 'Pending' end,
            new.notes, new.employee_id, new.event_id, new.payment_type, new.created_by
        )
        on conflict (reference_table, reference_id)
            where reference_id is not null and deleted_at is null
        do update set
            amount = excluded.amount,
            transaction_date = excluded.transaction_date,
            reference_number = excluded.reference_number,
            status = excluded.status,
            remarks = excluded.remarks,
            employee_id = excluded.employee_id,
            event_id = excluded.event_id,
            category = excluded.category,
            updated_at = now();
    elsif new.payment_status in ('Failed', 'Cancelled', 'Reversed') or new.deleted_at is not null then
        update public.payment_transactions
        set status = case when new.payment_status in ('Cancelled', 'Reversed') then 'Reversed' else 'Failed' end,
            deleted_at = case when new.deleted_at is not null then coalesce(deleted_at, now()) else deleted_at end,
            updated_at = now()
        where reference_table = 'employee_payments' and reference_id = new.id;
    end if;
    return new;
end;
$$;

create or replace function private.sync_expense_transaction()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
    if new.deleted_at is null and new.paid_amount > 0
       and new.payment_status in ('Paid', 'Partially Paid') then
        insert into public.payment_transactions (
            transaction_code, transaction_type, reference_table, reference_id,
            amount, direction, transaction_date, status, remarks,
            event_id, customer_id, employee_id, vendor_id, investor_id,
            expense_id, category, created_by
        ) values (
            'TXN-' || to_char(new.expense_date, 'YYYYMMDD') || '-' || upper(substr(replace(new.id::text, '-', ''), 1, 8)),
            'Operational Expense', 'expenses', new.id, new.paid_amount, 'Outflow',
            new.expense_date,
            case when new.payment_status = 'Paid' then 'Completed' else 'Pending' end,
            new.remarks, new.event_id, new.customer_id, new.employee_id,
            new.vendor_id, new.investor_id, new.id, new.description, new.created_by
        )
        on conflict (reference_table, reference_id)
            where reference_id is not null and deleted_at is null
        do update set
            amount = excluded.amount,
            transaction_date = excluded.transaction_date,
            status = excluded.status,
            remarks = excluded.remarks,
            event_id = excluded.event_id,
            customer_id = excluded.customer_id,
            employee_id = excluded.employee_id,
            vendor_id = excluded.vendor_id,
            investor_id = excluded.investor_id,
            category = excluded.category,
            updated_at = now();
    elsif new.payment_status = 'Cancelled' or new.deleted_at is not null then
        update public.payment_transactions
        set status = 'Reversed',
            deleted_at = case when new.deleted_at is not null then coalesce(deleted_at, now()) else deleted_at end,
            updated_at = now()
        where reference_table = 'expenses' and reference_id = new.id;
    end if;
    return new;
end;
$$;

drop trigger if exists portal_members_set_updated_at on public.portal_members;
create trigger portal_members_set_updated_at before update on public.portal_members
for each row execute function private.set_updated_at_without_user();

drop trigger if exists employees_set_updated_at on public.employees;
create trigger employees_set_updated_at before update on public.employees
for each row execute function private.set_updated_at();
drop trigger if exists employees_capture_salary_history on public.employees;
create trigger employees_capture_salary_history after update of current_salary on public.employees
for each row when (old.current_salary is distinct from new.current_salary)
execute function private.capture_employee_salary_history();

drop trigger if exists employee_assignments_set_updated_at on public.employee_event_assignments;
create trigger employee_assignments_set_updated_at before update on public.employee_event_assignments
for each row execute function private.set_updated_at();
drop trigger if exists employee_assignments_sync_incentive on public.employee_event_assignments;
create trigger employee_assignments_sync_incentive after insert or update of
    employee_id, event_id, assignment_type, payment_amount, incentive_eligible,
    incentive_rate, incentive_amount, status
on public.employee_event_assignments
for each row execute function private.sync_assignment_incentive();

drop trigger if exists employee_payments_set_updated_at on public.employee_payments;
create trigger employee_payments_set_updated_at before update on public.employee_payments
for each row execute function private.set_updated_at();
drop trigger if exists employee_payments_sync_transaction on public.employee_payments;
create trigger employee_payments_sync_transaction after insert or update on public.employee_payments
for each row execute function private.sync_employee_payment_transaction();

drop trigger if exists employee_incentives_set_updated_at on public.employee_incentives;
create trigger employee_incentives_set_updated_at before update on public.employee_incentives
for each row execute function private.set_updated_at();
drop trigger if exists employee_documents_set_updated_at on public.employee_documents;
create trigger employee_documents_set_updated_at before update on public.employee_documents
for each row execute function private.set_updated_at_without_user();

drop trigger if exists expenses_sync_transaction on public.expenses;
create trigger expenses_sync_transaction after insert or update on public.expenses
for each row execute function private.sync_expense_transaction();

drop trigger if exists employee_assignments_refresh_stats on public.employee_event_assignments;
create trigger employee_assignments_refresh_stats after insert or update on public.employee_event_assignments
for each row execute function private.refresh_employee_statistics_trigger();
drop trigger if exists employee_payments_refresh_stats on public.employee_payments;
create trigger employee_payments_refresh_stats after insert or update on public.employee_payments
for each row execute function private.refresh_employee_statistics_trigger();
drop trigger if exists employee_incentives_refresh_stats on public.employee_incentives;
create trigger employee_incentives_refresh_stats after insert or update on public.employee_incentives
for each row execute function private.refresh_employee_statistics_trigger();

drop trigger if exists employees_activity_log on public.employees;
create trigger employees_activity_log after insert or update on public.employees
for each row execute function private.log_employee_activity();
drop trigger if exists employee_assignments_activity_log on public.employee_event_assignments;
create trigger employee_assignments_activity_log after insert or update on public.employee_event_assignments
for each row execute function private.log_employee_activity();
drop trigger if exists employee_payments_activity_log on public.employee_payments;
create trigger employee_payments_activity_log after insert or update on public.employee_payments
for each row execute function private.log_employee_activity();
drop trigger if exists employee_incentives_activity_log on public.employee_incentives;
create trigger employee_incentives_activity_log after insert or update on public.employee_incentives
for each row execute function private.log_employee_activity();
drop trigger if exists employee_documents_activity_log on public.employee_documents;
create trigger employee_documents_activity_log after insert or update on public.employee_documents
for each row execute function private.log_employee_activity();

-- Hard deletes are blocked; callers archive rows by setting deleted_at/deleted_by.
drop trigger if exists employees_prevent_delete on public.employees;
create trigger employees_prevent_delete before delete on public.employees
for each row execute function private.prevent_hard_delete();
drop trigger if exists employee_salary_history_prevent_delete on public.employee_salary_history;
create trigger employee_salary_history_prevent_delete before delete on public.employee_salary_history
for each row execute function private.prevent_hard_delete();
drop trigger if exists employee_assignments_prevent_delete on public.employee_event_assignments;
create trigger employee_assignments_prevent_delete before delete on public.employee_event_assignments
for each row execute function private.prevent_hard_delete();
drop trigger if exists employee_payments_prevent_delete on public.employee_payments;
create trigger employee_payments_prevent_delete before delete on public.employee_payments
for each row execute function private.prevent_hard_delete();
drop trigger if exists employee_incentives_prevent_delete on public.employee_incentives;
create trigger employee_incentives_prevent_delete before delete on public.employee_incentives
for each row execute function private.prevent_hard_delete();
drop trigger if exists employee_documents_prevent_delete on public.employee_documents;
create trigger employee_documents_prevent_delete before delete on public.employee_documents
for each row execute function private.prevent_hard_delete();
drop trigger if exists employee_activity_logs_prevent_delete on public.employee_activity_logs;
create trigger employee_activity_logs_prevent_delete before delete on public.employee_activity_logs
for each row execute function private.prevent_hard_delete();
drop trigger if exists expenses_prevent_delete on public.expenses;
create trigger expenses_prevent_delete before delete on public.expenses
for each row execute function private.prevent_hard_delete();
drop trigger if exists payment_transactions_prevent_delete on public.payment_transactions;
create trigger payment_transactions_prevent_delete before delete on public.payment_transactions
for each row execute function private.prevent_hard_delete();

create or replace view public.employee_financial_summary
with (security_invoker = true)
as
select
    employee.id,
    employee.employee_code,
    employee.full_name,
    employee.department,
    employee.designation,
    employee.status,
    employee.current_salary,
    employee.salary_frequency,
    employee.total_events,
    employee.active_events,
    employee.completed_events,
    employee.total_hours_worked,
    employee.average_rating,
    coalesce(payment.completed_amount, 0)::numeric(14,2) as paid_amount,
    coalesce(payment.pending_amount, 0)::numeric(14,2) as pending_payment_amount,
    coalesce(incentive.earned_amount, 0)::numeric(14,2) as incentive_earned,
    coalesce(incentive.paid_amount, 0)::numeric(14,2) as incentive_paid,
    coalesce(incentive.pending_amount, 0)::numeric(14,2) as incentive_pending,
    employee.pending_salary,
    employee.pending_incentives,
    employee.join_date,
    employee.exit_date,
    employee.created_at,
    employee.updated_at
from public.employees employee
left join lateral (
    select
        sum(p.amount) filter (where p.payment_status in ('Paid', 'Completed')) as completed_amount,
        sum(p.amount) filter (where p.payment_status in ('Pending', 'Processing', 'Approved')) as pending_amount
    from public.employee_payments p
    where p.employee_id = employee.id and p.deleted_at is null
) payment on true
left join lateral (
    select
        sum(i.amount) filter (where i.status in ('Pending', 'Approved', 'Paid')) as earned_amount,
        sum(i.amount) filter (where i.status = 'Paid') as paid_amount,
        sum(i.amount) filter (where i.status in ('Pending', 'Approved')) as pending_amount
    from public.employee_incentives i
    where i.employee_id = employee.id and i.deleted_at is null
) incentive on true
where employee.deleted_at is null;

create or replace view public.employee_incentive_period_summary
with (security_invoker = true)
as
select
    employee_id,
    'Monthly'::text as period_type,
    period_year,
    period_month,
    sum(amount)::numeric(14,2) as earned_amount,
    sum(amount) filter (where status = 'Paid')::numeric(14,2) as paid_amount,
    sum(amount) filter (where status in ('Pending', 'Approved'))::numeric(14,2) as pending_amount
from public.employee_incentives
where deleted_at is null and status <> 'Cancelled'
group by employee_id, period_year, period_month
union all
select
    employee_id,
    'Yearly'::text as period_type,
    period_year,
    null::smallint as period_month,
    sum(amount)::numeric(14,2) as earned_amount,
    sum(amount) filter (where status = 'Paid')::numeric(14,2) as paid_amount,
    sum(amount) filter (where status in ('Pending', 'Approved'))::numeric(14,2) as pending_amount
from public.employee_incentives
where deleted_at is null and status <> 'Cancelled'
group by employee_id, period_year;

create or replace view public.financial_tracking_summary
with (security_invoker = true)
as
select
    coalesce((select sum(p.amount) from public.event_payments p where p.payment_type = 'Income'), 0)::numeric(16,2) as revenue,
    coalesce((select sum(e.total_amount) from public.expenses e where e.deleted_at is null and e.payment_status <> 'Cancelled'), 0)::numeric(16,2) as operational_expenses,
    coalesce((select sum(p.amount) from public.employee_payments p where p.deleted_at is null and p.payment_status in ('Paid', 'Completed') and p.payment_type <> 'Incentive'), 0)::numeric(16,2) as paid_salaries,
    coalesce((select sum(i.amount) from public.employee_incentives i where i.deleted_at is null and i.status = 'Paid'), 0)::numeric(16,2) as paid_incentives,
    coalesce((select sum(e.estimated_revenue) from public.events e where e.status <> 'Cancelled'), 0)::numeric(16,2)
      - coalesce((select sum(p.amount) from public.event_payments p where p.payment_type = 'Income'), 0)::numeric(16,2) as customer_outstanding,
    coalesce((select sum(t.amount) filter (where t.direction = 'Inflow') - sum(t.amount) filter (where t.direction = 'Outflow')
              from public.payment_transactions t where t.deleted_at is null and t.status = 'Completed'), 0)::numeric(16,2) as cash_flow,
    (
        coalesce((select sum(p.amount) from public.event_payments p where p.payment_type = 'Income'), 0)
        - coalesce((select sum(e.total_amount) from public.expenses e where e.deleted_at is null and e.payment_status <> 'Cancelled'), 0)
        - coalesce((select sum(p.amount) from public.employee_payments p where p.deleted_at is null and p.payment_status in ('Paid', 'Completed') and p.payment_type <> 'Incentive'), 0)
        - coalesce((select sum(i.amount) from public.employee_incentives i where i.deleted_at is null and i.status = 'Paid'), 0)
    )::numeric(16,2) as net_profit;

create or replace view public.cash_flow_daily
with (security_invoker = true)
as
select
    transaction_date,
    coalesce(sum(amount) filter (where direction = 'Inflow' and status = 'Completed'), 0)::numeric(16,2) as inflow,
    coalesce(sum(amount) filter (where direction = 'Outflow' and status = 'Completed'), 0)::numeric(16,2) as outflow,
    (
        coalesce(sum(amount) filter (where direction = 'Inflow' and status = 'Completed'), 0)
        - coalesce(sum(amount) filter (where direction = 'Outflow' and status = 'Completed'), 0)
    )::numeric(16,2) as net_cash_flow
from public.payment_transactions
where deleted_at is null
group by transaction_date;

-- RLS: private employee records are available only to active portal members or the employee.
alter table public.portal_members enable row level security;
alter table public.employees enable row level security;
alter table public.employee_salary_history enable row level security;
alter table public.employee_event_assignments enable row level security;
alter table public.employee_payments enable row level security;
alter table public.employee_incentives enable row level security;
alter table public.employee_documents enable row level security;
alter table public.employee_activity_logs enable row level security;

drop policy if exists portal_members_select on public.portal_members;
create policy portal_members_select on public.portal_members for select to authenticated
using (auth_user_id = (select auth.uid()) or private.has_portal_role(array['Admin']::text[]));

drop policy if exists employees_select on public.employees;
create policy employees_select on public.employees for select to authenticated
using (private.can_access_employee(id));
drop policy if exists employees_insert on public.employees;
create policy employees_insert on public.employees for insert to authenticated
with check (private.has_portal_role(array['Admin', 'Manager']::text[]));
drop policy if exists employees_update on public.employees;
create policy employees_update on public.employees for update to authenticated
using (private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[]))
with check (private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[]));

drop policy if exists employee_salary_history_select on public.employee_salary_history;
create policy employee_salary_history_select on public.employee_salary_history for select to authenticated
using (private.can_access_employee(employee_id));
drop policy if exists employee_salary_history_insert on public.employee_salary_history;
create policy employee_salary_history_insert on public.employee_salary_history for insert to authenticated
with check (private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[]));

drop policy if exists employee_assignments_select on public.employee_event_assignments;
create policy employee_assignments_select on public.employee_event_assignments for select to authenticated
using (private.can_access_employee(employee_id));
drop policy if exists employee_assignments_insert on public.employee_event_assignments;
create policy employee_assignments_insert on public.employee_event_assignments for insert to authenticated
with check (private.has_portal_role(array['Admin', 'Manager']::text[]));
drop policy if exists employee_assignments_update on public.employee_event_assignments;
create policy employee_assignments_update on public.employee_event_assignments for update to authenticated
using (private.has_portal_role(array['Admin', 'Manager']::text[]))
with check (private.has_portal_role(array['Admin', 'Manager']::text[]));

drop policy if exists employee_payments_select on public.employee_payments;
create policy employee_payments_select on public.employee_payments for select to authenticated
using (private.can_access_employee(employee_id));
drop policy if exists employee_payments_insert on public.employee_payments;
create policy employee_payments_insert on public.employee_payments for insert to authenticated
with check (private.has_portal_role(array['Admin', 'Finance']::text[]));
drop policy if exists employee_payments_update on public.employee_payments;
create policy employee_payments_update on public.employee_payments for update to authenticated
using (private.has_portal_role(array['Admin', 'Finance']::text[]))
with check (private.has_portal_role(array['Admin', 'Finance']::text[]));

drop policy if exists employee_incentives_select on public.employee_incentives;
create policy employee_incentives_select on public.employee_incentives for select to authenticated
using (private.can_access_employee(employee_id));
drop policy if exists employee_incentives_insert on public.employee_incentives;
create policy employee_incentives_insert on public.employee_incentives for insert to authenticated
with check (private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[]));
drop policy if exists employee_incentives_update on public.employee_incentives;
create policy employee_incentives_update on public.employee_incentives for update to authenticated
using (private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[]))
with check (private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[]));

drop policy if exists employee_documents_select on public.employee_documents;
create policy employee_documents_select on public.employee_documents for select to authenticated
using (private.can_access_employee(employee_id));
drop policy if exists employee_documents_insert on public.employee_documents;
create policy employee_documents_insert on public.employee_documents for insert to authenticated
with check (private.has_portal_role(array['Admin', 'Manager']::text[]));
drop policy if exists employee_documents_update on public.employee_documents;
create policy employee_documents_update on public.employee_documents for update to authenticated
using (private.has_portal_role(array['Admin', 'Manager']::text[]))
with check (private.has_portal_role(array['Admin', 'Manager']::text[]));

drop policy if exists employee_activity_select on public.employee_activity_logs;
create policy employee_activity_select on public.employee_activity_logs for select to authenticated
using (private.can_access_employee(employee_id));
drop policy if exists employee_activity_insert on public.employee_activity_logs;
create policy employee_activity_insert on public.employee_activity_logs for insert to authenticated
with check (private.can_access_employee(employee_id));

revoke all on public.portal_members from anon;
revoke all on public.employees from anon;
revoke all on public.employee_salary_history from anon;
revoke all on public.employee_event_assignments from anon;
revoke all on public.employee_payments from anon;
revoke all on public.employee_incentives from anon;
revoke all on public.employee_documents from anon;
revoke all on public.employee_activity_logs from anon;

grant select on public.portal_members to authenticated;
grant select, insert, update on public.employees to authenticated;
grant select, insert on public.employee_salary_history to authenticated;
grant select, insert, update on public.employee_event_assignments to authenticated;
grant select, insert, update on public.employee_payments to authenticated;
grant select, insert, update on public.employee_incentives to authenticated;
grant select, insert, update on public.employee_documents to authenticated;
grant select, insert on public.employee_activity_logs to authenticated;
grant usage, select on sequence public.employee_code_seq to authenticated;
grant select on public.employee_financial_summary to authenticated;
grant select on public.employee_incentive_period_summary to authenticated;
grant select on public.financial_tracking_summary to authenticated;
grant select on public.cash_flow_daily to authenticated;

-- Private storage buckets and policies. No public URLs and no permanent deletes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
    ('employee-documents', 'employee-documents', false, 10485760,
        array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
    ('expense-receipts', 'expense-receipts', false, 10485760,
        array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists employee_documents_storage_select on storage.objects;
create policy employee_documents_storage_select on storage.objects for select to authenticated
using (
    bucket_id = 'employee-documents'
    and (
        owner_id = (select auth.uid())::text
        or private.has_portal_role(array['Admin', 'Manager']::text[])
    )
);
drop policy if exists employee_documents_storage_insert on storage.objects;
create policy employee_documents_storage_insert on storage.objects for insert to authenticated
with check (
    bucket_id = 'employee-documents'
    and private.has_portal_role(array['Admin', 'Manager']::text[])
);
drop policy if exists employee_documents_storage_update on storage.objects;
create policy employee_documents_storage_update on storage.objects for update to authenticated
using (
    bucket_id = 'employee-documents'
    and private.has_portal_role(array['Admin', 'Manager']::text[])
)
with check (
    bucket_id = 'employee-documents'
    and private.has_portal_role(array['Admin', 'Manager']::text[])
);

drop policy if exists expense_receipts_storage_select on storage.objects;
create policy expense_receipts_storage_select on storage.objects for select to authenticated
using (
    bucket_id = 'expense-receipts'
    and private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[])
);
drop policy if exists expense_receipts_storage_insert on storage.objects;
create policy expense_receipts_storage_insert on storage.objects for insert to authenticated
with check (
    bucket_id = 'expense-receipts'
    and private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[])
);
drop policy if exists expense_receipts_storage_update on storage.objects;
create policy expense_receipts_storage_update on storage.objects for update to authenticated
using (
    bucket_id = 'expense-receipts'
    and private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[])
)
with check (
    bucket_id = 'expense-receipts'
    and private.has_portal_role(array['Admin', 'Manager', 'Finance']::text[])
);
