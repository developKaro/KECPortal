import { supabase } from "./supabase";

export const EMPLOYEE_DOCUMENT_BUCKET = "employee-documents";

const optionalText = (value) => {
    const normalized = typeof value === "string" ? value.trim() : value;
    return normalized === "" || normalized === undefined ? null : normalized;
};

const optionalNumber = (value) => (
    value === "" || value === null || value === undefined
        ? null
        : Number(value)
);

const ensureSuccess = (result, label) => {
    if (result.error) throw new Error(`${label}: ${result.error.message}`);
    return result.data;
};

const EMPLOYEE_FIELDS = [
    "employee_code",
    "full_name",
    "date_of_birth",
    "gender",
    "phone",
    "alternate_phone",
    "email",
    "address",
    "city",
    "state",
    "pincode",
    "department",
    "designation",
    "employment_type",
    "join_date",
    "reporting_manager_id",
    "current_salary",
    "salary_frequency",
    "bank_account_name",
    "bank_account_number",
    "bank_name",
    "bank_ifsc",
    "upi_id",
    "aadhaar_number",
    "pan_number",
    "status",
    "notes"
];

const NUMBER_FIELDS = new Set(["current_salary"]);

export const sanitizeEmployeePayload = (employee, { includeSalary = true } = {}) => {
    const payload = {};

    EMPLOYEE_FIELDS.forEach((field) => {
        if (!includeSalary && field === "current_salary") return;
        if (!(field in employee)) return;

        if (field === "employee_code" && !optionalText(employee[field])) return;

        payload[field] = NUMBER_FIELDS.has(field)
            ? optionalNumber(employee[field])
            : optionalText(employee[field]);
    });

    payload.full_name = optionalText(employee.full_name);
    payload.status = optionalText(employee.status) || "Active";

    if (includeSalary && "current_salary" in employee) {
        payload.current_salary = Number(employee.current_salary || 0);
    }
    if (!includeSalary) delete payload.current_salary;
    if (!payload.reporting_manager_id) payload.reporting_manager_id = null;

    return payload;
};

export const computeEmployeeMetrics = ({
    employee,
    assignments = [],
    payments = [],
    incentives = []
}) => {
    const activeAssignments = assignments.filter((assignment) => (
        !assignment.deleted_at &&
        !["Cancelled", "Relieved"].includes(assignment.status)
    ));
    const paidPayments = payments.filter((payment) => (
        !payment.deleted_at && payment.payment_status === "Paid"
    ));
    const pendingPayments = payments.filter((payment) => (
        !payment.deleted_at &&
        !["Paid", "Cancelled", "Rejected"].includes(payment.payment_status)
    ));
    const activeIncentives = incentives.filter((incentive) => !incentive.deleted_at);
    const incentivePaid = activeIncentives
        .filter((incentive) => incentive.status === "Paid")
        .reduce((sum, incentive) => sum + Number(incentive.amount || 0), 0);
    const incentivePending = activeIncentives
        .filter((incentive) => incentive.status !== "Paid")
        .reduce((sum, incentive) => sum + Number(incentive.amount || 0), 0);
    const paidAmount = paidPayments.reduce(
        (sum, payment) => sum + Number(payment.amount || 0),
        0
    );
    const recordedPending = pendingPayments.reduce(
        (sum, payment) => sum + Number(payment.amount || 0),
        0
    );

    return {
        total_events: new Set(
            activeAssignments.map((assignment) => assignment.event_id).filter(Boolean)
        ).size,
        active_assignments: activeAssignments.length,
        manager_events: new Set(
            activeAssignments
                .filter((assignment) => assignment.assignment_type === "Manager")
                .map((assignment) => assignment.event_id)
        ).size,
        staff_events: new Set(
            activeAssignments
                .filter((assignment) => assignment.assignment_type === "Staff")
                .map((assignment) => assignment.event_id)
        ).size,
        paid_amount: paidAmount,
        pending_amount: recordedPending || (
            Number(employee?.pending_salary || 0) +
            Number(employee?.pending_incentives || 0)
        ),
        incentive_paid: incentivePaid,
        incentive_pending: incentivePending,
        lifetime_incentive: incentivePaid + incentivePending
    };
};

export const computeIncentiveSummary = (incentives = []) => {
    const active = incentives.filter((incentive) => !incentive.deleted_at);
    const sumByType = (type) => active
        .filter((incentive) => incentive.incentive_type === type)
        .reduce((sum, incentive) => sum + Number(incentive.amount || 0), 0);
    const sumByStatus = (status) => active
        .filter((incentive) => incentive.status === status)
        .reduce((sum, incentive) => sum + Number(incentive.amount || 0), 0);

    return {
        manager: sumByType("Manager"),
        staff: sumByType("Staff"),
        monthly: sumByType("Monthly"),
        yearly: sumByType("Yearly"),
        paid: sumByStatus("Paid"),
        pending: active
            .filter((incentive) => incentive.status !== "Paid")
            .reduce((sum, incentive) => sum + Number(incentive.amount || 0), 0),
        lifetime: active.reduce(
            (sum, incentive) => sum + Number(incentive.amount || 0),
            0
        )
    };
};

export const getEmployees = async () => {
    const [employeeResult, assignmentResult, paymentResult, incentiveResult] = await Promise.all([
        supabase
            .from("employees")
            .select("*")
            .is("deleted_at", null)
            .order("full_name", { ascending: true }),
        supabase
            .from("employee_event_assignments")
            .select("*")
            .is("deleted_at", null),
        supabase
            .from("employee_payments")
            .select("*")
            .is("deleted_at", null),
        supabase
            .from("employee_incentives")
            .select("*")
            .is("deleted_at", null)
    ]);

    const employees = ensureSuccess(employeeResult, "Unable to load employees") || [];
    const assignments = ensureSuccess(assignmentResult, "Unable to load employee assignments") || [];
    const payments = ensureSuccess(paymentResult, "Unable to load employee payments") || [];
    const incentives = ensureSuccess(incentiveResult, "Unable to load employee incentives") || [];

    const assignmentsByEmployee = new Map();
    const paymentsByEmployee = new Map();
    const incentivesByEmployee = new Map();

    assignments.forEach((assignment) => {
        const rows = assignmentsByEmployee.get(assignment.employee_id) || [];
        rows.push(assignment);
        assignmentsByEmployee.set(assignment.employee_id, rows);
    });
    payments.forEach((payment) => {
        const rows = paymentsByEmployee.get(payment.employee_id) || [];
        rows.push(payment);
        paymentsByEmployee.set(payment.employee_id, rows);
    });
    incentives.forEach((incentive) => {
        const rows = incentivesByEmployee.get(incentive.employee_id) || [];
        rows.push(incentive);
        incentivesByEmployee.set(incentive.employee_id, rows);
    });

    return employees.map((employee) => ({
        ...employee,
        ...computeEmployeeMetrics({
            employee,
            assignments: assignmentsByEmployee.get(employee.id) || [],
            payments: paymentsByEmployee.get(employee.id) || [],
            incentives: incentivesByEmployee.get(employee.id) || []
        })
    }));
};

export const getEmployeeDashboard = async (employeeId) => {
    const [
        employeeResult,
        salaryResult,
        assignmentResult,
        paymentResult,
        incentiveResult,
        documentResult,
        activityResult
    ] = await Promise.all([
        supabase
            .from("employees")
            .select("*")
            .eq("id", employeeId)
            .is("deleted_at", null)
            .single(),
        supabase
            .from("employee_salary_history")
            .select("*")
            .eq("employee_id", employeeId)
            .is("deleted_at", null)
            .order("effective_date", { ascending: false }),
        supabase
            .from("employee_event_assignments")
            .select(`
                *,
                event:event_id(id, event_code, event_name, event_type, event_date, status)
            `)
            .eq("employee_id", employeeId)
            .is("deleted_at", null)
            .order("assigned_date", { ascending: false }),
        supabase
            .from("employee_payments")
            .select(`
                *,
                event:event_id(id, event_code, event_name, event_date)
            `)
            .eq("employee_id", employeeId)
            .is("deleted_at", null)
            .order("payment_date", { ascending: false }),
        supabase
            .from("employee_incentives")
            .select(`
                *,
                event:event_id(id, event_code, event_name, event_date)
            `)
            .eq("employee_id", employeeId)
            .is("deleted_at", null)
            .order("eligible_at", { ascending: false }),
        supabase
            .from("employee_documents")
            .select("*")
            .eq("employee_id", employeeId)
            .is("deleted_at", null)
            .order("created_at", { ascending: false }),
        supabase
            .from("employee_activity_logs")
            .select("*")
            .eq("employee_id", employeeId)
            .order("created_at", { ascending: false })
    ]);

    const employee = ensureSuccess(employeeResult, "Unable to load employee");
    const salaryHistory = ensureSuccess(salaryResult, "Unable to load salary history") || [];
    const assignments = ensureSuccess(assignmentResult, "Unable to load event assignments") || [];
    const payments = ensureSuccess(paymentResult, "Unable to load payment history") || [];
    const incentives = ensureSuccess(incentiveResult, "Unable to load incentives") || [];
    const documents = ensureSuccess(documentResult, "Unable to load documents") || [];
    const activities = ensureSuccess(activityResult, "Unable to load activity history") || [];

    return {
        employee,
        salaryHistory,
        assignments,
        payments,
        incentives,
        documents,
        activities,
        metrics: computeEmployeeMetrics({ employee, assignments, payments, incentives }),
        incentiveSummary: computeIncentiveSummary(incentives)
    };
};

export const getEmployeeEventOptions = async () => {
    const result = await supabase
        .from("events")
        .select("id, event_code, event_name, event_date, status")
        .neq("status", "Cancelled")
        .order("event_date", { ascending: false });

    return ensureSuccess(result, "Unable to load event options") || [];
};

export const createEmployee = async (employee) => {
    const result = await supabase
        .from("employees")
        .insert([sanitizeEmployeePayload(employee)])
        .select()
        .single();

    return ensureSuccess(result, "Unable to create employee");
};

export const updateEmployee = async (employeeId, employee) => {
    const result = await supabase
        .from("employees")
        .update(sanitizeEmployeePayload(employee, { includeSalary: false }))
        .eq("id", employeeId)
        .is("deleted_at", null)
        .select()
        .single();

    return ensureSuccess(result, "Unable to update employee");
};

export const reviseEmployeeSalary = async (employeeId, revision) => {
    const result = await supabase.rpc("revise_employee_salary", {
        p_employee_id: employeeId,
        p_new_salary: Number(revision.new_salary),
        p_effective_date: revision.effective_date,
        p_reason: optionalText(revision.reason)
    });

    return ensureSuccess(result, "Unable to revise employee salary");
};

export const createEmployeeAssignment = async (employeeId, assignment) => {
    const payload = {
        employee_id: employeeId,
        event_id: assignment.event_id,
        assignment_type: assignment.assignment_type,
        role: optionalText(assignment.role),
        assigned_date: assignment.assigned_date,
        status: optionalText(assignment.status) || "Assigned",
        hours_worked: optionalNumber(assignment.hours_worked) || 0,
        attendance_status: optionalText(assignment.attendance_status) || "Pending",
        performance_rating: optionalNumber(assignment.performance_rating),
        incentive_eligible: Boolean(assignment.incentive_eligible),
        incentive_rate: optionalNumber(assignment.incentive_rate) || 0,
        incentive_amount: optionalNumber(assignment.incentive_amount) || 0,
        payment_amount: optionalNumber(assignment.payment_amount) || 0,
        payment_status: optionalText(assignment.payment_status) || "Pending",
        notes: optionalText(assignment.notes)
    };
    const result = await supabase
        .from("employee_event_assignments")
        .insert([payload])
        .select()
        .single();

    return ensureSuccess(result, "Unable to assign employee to event");
};

export const createEmployeePayment = async (employeeId, payment) => {
    const payload = {
        employee_id: employeeId,
        assignment_id: payment.assignment_id || null,
        event_id: payment.event_id || null,
        payment_date: payment.payment_date,
        pay_period_from: payment.pay_period_from || null,
        pay_period_to: payment.pay_period_to || null,
        amount: Number(payment.amount || 0),
        payment_type: payment.payment_type,
        payment_method: optionalText(payment.payment_method),
        reference_number: optionalText(payment.reference_number),
        payment_status: optionalText(payment.payment_status) || "Pending",
        notes: optionalText(payment.notes)
    };
    const result = await supabase
        .from("employee_payments")
        .insert([payload])
        .select()
        .single();

    return ensureSuccess(result, "Unable to record employee payment");
};

export const createEmployeeIncentive = async (employeeId, incentive) => {
    const payload = {
        employee_id: employeeId,
        assignment_id: incentive.assignment_id || null,
        event_id: incentive.event_id || null,
        incentive_type: incentive.incentive_type,
        period_month: optionalNumber(incentive.period_month),
        period_year: optionalNumber(incentive.period_year),
        base_amount: optionalNumber(incentive.base_amount) || 0,
        rate: optionalNumber(incentive.rate) || 0,
        amount: Number(incentive.amount || 0),
        status: optionalText(incentive.status) || "Pending",
        eligible_at: incentive.eligible_at || new Date().toISOString(),
        notes: optionalText(incentive.notes)
    };
    const result = await supabase
        .from("employee_incentives")
        .insert([payload])
        .select()
        .single();

    return ensureSuccess(result, "Unable to record employee incentive");
};

const randomId = () => (
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`
);

const safeFileName = (fileName) => fileName
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();

export const buildEmployeeDocumentPath = (employeeId, documentType, fileName) => (
    `${employeeId}/${String(documentType).toLowerCase().replace(/\s+/g, "-")}/` +
    `${randomId()}-${safeFileName(fileName)}`
);

export const uploadEmployeeDocument = async (employeeId, documentType, file) => {
    const filePath = buildEmployeeDocumentPath(employeeId, documentType, file.name);
    const uploadResult = await supabase.storage
        .from(EMPLOYEE_DOCUMENT_BUCKET)
        .upload(filePath, file, {
            cacheControl: "3600",
            contentType: file.type || undefined,
            upsert: false
        });

    ensureSuccess(uploadResult, `Unable to upload ${documentType}`);

    const metadataResult = await supabase
        .from("employee_documents")
        .insert([{
            employee_id: employeeId,
            document_type: documentType,
            document_name: file.name,
            file_name: file.name,
            file_path: filePath,
            file_size: file.size,
            mime_type: optionalText(file.type),
            is_verified: false
        }])
        .select()
        .single();

    if (metadataResult.error) {
        await supabase.storage.from(EMPLOYEE_DOCUMENT_BUCKET).remove([filePath]);
        throw new Error(`Unable to save ${documentType} metadata: ${metadataResult.error.message}`);
    }

    if (documentType === "Photo") {
        await supabase
            .from("employees")
            .update({ photo_path: filePath })
            .eq("id", employeeId);
    }

    return metadataResult.data;
};

export const getEmployeeDocumentUrl = async (documentRow, expiresIn = 300) => {
    const result = await supabase.storage
        .from(EMPLOYEE_DOCUMENT_BUCKET)
        .createSignedUrl(documentRow.file_path, expiresIn);

    const data = ensureSuccess(result, "Unable to open employee document");
    return data?.signedUrl;
};

export const markEmployeeDocumentVerified = async (documentId, verified = true) => {
    const result = await supabase
        .from("employee_documents")
        .update({ is_verified: verified })
        .eq("id", documentId)
        .is("deleted_at", null)
        .select()
        .single();

    return ensureSuccess(result, "Unable to update document verification");
};

export const exitEmployee = async (employeeId, exit) => {
    const result = await supabase
        .from("employees")
        .update({
            status: "Inactive",
            is_active: false,
            exit_date: exit.exit_date,
            exit_reason: optionalText(exit.exit_reason),
            final_settlement_amount: Number(exit.final_settlement_amount || 0),
            pending_salary: Number(exit.pending_salary || 0),
            pending_incentives: Number(exit.pending_incentives || 0)
        })
        .eq("id", employeeId)
        .is("deleted_at", null)
        .select()
        .single();

    return ensureSuccess(result, "Unable to complete employee exit");
};

export const archiveEmployee = async (employeeId) => {
    const result = await supabase
        .from("employees")
        .update({
            is_active: false,
            status: "Inactive",
            deleted_at: new Date().toISOString()
        })
        .eq("id", employeeId)
        .is("deleted_at", null)
        .select()
        .single();

    return ensureSuccess(result, "Unable to archive employee");
};
