import { Stack } from "@mui/material";

import EventRecordSection from "../../components/EventRecordSection/EventRecordSection";
import {
    createBudget,
    saveEventWorkspaceRecord,
    saveExpense
} from "../../services/eventWorkspaceService";
import { formatCurrency, formatDate } from "../../utils/format";

const statusOptions = ["Pending", "In Progress", "Completed", "On Hold", "Cancelled"];

const EventOperationsWorkspace = ({
    view,
    event,
    workspace,
    vendorOptions = [],
    onRefresh,
    onNotify
}) => {
    const saveRecord = async (resource, values, id) => {
        await saveEventWorkspaceRecord({ resource, eventId: event.id, id, values });
        await onRefresh();
        onNotify("Success", `${resource.slice(0, 1).toUpperCase()}${resource.slice(1)} record saved.`);
    };

    if (view === "planning") {
        const expenseCategoryOptions = (workspace.expenseCategories || []).map((category) => ({
            value: category.id,
            label: category.category_name
        }));
        const budgetOptions = (workspace.budgets || []).map((budget) => ({
            value: budget.id,
            label: budget.budget_name
        }));
        const vendorSelectOptions = vendorOptions.map((vendor) => ({
            value: vendor.id,
            label: vendor.vendor_name
        }));

        return (
            <Stack spacing={3}>
                <EventRecordSection
                    title="Event Tasks"
                    description="Assign and track all planning work for this event."
                    rows={workspace.tasks}
                    error={workspace.errors.tasks}
                    fields={[
                        { name: "task_name", label: "Task Name", required: true },
                        { name: "description", label: "Description", type: "multiline" },
                        { name: "priority", label: "Priority", type: "select", options: ["Low", "Medium", "High", "Critical"] },
                        { name: "status", label: "Status", type: "select", options: statusOptions },
                        { name: "start_date", label: "Start Date", type: "datetime-local" },
                        { name: "due_date", label: "Due Date", type: "datetime-local" },
                        { name: "progress_percent", label: "Progress (%)", type: "number", inputProps: { min: 0, max: 100 } },
                        { name: "milestone", label: "Treat as milestone", type: "boolean" },
                        { name: "remarks", label: "Remarks", type: "multiline" }
                    ]}
                    columns={[
                        { field: "task_name", headerName: "Task", flex: 1, minWidth: 190 },
                        { field: "priority", headerName: "Priority", width: 100 },
                        { field: "status", headerName: "Status", width: 130 },
                        { field: "due_date", headerName: "Due", width: 130, valueFormatter: (value) => formatDate(value) },
                        { field: "progress_percent", headerName: "Progress", width: 100, valueFormatter: (value) => `${value || 0}%` }
                    ]}
                    defaults={{ priority: "Medium", status: "Pending", progress_percent: 0, milestone: false }}
                    addLabel="Add Task"
                    onSave={(values, id) => saveRecord("tasks", values, id)}
                />

                <EventRecordSection
                    title="Checklists"
                    description="Mandatory checklist items must be complete before the event can be closed."
                    rows={workspace.checklists}
                    error={workspace.errors.checklists}
                    fields={[
                        { name: "checklist_item", label: "Checklist Item", required: true },
                        { name: "due_date", label: "Due Date", type: "datetime-local" },
                        { name: "is_mandatory", label: "Mandatory", type: "boolean" },
                        { name: "is_completed", label: "Completed", type: "boolean" },
                        { name: "remarks", label: "Remarks", type: "multiline" }
                    ]}
                    columns={[
                        { field: "checklist_item", headerName: "Item", flex: 1, minWidth: 220 },
                        { field: "is_mandatory", headerName: "Mandatory", width: 110, valueFormatter: (value) => value ? "Yes" : "No" },
                        { field: "is_completed", headerName: "Completed", width: 110, valueFormatter: (value) => value ? "Yes" : "No" },
                        { field: "due_date", headerName: "Due", width: 130, valueFormatter: (value) => formatDate(value) }
                    ]}
                    defaults={{ is_mandatory: true, is_completed: false }}
                    addLabel="Add Checklist Item"
                    onSave={(values, id) => saveRecord("checklists", values, id)}
                />

                <EventRecordSection
                    title="Milestones"
                    description="Track planning milestones and preparation progress."
                    rows={workspace.milestones}
                    error={workspace.errors.milestones}
                    fields={[
                        { name: "milestone_name", label: "Milestone", required: true },
                        { name: "description", label: "Description", type: "multiline" },
                        { name: "target_date", label: "Target Date", type: "datetime-local", required: true },
                        { name: "completed_date", label: "Completed Date", type: "datetime-local" },
                        { name: "status", label: "Status", type: "select", options: ["Pending", "In Progress", "Completed", "Delayed", "Cancelled"] },
                        { name: "progress_percent", label: "Progress (%)", type: "number", inputProps: { min: 0, max: 100 } },
                        { name: "remarks", label: "Remarks", type: "multiline" }
                    ]}
                    columns={[
                        { field: "milestone_name", headerName: "Milestone", flex: 1, minWidth: 190 },
                        { field: "target_date", headerName: "Target", width: 130, valueFormatter: (value) => formatDate(value) },
                        { field: "status", headerName: "Status", width: 130 },
                        { field: "progress_percent", headerName: "Progress", width: 100, valueFormatter: (value) => `${value || 0}%` }
                    ]}
                    defaults={{ status: "Pending", progress_percent: 0 }}
                    addLabel="Add Milestone"
                    onSave={(values, id) => saveRecord("milestones", values, id)}
                />

                <EventRecordSection
                    title="Estimated Budgets"
                    description="Create budget versions and compare allocated and spent amounts."
                    rows={workspace.budgets}
                    error={workspace.errors.budgets}
                    fields={[
                        { name: "budget_name", label: "Budget Name", required: true },
                        { name: "budget_type", label: "Budget Type", type: "select", options: ["Initial", "Revised", "Final"] },
                        { name: "total_budget", label: "Total Budget", type: "number", required: true },
                        { name: "status", label: "Status", type: "select", options: ["Draft", "Approved", "Active", "Closed", "Cancelled"] },
                        { name: "notes", label: "Notes", type: "multiline" }
                    ]}
                    columns={[
                        { field: "budget_code", headerName: "Budget ID", width: 190 },
                        { field: "budget_name", headerName: "Budget", flex: 1, minWidth: 180 },
                        { field: "budget_type", headerName: "Type", width: 100 },
                        { field: "total_budget", headerName: "Total", width: 140, valueFormatter: (value) => formatCurrency(value) },
                        { field: "total_spent", headerName: "Spent", width: 140, valueFormatter: (value) => formatCurrency(value) },
                        { field: "status", headerName: "Status", width: 110 }
                    ]}
                    defaults={{ budget_type: "Initial", total_budget: 0, status: "Draft", notes: "" }}
                    addLabel="Create Budget"
                    allowEdit={false}
                    onSave={async (values) => {
                        await createBudget({ eventId: event.id, values });
                        await onRefresh();
                        onNotify("Success", "Budget created.");
                    }}
                />

                <EventRecordSection
                    title="Detailed Expenses"
                    description="Record categorized expenses, payment status, and budget allocation. Attach the receipt in the Documents tab."
                    rows={workspace.expenses}
                    error={workspace.errors.expenses}
                    fields={[
                        { name: "category_id", label: "Expense Category", type: "select", options: expenseCategoryOptions, required: true },
                        { name: "budget_id", label: "Budget", type: "select", options: [{ value: "", label: "No budget" }, ...budgetOptions] },
                        { name: "vendor_id", label: "Vendor", type: "select", options: [{ value: "", label: "No vendor" }, ...vendorSelectOptions] },
                        { name: "expense_date", label: "Expense Date", type: "date", required: true },
                        { name: "description", label: "Description", type: "multiline", required: true },
                        { name: "amount", label: "Amount", type: "number", required: true },
                        { name: "tax_amount", label: "Tax", type: "number" },
                        { name: "payment_mode", label: "Payment Mode", type: "select", options: ["Cash", "Bank Transfer", "Cheque", "Card", "UPI", "Other"] },
                        { name: "payment_status", label: "Payment Status", type: "select", options: ["Pending", "Paid", "Partially Paid", "Cancelled"] },
                        { name: "paid_amount", label: "Paid Amount", type: "number" },
                        { name: "expense_status", label: "Expense Status", type: "select", options: ["Draft", "Submitted", "Approved", "Rejected", "Paid"] },
                        { name: "remarks", label: "Remarks", type: "multiline" }
                    ]}
                    columns={[
                        { field: "expense_code", headerName: "Expense ID", width: 190 },
                        { field: "expense_date", headerName: "Date", width: 120, valueFormatter: (value) => formatDate(value) },
                        { field: "category_name", headerName: "Category", width: 140, valueGetter: (value, row) => row.category?.category_name || "-" },
                        { field: "description", headerName: "Description", flex: 1, minWidth: 180 },
                        { field: "total_amount", headerName: "Total", width: 130, valueFormatter: (value) => formatCurrency(value) },
                        { field: "payment_status", headerName: "Payment", width: 130 },
                        { field: "expense_status", headerName: "Status", width: 110 }
                    ]}
                    defaults={{ expense_date: new Date().toISOString().split("T")[0], amount: 0, tax_amount: 0, paid_amount: 0, payment_status: "Pending", expense_status: "Draft" }}
                    addLabel="Record Expense"
                    allowEdit={false}
                    onSave={async (values) => {
                        await saveExpense({ eventId: event.id, values });
                        await onRefresh();
                        onNotify("Success", "Expense recorded.");
                    }}
                />
            </Stack>
        );
    }

    if (view === "changes") {
        return (
            <Stack spacing={3}>
                <EventRecordSection
                    title="Customer Change Requests"
                    description="Track changes, upgrades, postponements, cancellations, and cost impact after booking."
                    rows={workspace.changes}
                    error={workspace.errors.changes}
                    fields={[
                        { name: "request_type", label: "Request Type", type: "select", options: ["Change", "Additional Service", "Upgrade", "Downgrade", "Postpone", "Cancel"], required: true },
                        { name: "title", label: "Title", required: true },
                        { name: "description", label: "Description", type: "multiline", required: true },
                        { name: "estimated_cost_impact", label: "Estimated Cost Impact", type: "number" },
                        { name: "approved_cost", label: "Approved Cost", type: "number" },
                        { name: "status", label: "Status", type: "select", options: ["Pending", "Under Review", "Approved", "Rejected", "Completed"] },
                        { name: "implementation_date", label: "Implementation Date", type: "datetime-local" },
                        { name: "remarks", label: "Remarks", type: "multiline" }
                    ]}
                    columns={[
                        { field: "request_type", headerName: "Type", width: 150 },
                        { field: "title", headerName: "Request", flex: 1, minWidth: 210 },
                        { field: "estimated_cost_impact", headerName: "Est. Impact", width: 140, valueFormatter: (value) => formatCurrency(value) },
                        { field: "approved_cost", headerName: "Approved", width: 140, valueFormatter: (value) => formatCurrency(value) },
                        { field: "status", headerName: "Status", width: 130 }
                    ]}
                    defaults={{ request_type: "Change", estimated_cost_impact: 0, approved_cost: "", status: "Pending" }}
                    addLabel="Add Change Request"
                    onSave={(values, id) => saveRecord("changes", values, id)}
                />

                <EventRecordSection
                    title="Additional Services"
                    description="Track extra services and package upgrades requested during planning."
                    rows={workspace.services}
                    error={workspace.errors.services}
                    fields={[
                        { name: "service_name", label: "Service Name", required: true },
                        { name: "service_category", label: "Category", required: true },
                        { name: "quantity", label: "Quantity", type: "number", required: true },
                        { name: "unit_price", label: "Unit Price", type: "number", required: true },
                        { name: "approval_status", label: "Approval", type: "select", options: ["Pending", "Approved", "Rejected"] },
                        { name: "billing_status", label: "Billing", type: "select", options: ["Not Billed", "Billed", "Paid"] },
                        { name: "remarks", label: "Remarks", type: "multiline" }
                    ]}
                    columns={[
                        { field: "service_name", headerName: "Service", flex: 1, minWidth: 190 },
                        { field: "service_category", headerName: "Category", width: 140 },
                        { field: "quantity", headerName: "Qty", width: 80 },
                        { field: "total_amount", headerName: "Total", width: 140, valueFormatter: (value) => formatCurrency(value) },
                        { field: "approval_status", headerName: "Approval", width: 120 },
                        { field: "billing_status", headerName: "Billing", width: 120 }
                    ]}
                    defaults={{ quantity: 1, unit_price: 0, approval_status: "Pending", billing_status: "Not Billed" }}
                    addLabel="Add Service"
                    onSave={(values, id) => saveRecord("services", values, id)}
                />
            </Stack>
        );
    }

    if (view === "team") {
        const customerOptions = (workspace.customerOptions || []).map((customer) => ({
            value: customer.id,
            label: `${customer.display_name} (${customer.customer_code})`
        }));
        const employeeOptions = (workspace.userOptions || []).map((employee) => ({
            value: employee.id,
            label: `${employee.full_name}${employee.designation ? ` · ${employee.designation}` : ""}`
        }));
        const assignmentStatuses = ["Assigned", "Confirmed", "In Progress", "Completed", "Relieved", "Cancelled"];
        const attendanceStatuses = ["Pending", "Present", "Absent", "Partial", "Completed", "Cancelled"];

        return (
            <Stack spacing={3}>
                <EventRecordSection
                    title="Event Customers & Contacts"
                    description="Associate multiple customers as primary, secondary, billing, decision-making, or emergency contacts."
                    rows={workspace.customers}
                    error={workspace.errors.customers}
                    fields={[
                        { name: "customer_id", label: "Customer", type: "select", options: customerOptions, required: true },
                        { name: "customer_role", label: "Role", type: "select", options: ["Secondary", "Billing", "Decision Maker", "Emergency Contact"], required: true },
                        { name: "remarks", label: "Remarks", type: "multiline" }
                    ]}
                    columns={[
                        { field: "customer_name", headerName: "Customer", flex: 1, minWidth: 190, valueGetter: (value, row) => row.customer?.display_name || "-" },
                        { field: "customer_role", headerName: "Role", width: 150 },
                        { field: "phone", headerName: "Phone", width: 140, valueGetter: (value, row) => row.customer?.phone || "-" },
                        { field: "is_primary", headerName: "Primary", width: 100, valueFormatter: (value) => value ? "Yes" : "No" }
                    ]}
                    defaults={{ customer_id: "", customer_role: "Secondary", remarks: "" }}
                    addLabel="Link Customer"
                    onSave={(values, id) => saveRecord("customers", values, id)}
                />

                <EventRecordSection
                    title="Event Manager"
                    description="Assign one active employee as manager and retain hours, attendance, performance, incentive, and settlement history."
                    rows={workspace.managers}
                    error={workspace.errors.managers || workspace.errors.userOptions}
                    fields={[
                        { name: "employee_id", label: "Manager", type: "select", options: employeeOptions, required: true },
                        { name: "role", label: "Role", required: true },
                        { name: "assigned_date", label: "Assigned Date", type: "datetime-local" },
                        { name: "relieved_date", label: "Relieved Date", type: "datetime-local" },
                        { name: "status", label: "Status", type: "select", options: assignmentStatuses, required: true },
                        { name: "hours_worked", label: "Hours Worked", type: "number", inputProps: { min: 0, step: 0.5 } },
                        { name: "attendance_status", label: "Attendance", type: "select", options: attendanceStatuses },
                        { name: "performance_rating", label: "Performance Rating (1-5)", type: "number", inputProps: { min: 1, max: 5, step: 0.1 } },
                        { name: "incentive_eligible", label: "Eligible for incentive", type: "boolean" },
                        { name: "incentive_rate", label: "Incentive Rate (%)", type: "number", inputProps: { min: 0, max: 100, step: 0.01 } },
                        { name: "incentive_amount", label: "Incentive Amount", type: "number", inputProps: { min: 0, step: 0.01 } },
                        { name: "payment_amount", label: "Agreed Payment", type: "number", inputProps: { min: 0, step: 0.01 } },
                        { name: "payment_status", label: "Payment Status", type: "select", options: ["Pending", "Partially Paid", "Paid", "Cancelled"] },
                        { name: "notes", label: "Notes", type: "multiline" }
                    ]}
                    columns={[
                        { field: "manager_name", headerName: "Manager", flex: 1, minWidth: 190, valueGetter: (value, row) => row.employee?.full_name || "-" },
                        { field: "designation", headerName: "Designation", width: 160, valueGetter: (value, row) => row.employee?.designation || "-" },
                        { field: "assigned_date", headerName: "Assigned", width: 130, valueFormatter: (value) => formatDate(value) },
                        { field: "status", headerName: "Status", width: 125 },
                        { field: "hours_worked", headerName: "Hours", width: 90 },
                        { field: "performance_rating", headerName: "Rating", width: 90, valueFormatter: (value) => value ? `${value}/5` : "-" },
                        { field: "incentive_amount", headerName: "Incentive", width: 125, valueFormatter: (value) => formatCurrency(value) }
                    ]}
                    defaults={{ employee_id: "", role: "Event Manager", assigned_date: new Date().toISOString().slice(0, 16), relieved_date: "", status: "Assigned", hours_worked: 0, attendance_status: "Pending", performance_rating: "", incentive_eligible: true, incentive_rate: 0, incentive_amount: 0, payment_amount: 0, payment_status: "Pending", notes: "" }}
                    addLabel="Assign Manager"
                    onSave={(values, id) => saveRecord("managers", values, id)}
                />

                <EventRecordSection
                    title="Supporting Staff"
                    description="Assign multiple employees and track each person's hours, attendance, performance, incentive eligibility, and settlement."
                    rows={workspace.staff}
                    error={workspace.errors.staff || workspace.errors.userOptions}
                    fields={[
                        { name: "employee_id", label: "Employee", type: "select", options: employeeOptions, required: true },
                        { name: "role", label: "Role", required: true },
                        { name: "assigned_date", label: "Assigned Date", type: "datetime-local" },
                        { name: "relieved_date", label: "Relieved Date", type: "datetime-local" },
                        { name: "status", label: "Status", type: "select", options: assignmentStatuses, required: true },
                        { name: "hours_worked", label: "Hours Worked", type: "number", inputProps: { min: 0, step: 0.5 } },
                        { name: "attendance_status", label: "Attendance", type: "select", options: attendanceStatuses },
                        { name: "performance_rating", label: "Performance Rating (1-5)", type: "number", inputProps: { min: 1, max: 5, step: 0.1 } },
                        { name: "incentive_eligible", label: "Eligible for incentive", type: "boolean" },
                        { name: "incentive_rate", label: "Incentive Rate (%)", type: "number", inputProps: { min: 0, max: 100, step: 0.01 } },
                        { name: "incentive_amount", label: "Incentive Amount", type: "number", inputProps: { min: 0, step: 0.01 } },
                        { name: "payment_amount", label: "Agreed Payment", type: "number", inputProps: { min: 0, step: 0.01 } },
                        { name: "payment_status", label: "Payment Status", type: "select", options: ["Pending", "Partially Paid", "Paid", "Cancelled"] },
                        { name: "notes", label: "Notes", type: "multiline" }
                    ]}
                    columns={[
                        { field: "staff_name", headerName: "Staff", flex: 1, minWidth: 180, valueGetter: (value, row) => row.employee?.full_name || "-" },
                        { field: "role", headerName: "Role", width: 150 },
                        { field: "attendance_status", headerName: "Attendance", width: 130 },
                        { field: "hours_worked", headerName: "Hours", width: 90 },
                        { field: "performance_rating", headerName: "Rating", width: 90, valueFormatter: (value) => value ? `${value}/5` : "-" },
                        { field: "payment_amount", headerName: "Amount", width: 130, valueFormatter: (value) => formatCurrency(value) },
                        { field: "payment_status", headerName: "Payment", width: 130 }
                    ]}
                    defaults={{ employee_id: "", role: "Supporting Staff", assigned_date: new Date().toISOString().slice(0, 16), relieved_date: "", status: "Assigned", hours_worked: 0, attendance_status: "Pending", performance_rating: "", incentive_eligible: true, incentive_rate: 0, incentive_amount: 0, payment_amount: 0, payment_status: "Pending", notes: "" }}
                    addLabel="Assign Staff"
                    onSave={(values, id) => saveRecord("staff", values, id)}
                />

                <EventRecordSection
                    title="Post-event Feedback"
                    description="Record customer feedback after event completion."
                    rows={workspace.feedback}
                    error={workspace.errors.feedback}
                    fields={[
                        { name: "customer_id", label: "Customer", type: "select", options: [{ value: "", label: "Not specified" }, ...customerOptions] },
                        { name: "feedback_type", label: "Feedback Type", type: "select", options: ["Customer", "Vendor", "Internal"] },
                        { name: "overall_rating", label: "Overall Rating (1-5)", type: "number", inputProps: { min: 1, max: 5 } },
                        { name: "service_rating", label: "Service Rating (1-5)", type: "number", inputProps: { min: 1, max: 5 } },
                        { name: "professionalism_rating", label: "Professionalism (1-5)", type: "number", inputProps: { min: 1, max: 5 } },
                        { name: "communication_rating", label: "Communication (1-5)", type: "number", inputProps: { min: 1, max: 5 } },
                        { name: "would_recommend", label: "Would recommend", type: "boolean" },
                        { name: "comments", label: "Comments", type: "multiline" },
                        { name: "improvement_suggestions", label: "Improvement Suggestions", type: "multiline" }
                    ]}
                    columns={[
                        { field: "customer_name", headerName: "Customer", flex: 1, minWidth: 180, valueGetter: (value, row) => row.customer?.display_name || row.feedback_type },
                        { field: "overall_rating", headerName: "Overall", width: 100, valueFormatter: (value) => value ? `${value}/5` : "-" },
                        { field: "service_rating", headerName: "Service", width: 100, valueFormatter: (value) => value ? `${value}/5` : "-" },
                        { field: "would_recommend", headerName: "Recommend", width: 120, valueFormatter: (value) => value === null ? "-" : value ? "Yes" : "No" },
                        { field: "submitted_at", headerName: "Submitted", width: 130, valueFormatter: (value) => formatDate(value) }
                    ]}
                    defaults={{ customer_id: "", feedback_type: "Customer", would_recommend: true }}
                    addLabel="Record Feedback"
                    onSave={(values, id) => saveRecord("feedback", values, id)}
                />

                <EventRecordSection
                    title="Status History"
                    description="The complete event lifecycle and the reason for each important transition."
                    rows={workspace.statusHistory}
                    error={workspace.errors.statusHistory}
                    columns={[
                        { field: "previous_status", headerName: "From", width: 140, valueFormatter: (value) => value || "Created" },
                        { field: "new_status", headerName: "To", width: 140 },
                        { field: "change_reason", headerName: "Reason", flex: 1, minWidth: 220 },
                        { field: "changed_at", headerName: "Changed", width: 160, valueFormatter: (value) => value ? new Date(value).toLocaleString("en-IN") : "-" }
                    ]}
                    readOnly
                    emptyMessage="No lifecycle changes have been recorded yet."
                />
            </Stack>
        );
    }

    if (view === "documents") {
        return (
            <EventRecordSection
                title="Event Documents"
                description="Store contracts, designs, plans, receipts, and customer-visible links."
                rows={workspace.documents}
                error={workspace.errors.documents}
                fields={[
                    { name: "document_name", label: "Document Name", required: true },
                    { name: "document_type", label: "Document Type", type: "select", options: ["Contract", "Quotation", "Design", "Event Plan", "Invoice", "Receipt", "Brief", "Other"] },
                    { name: "file_url", label: "File URL", required: true, helperText: "Link to the file in your approved storage location." },
                    { name: "mime_type", label: "File Type" },
                    { name: "version_no", label: "Version", type: "number" },
                    { name: "is_customer_visible", label: "Visible to customer", type: "boolean" },
                    { name: "description", label: "Description", type: "multiline" }
                ]}
                columns={[
                    { field: "document_name", headerName: "Document", flex: 1, minWidth: 190 },
                    { field: "document_type", headerName: "Type", width: 140 },
                    { field: "version_no", headerName: "Version", width: 90 },
                    { field: "is_customer_visible", headerName: "Customer", width: 110, valueFormatter: (value) => value ? "Visible" : "Internal" },
                    { field: "created_at", headerName: "Added", width: 130, valueFormatter: (value) => formatDate(value) }
                ]}
                defaults={{ document_type: "Other", file_url: "", version_no: 1, is_customer_visible: false }}
                addLabel="Add Document Link"
                onSave={(values, id) => saveRecord("documents", values, id)}
            />
        );
    }

    return (
        <EventRecordSection
            title="Event Notes"
            description="Keep customer requirements, planning decisions, meetings, issues, and resolutions with the event."
            rows={workspace.notes}
            error={workspace.errors.notes}
            fields={[
                { name: "note_type", label: "Note Type", type: "select", options: ["General", "Planning", "Customer", "Vendor", "Internal", "Meeting", "Issue", "Resolution"] },
                { name: "title", label: "Title" },
                { name: "note", label: "Note", type: "multiline", required: true },
                { name: "is_private", label: "Private note", type: "boolean" }
            ]}
            columns={[
                { field: "note_type", headerName: "Type", width: 120 },
                { field: "title", headerName: "Title", flex: 1, minWidth: 180 },
                { field: "note", headerName: "Note", flex: 2, minWidth: 260 },
                { field: "is_private", headerName: "Visibility", width: 110, valueFormatter: (value) => value ? "Private" : "Shared" },
                { field: "created_at", headerName: "Added", width: 130, valueFormatter: (value) => formatDate(value) }
            ]}
            defaults={{ note_type: "General", title: "", note: "", is_private: false }}
            addLabel="Add Note"
            onSave={(values, id) => saveRecord("notes", values, id)}
        />
    );
};

export default EventOperationsWorkspace;
