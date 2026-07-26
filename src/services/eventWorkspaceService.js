import { supabase } from "./supabase";
import { syncEventConfirmationStatus, updateEventStatus } from "./eventService";

const today = () => new Date().toISOString().split("T")[0];
const EMPLOYEE_ACCESS_NOTICE = "Sign in with an authorised employee account to view or manage event staffing.";
const employeeAccessError = (message = "") => /permission denied for table (employees|employee_event_assignments)|row-level security.*employee/i.test(message)
    ? EMPLOYEE_ACCESS_NOTICE
    : message;

const uniqueCode = (prefix) => {
    const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${prefix}-${stamp}-${suffix}`;
};

const RESOURCE_CONFIG = {
    tasks: {
        table: "event_tasks",
        fields: ["task_name", "description", "priority", "status", "start_date", "due_date", "progress_percent", "milestone", "remarks"],
        defaults: { priority: "Medium", status: "Pending", progress_percent: 0, milestone: false }
    },
    checklists: {
        table: "event_checklists",
        fields: ["checklist_item", "is_mandatory", "is_completed", "due_date", "remarks"],
        defaults: { is_mandatory: true, is_completed: false }
    },
    milestones: {
        table: "event_milestones",
        fields: ["milestone_name", "description", "target_date", "completed_date", "status", "progress_percent", "remarks"],
        defaults: { status: "Pending", progress_percent: 0 }
    },
    changes: {
        table: "event_change_requests",
        fields: ["request_type", "title", "description", "estimated_cost_impact", "approved_cost", "status", "implementation_date", "remarks"],
        defaults: { request_type: "Change", status: "Pending", estimated_cost_impact: 0 }
    },
    services: {
        table: "event_additional_services",
        fields: ["change_request_id", "service_name", "service_category", "quantity", "unit_price", "approval_status", "billing_status", "remarks"],
        defaults: { quantity: 1, unit_price: 0, approval_status: "Pending", billing_status: "Not Billed" }
    },
    documents: {
        table: "event_documents",
        fields: ["document_name", "document_type", "file_name", "file_path", "file_url", "mime_type", "version_no", "is_customer_visible", "description"],
        defaults: { document_type: "Other", version_no: 1, is_customer_visible: false }
    },
    notes: {
        table: "event_notes",
        fields: ["note_type", "title", "note", "is_private"],
        defaults: { note_type: "General", is_private: false }
    },
    staff: {
        table: "employee_event_assignments",
        fields: ["employee_id", "role", "assigned_date", "relieved_date", "status", "hours_worked", "attendance_status", "performance_rating", "incentive_eligible", "incentive_rate", "incentive_amount", "payment_amount", "payment_status", "notes"],
        defaults: { assignment_type: "Staff", status: "Assigned", attendance_status: "Pending", hours_worked: 0, performance_rating: null, incentive_eligible: true, incentive_rate: 0, incentive_amount: 0, payment_amount: 0, payment_status: "Pending" }
    },
    managers: {
        table: "employee_event_assignments",
        fields: ["employee_id", "role", "assigned_date", "relieved_date", "status", "hours_worked", "attendance_status", "performance_rating", "incentive_eligible", "incentive_rate", "incentive_amount", "payment_amount", "payment_status", "notes"],
        defaults: { assignment_type: "Manager", role: "Event Manager", status: "Assigned", attendance_status: "Pending", hours_worked: 0, performance_rating: null, incentive_eligible: true, incentive_rate: 0, incentive_amount: 0, payment_amount: 0, payment_status: "Pending" }
    },
    feedback: {
        table: "event_feedback",
        fields: ["customer_id", "feedback_type", "overall_rating", "service_rating", "professionalism_rating", "communication_rating", "comments", "improvement_suggestions", "would_recommend"],
        defaults: { feedback_type: "Customer" }
    },
    customers: {
        table: "event_customers",
        fields: ["customer_id", "customer_role", "is_primary", "remarks"],
        defaults: { customer_role: "Secondary", is_primary: false }
    }
};

const numberFields = new Set([
    "progress_percent",
    "estimated_cost_impact",
    "approved_cost",
    "quantity",
    "unit_price",
    "version_no",
    "payment_amount",
    "hours_worked",
    "performance_rating",
    "incentive_rate",
    "incentive_amount",
    "overall_rating",
    "service_rating",
    "professionalism_rating",
    "communication_rating"
]);

const nullableFields = new Set([
    "start_date",
    "due_date",
    "completed_date",
    "implementation_date",
    "change_request_id",
    "customer_id",
    "employee_id",
    "relieved_date",
    "performance_rating",
    "file_url",
    "mime_type"
]);

const pickFields = (config, values) => config.fields.reduce((payload, field) => {
    if (!Object.prototype.hasOwnProperty.call(values, field)) return payload;

    let value = values[field];
    if (numberFields.has(field) && value !== "" && value !== null && value !== undefined) {
        value = Number(value);
        if (!Number.isFinite(value)) throw new Error(`${field.replaceAll("_", " ")} must be a number.`);
    }
    if (nullableFields.has(field) && value === "") value = null;
    payload[field] = value;
    return payload;
}, {});

const loadResource = async (table, eventId, select = "*", order = "created_at") => {
    const { data, error } = await supabase
        .from(table)
        .select(select)
        .eq("event_id", eventId)
        .order(order, { ascending: false });

    return { data: data || [], error: error ? employeeAccessError(error.message) : null };
};

const loadEmployeeAssignments = async (eventId, assignmentType) => {
    const { data, error } = await supabase
        .from("employee_event_assignments")
        .select(`
            *,
            employee:employee_id(id, employee_code, full_name, designation, department, status)
        `)
        .eq("event_id", eventId)
        .eq("assignment_type", assignmentType)
        .is("deleted_at", null)
        .order("assigned_date", { ascending: false });

    return { data: data || [], error: error ? employeeAccessError(error.message) : null };
};

export const getEventWorkspace = async (eventId) => {
    const resourceQueries = {
        quotations: loadResource(
            "quotations",
            eventId,
            `*, items:quotation_items(*), approvals:quotation_approvals(*), versions:quotation_versions(*)`,
            "version_no"
        ),
        tasks: loadResource("event_tasks", eventId, "*", "due_date"),
        checklists: loadResource("event_checklists", eventId, "*", "due_date"),
        milestones: loadResource("event_milestones", eventId, "*", "target_date"),
        changes: loadResource("event_change_requests", eventId, "*", "request_date"),
        services: loadResource("event_additional_services", eventId, "*", "requested_date"),
        documents: loadResource("event_documents", eventId),
        notes: loadResource("event_notes", eventId),
        staff: loadEmployeeAssignments(eventId, "Staff"),
        managers: loadEmployeeAssignments(eventId, "Manager"),
        feedback: loadResource("event_feedback", eventId, "*, customer:customer_id(id,display_name)", "submitted_at"),
        customers: loadResource("event_customers", eventId, "*, customer:customer_id(id,customer_code,display_name,phone,email)"),
        statusHistory: loadResource("event_status_history", eventId, "*", "changed_at"),
        budgets: loadResource("budgets", eventId, "*, items:budget_items(*)"),
        expenses: loadResource("expenses", eventId, "*, category:category_id(category_name)", "expense_date")
    };

    const entries = await Promise.all(
        Object.entries(resourceQueries).map(async ([key, promise]) => [key, await promise])
    );

    const workspace = { errors: {} };
    entries.forEach(([key, result]) => {
        workspace[key] = result.data;
        if (result.error) workspace.errors[key] = result.error;
    });

    const [
        { data: customers, error: customerError },
        { data: categories, error: categoryError },
        { data: employees, error: employeeError }
    ] = await Promise.all([
        supabase.from("customers").select("id,customer_code,display_name").eq("is_active", true).order("display_name"),
        supabase.from("expense_categories").select("id,category_name,category_type").eq("is_active", true).order("category_name"),
        supabase.from("employees").select("id,employee_code,full_name,designation,department,status").eq("status", "Active").eq("is_active", true).is("deleted_at", null).order("full_name")
    ]);

    workspace.customerOptions = customers || [];
    workspace.expenseCategories = categories || [];
    workspace.userOptions = employees || [];
    if (customerError) workspace.errors.customerOptions = customerError.message;
    if (categoryError) workspace.errors.expenseCategories = categoryError.message;
    if (employeeError) workspace.errors.userOptions = employeeAccessError(employeeError.message);

    return workspace;
};

export const saveEventWorkspaceRecord = async ({ resource, eventId, id, values }) => {
    const config = RESOURCE_CONFIG[resource];
    if (!config) throw new Error("Unsupported event record type.");

    const payload = {
        ...(id ? {} : config.defaults),
        ...pickFields(config, values)
    };

    if (resource === "tasks") {
        payload.progress_percent = Math.min(Math.max(Number(payload.progress_percent || 0), 0), 100);
        if (payload.status === "Completed") {
            payload.progress_percent = 100;
            payload.completed_date = new Date().toISOString();
        }
    }

    if (resource === "checklists" && payload.is_completed) {
        payload.completed_at = new Date().toISOString();
    }

    if (resource === "milestones") {
        payload.progress_percent = Math.min(Math.max(Number(payload.progress_percent || 0), 0), 100);
        if (payload.status === "Completed") {
            payload.progress_percent = 100;
            payload.completed_date = payload.completed_date || new Date().toISOString();
        }
    }

    if (resource === "services") {
        payload.total_amount = Number(payload.quantity || 0) * Number(payload.unit_price || 0);
    }

    if (resource === "documents") {
        const suppliedUrl = payload.file_url || payload.file_path;
        if (!payload.document_name || !suppliedUrl) {
            throw new Error("Document name and file URL are required.");
        }
        payload.file_url = suppliedUrl;
        payload.file_path = suppliedUrl;
        payload.file_name = payload.file_name || suppliedUrl.split("/").pop() || payload.document_name;
    }

    if (resource === "feedback") {
        ["overall_rating", "service_rating", "professionalism_rating", "communication_rating"]
            .forEach((field) => {
                if (payload[field] !== undefined && payload[field] !== null && (payload[field] < 1 || payload[field] > 5)) {
                    throw new Error("Feedback ratings must be between 1 and 5.");
                }
            });
    }

    if (resource === "managers" && ["Assigned", "Confirmed", "In Progress"].includes(payload.status)) {
        let activeManagerQuery = supabase
            .from("employee_event_assignments")
            .select("id")
            .eq("event_id", eventId)
            .eq("assignment_type", "Manager")
            .in("status", ["Assigned", "Confirmed", "In Progress"])
            .is("deleted_at", null)
            .limit(1);
        if (id) activeManagerQuery = activeManagerQuery.neq("id", id);
        const { data: activeManagers, error: managerError } = await activeManagerQuery;
        if (managerError) throw new Error(managerError.message);
        if (activeManagers?.length) {
            throw new Error("This event already has an active Event Manager. Complete or reassign the current manager first.");
        }
    }

    if (["staff", "managers"].includes(resource)) {
        if (!payload.employee_id) throw new Error("Select an employee before saving the assignment.");
        if (payload.performance_rating !== null && payload.performance_rating !== undefined
            && (payload.performance_rating < 1 || payload.performance_rating > 5)) {
            throw new Error("Performance rating must be between 1 and 5.");
        }
        payload.assignment_type = resource === "managers" ? "Manager" : "Staff";
        payload.role = payload.role || (resource === "managers" ? "Event Manager" : "Supporting Staff");
    }

    let query = supabase.from(config.table);
    query = id
        ? query.update(payload).eq("id", id)
        : query.insert([{ ...payload, event_id: eventId }]);

    const { data, error } = await query.select().single();
    if (error) throw new Error(error.message);
    return data;
};

export const createQuotation = async ({ event, values }) => {
    const subtotal = Number(values.subtotal || 0);
    const discount = Number(values.discount_amount || 0);
    const tax = Number(values.tax_amount || 0);
    const total = Math.max(subtotal - discount + tax, 0);

    if (!Number.isFinite(total) || total <= 0) {
        throw new Error("Quotation total must be greater than zero.");
    }

    const advanceRequired = Math.max(Number(values.advance_required || 0), total * 0.2);

    const { data, error } = await supabase
        .from("quotations")
        .insert([{
            quotation_number: uniqueCode("QT"),
            event_id: event.id,
            customer_id: values.customer_id || event.primary_customer_id,
            version_no: 1,
            status: "Draft",
            valid_until: values.valid_until || null,
            subtotal,
            discount_amount: discount,
            tax_amount: tax,
            total_amount: total,
            advance_required: advanceRequired,
            notes: values.notes || null
        }])
        .select()
        .single();

    if (error) throw new Error(error.message);

    await supabase.from("quotation_versions").insert([{
        quotation_id: data.id,
        version_no: 1,
        revision_notes: "Initial quotation"
    }]);

    return data;
};

export const reviseQuotation = async (quotation, values) => {
    if (["Approved", "Rejected", "Cancelled"].includes(quotation.status)) {
        throw new Error("Create a new quotation instead of changing a finalized quotation.");
    }

    const version = Number(quotation.version_no || 1) + 1;
    const subtotal = Number(values.subtotal ?? quotation.subtotal ?? 0);
    const discount = Number(values.discount_amount ?? quotation.discount_amount ?? 0);
    const tax = Number(values.tax_amount ?? quotation.tax_amount ?? 0);
    const total = Math.max(subtotal - discount + tax, 0);

    const { data, error } = await supabase
        .from("quotations")
        .update({
            version_no: version,
            valid_until: values.valid_until || quotation.valid_until,
            subtotal,
            discount_amount: discount,
            tax_amount: tax,
            total_amount: total,
            advance_required: Math.max(Number(values.advance_required || 0), total * 0.2),
            notes: values.notes || null
        })
        .eq("id", quotation.id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    await supabase.from("quotation_versions").insert([{
        quotation_id: quotation.id,
        version_no: version,
        revision_notes: values.revision_notes || "Quotation revised"
    }]);

    return data;
};

export const addQuotationItem = async (quotationId, values) => {
    const quantity = Number(values.quantity || 1);
    const unitPrice = Number(values.unit_price || 0);
    const discount = Number(values.discount || 0);
    const taxPercentage = Number(values.tax_percentage || 0);
    const beforeTax = Math.max(quantity * unitPrice - discount, 0);
    const lineTotal = beforeTax + (beforeTax * taxPercentage / 100);

    if (!values.service_name?.trim() || lineTotal <= 0) {
        throw new Error("Service name, quantity, and price are required.");
    }

    const { data, error } = await supabase
        .from("quotation_items")
        .insert([{
            quotation_id: quotationId,
            service_name: values.service_name.trim(),
            category: values.category || null,
            quantity,
            unit_price: unitPrice,
            discount,
            tax_percentage: taxPercentage,
            line_total: lineTotal,
            remarks: values.remarks || null
        }])
        .select()
        .single();

    if (error) throw new Error(error.message);
    return data;
};

export const setQuotationStatus = async ({ quotation, status, comments = "" }) => {
    if (!["Sent", "Approved", "Rejected", "Cancelled"].includes(status)) {
        throw new Error("Unsupported quotation status.");
    }

    const { data, error } = await supabase
        .from("quotations")
        .update({ status })
        .eq("id", quotation.id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    if (["Approved", "Rejected"].includes(status)) {
        const { error: approvalError } = await supabase
            .from("quotation_approvals")
            .insert([{
                quotation_id: quotation.id,
                approval_status: status,
                approval_date: new Date().toISOString(),
                comments: comments || null
            }]);
        if (approvalError) throw new Error(approvalError.message);
    }

    if (status === "Sent" && ["Draft", "Planning"].includes(quotation.event_status)) {
        try {
            await updateEventStatus(quotation.event_id, "Quotation Shared", "Quotation shared with customer");
        } catch (eventStatusError) {
            // The quotation remains sent; the caller can show this non-financial workflow warning.
            data.statusWarning = eventStatusError.message;
        }
    }

    if (status === "Approved") {
        data.eventConfirmation = await syncEventConfirmationStatus(quotation.event_id);
    }

    return data;
};

export const createBudget = async ({ eventId, values }) => {
    const amount = Number(values.total_budget || 0);
    if (!values.budget_name?.trim() || !Number.isFinite(amount) || amount < 0) {
        throw new Error("Budget name and a valid amount are required.");
    }

    const { data, error } = await supabase
        .from("budgets")
        .insert([{
            budget_code: uniqueCode("BDG"),
            event_id: eventId,
            budget_name: values.budget_name.trim(),
            budget_type: values.budget_type || "Initial",
            total_budget: amount,
            total_allocated: 0,
            total_spent: 0,
            status: values.status || "Draft",
            notes: values.notes || null
        }])
        .select()
        .single();

    if (error) throw new Error(error.message);
    return data;
};

export const saveExpense = async ({ eventId, values }) => {
    const amount = Number(values.amount || 0);
    const taxAmount = Number(values.tax_amount || 0);
    if (!values.category_id || !values.description?.trim() || amount <= 0) {
        throw new Error("Expense category, description, and a positive amount are required.");
    }

    const { data, error } = await supabase
        .from("expenses")
        .insert([{
            expense_code: uniqueCode("EXP"),
            event_id: eventId,
            budget_id: values.budget_id || null,
            category_id: values.category_id,
            vendor_id: values.vendor_id || null,
            expense_date: values.expense_date || today(),
            description: values.description.trim(),
            amount,
            tax_amount: taxAmount,
            total_amount: amount + taxAmount,
            payment_mode: values.payment_mode || null,
            payment_status: values.payment_status || "Pending",
            paid_amount: Number(values.paid_amount || 0),
            expense_status: values.expense_status || "Draft",
            remarks: values.remarks || null
        }])
        .select()
        .single();

    if (error) throw new Error(error.message);
    return data;
};
