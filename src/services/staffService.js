import { supabase } from "./supabase";

/**
 * NOTE: Columns verified against the real `staff`, `staff_roles`,
 * `staff_salary_history`, `event_staff`, `staff_payments`,
 * `staff_documents`, and `activity_logs` tables in Supabase — nothing
 * here is assumed. `staff` already covers what the brief calls
 * "Employee"; there is no separate `employees` table, so this module
 * is built against `staff` to avoid duplicating schema.
 */

const STAFF_PROFILE_FIELDS = [
    "full_name",
    "mobile",
    "alternate_mobile",
    "email",
    "staff_role_id",
    "employment_type",
    "date_of_joining",
    "address_line1",
    "city",
    "state",
    "bank_account_name",
    "bank_account_number",
    "bank_ifsc",
    "status",
    "notes"
];

const pickProfileFields = (staff) =>
    STAFF_PROFILE_FIELDS.reduce((payload, field) => {
        if (Object.prototype.hasOwnProperty.call(staff, field)) {
            payload[field] = staff[field] === "" ? null : staff[field];
        }
        return payload;
    }, {});

export const getStaffRoles = async () => {
    const { data, error } = await supabase
        .from("staff_roles")
        .select("*")
        .eq("is_active", true)
        .order("role_name");

    if (error) throw new Error(error.message);

    return data;
};

export const getStaffList = async () => {
    const { data, error } = await supabase
        .from("staff")
        .select(`
            *,
            staff_role:staff_role_id (
                id,
                role_name
            )
        `)
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const getStaffById = async (id) => {
    const { data, error } = await supabase
        .from("staff")
        .select(`
            *,
            staff_role:staff_role_id (
                id,
                role_name,
                default_rate,
                rate_unit
            )
        `)
        .eq("id", id)
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Creates a staff profile. If a starting salary is supplied, it's
 * written through `staff_salary_history` (never directly onto the
 * staff row) — the DB trigger then syncs staff.current_salary.
 * Compensating delete if the history write fails, so we never end up
 * with a staff row silently missing its salary record.
 */
export const createStaff = async (staff, startingSalary) => {
    const payload = {
        staff_code: staff.staff_code,
        ...pickProfileFields(staff)
    };

    const { data: createdStaff, error: staffError } = await supabase
        .from("staff")
        .insert([payload])
        .select()
        .single();

    if (staffError) throw new Error(staffError.message);

    const salary = Number(startingSalary?.new_salary || 0);

    if (salary > 0) {
        const { error: salaryError } = await supabase
            .from("staff_salary_history")
            .insert([{
                staff_id: createdStaff.id,
                previous_salary: null,
                new_salary: salary,
                effective_date: startingSalary.effective_date || new Date().toISOString().split("T")[0],
                reason: startingSalary.reason || "Starting Salary"
            }]);

        if (salaryError) {
            await supabase.from("staff").delete().eq("id", createdStaff.id);
            throw new Error(salaryError.message);
        }
    }

    return createdStaff;
};

/**
 * Updates profile fields only. Salary is never editable here — use
 * reviseSalary() so every change is captured in staff_salary_history.
 */
export const updateStaff = async (id, staff) => {
    const payload = pickProfileFields(staff);

    const { data, error } = await supabase
        .from("staff")
        .update(payload)
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Soft-delete: this app has no hard-delete pattern anywhere else
 * (Investor deletion is blocked by allocated balance, not removed),
 * so staff follows the same convention as every other module —
 * status flips to Inactive, nothing is physically removed.
 */
export const deactivateStaff = async (id) => {
    const { error } = await supabase
        .from("staff")
        .update({ status: "Inactive" })
        .eq("id", id);

    if (error) throw new Error(error.message);

    return true;
};

export const reactivateStaff = async (id) => {
    const { error } = await supabase
        .from("staff")
        .update({ status: "Active" })
        .eq("id", id);

    if (error) throw new Error(error.message);

    return true;
};

/**
 * Exit workflow: marks the staff member Inactive and records exit
 * details, without deleting any historical records (payroll,
 * payments, performance, documents all stay intact and queryable).
 */
export const exitStaff = async (id, { exit_date, exit_reason, final_settlement_amount }) => {
    const { data, error } = await supabase
        .from("staff")
        .update({
            status: "Inactive",
            exit_date: exit_date || new Date().toISOString().split("T")[0],
            exit_reason: exit_reason || null,
            final_settlement_amount: final_settlement_amount === "" ? null : Number(final_settlement_amount)
        })
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Records a salary revision. Never overwrites a prior row — always an
 * insert, with the trigger keeping staff.current_salary current.
 */
export const reviseSalary = async (staffId, { new_salary, effective_date, reason }) => {
    const staff = await getStaffById(staffId);

    const { data, error } = await supabase
        .from("staff_salary_history")
        .insert([{
            staff_id: staffId,
            previous_salary: staff.current_salary || 0,
            new_salary: Number(new_salary),
            effective_date: effective_date || new Date().toISOString().split("T")[0],
            reason: reason || null
        }])
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

export const getSalaryHistory = async (staffId) => {
    const { data, error } = await supabase
        .from("staff_salary_history")
        .select("*")
        .eq("staff_id", staffId)
        .order("effective_date", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Event assignments for a staff member, joined with the event's
 * name/date — used on the Staff Details "Event Assignments" tab.
 */
export const getStaffEventAssignments = async (staffId) => {
    const { data, error } = await supabase
        .from("event_staff")
        .select(`
            *,
            event:event_id (
                id,
                event_name,
                event_code,
                event_date
            )
        `)
        .eq("staff_id", staffId)
        .order("assigned_date", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const getStaffPayments = async (staffId) => {
    const { data, error } = await supabase
        .from("staff_payments")
        .select("*")
        .eq("staff_id", staffId)
        .order("payment_date", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const getStaffDocuments = async (staffId) => {
    const { data, error } = await supabase
        .from("staff_documents")
        .select("*")
        .eq("staff_id", staffId)
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Generic activity log, reused as-is (reference_table/reference_id
 * pattern) instead of creating a staff-specific log table.
 */
export const getStaffActivity = async (staffId) => {
    const { data, error } = await supabase
        .from("activity_logs")
        .select("*")
        .eq("reference_table", "staff")
        .eq("reference_id", staffId)
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};
