import { supabase } from "./supabase";

export const EXPENSE_RECEIPT_BUCKET = "expense-receipts";

const amount = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
};

const today = () => new Date().toISOString().split("T")[0];

const uniqueCode = (prefix) => {
    const timestamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${prefix}-${timestamp}-${suffix}`;
};

const messageForStorageError = (error) => {
    const message = error?.message || "Unable to access receipt storage.";
    if (/row-level security|unauthorized|jwt|permission/i.test(message)) {
        return "Sign in with an authorised finance account to upload or view private receipts.";
    }
    return message;
};

const EMPLOYEE_FINANCE_ACCESS_NOTICE = "Sign in with an authorised finance account to include employee salaries and incentives.";
const isEmployeeAccessRestriction = (message = "") => /permission denied for table (employees|employee_payments|employee_incentives)|row-level security.*employee/i.test(message);

const EXPENSE_SELECT = `
    *,
    category:category_id(id,category_code,category_name,category_type),
    event:event_id(id,event_code,event_name,event_date,status,primary_customer_id),
    customer:customer_id(id,customer_code,display_name),
    employee:employee_id(id,employee_code,full_name),
    vendor:vendor_id(id,vendor_code,vendor_name),
    investor:investor_id(id,investor_code,investor_name)
`;

const LEGACY_EXPENSE_SELECT = `
    *,
    category:category_id(id,category_code,category_name,category_type),
    event:event_id(id,event_code,event_name,event_date,status,primary_customer_id),
    vendor:vendor_id(id,vendor_code,vendor_name)
`;

const addSignedReceiptUrl = async (expense) => {
    if (!expense.receipt_path) return expense;
    const { data, error } = await supabase.storage
        .from(EXPENSE_RECEIPT_BUCKET)
        .createSignedUrl(expense.receipt_path, 60 * 30);
    return {
        ...expense,
        receipt_signed_url: data?.signedUrl || null,
        receipt_access_error: error ? messageForStorageError(error) : null
    };
};

export const getExpenses = async () => {
    let result = await supabase
        .from("expenses")
        .select(EXPENSE_SELECT)
        .is("deleted_at", null)
        .order("expense_date", { ascending: false });

    if (result.error && /customer_id|employee_id|investor_id|deleted_at|relationship|permission denied for table employees/i.test(result.error.message)) {
        const employeeJoinRestricted = /permission denied for table employees/i.test(result.error.message);
        let fallbackQuery = supabase
            .from("expenses")
            .select(LEGACY_EXPENSE_SELECT)
            .order("expense_date", { ascending: false });
        if (employeeJoinRestricted) fallbackQuery = fallbackQuery.is("deleted_at", null);
        result = await fallbackQuery;
    }

    if (result.error) throw new Error(result.error.message);
    return Promise.all((result.data || []).map(addSignedReceiptUrl));
};

const loadEmployees = async () => {
    const employees = await supabase
        .from("employees")
        .select("id,employee_code,full_name,status")
        .is("deleted_at", null)
        .order("full_name");
    if (!employees.error) return employees.data || [];

    // Employee records are intentionally protected. Public legacy finance pages
    // can still load their non-sensitive ledger data without exposing this list.
    if (/permission denied|row-level security|unauthorized|jwt/i.test(employees.error.message)) {
        return [];
    }

    const users = await supabase
        .from("users")
        .select("id,employee_code,full_name,status")
        .order("full_name");
    if (users.error) throw new Error(users.error.message);
    return users.data || [];
};

export const getExpenseWorkspace = async () => {
    const [expenses, categories, events, customers, vendors, investors, employees] = await Promise.all([
        getExpenses(),
        supabase.from("expense_categories").select("id,category_code,category_name,category_type").eq("is_active", true).order("category_name"),
        supabase.from("events").select("id,event_code,event_name,event_date,status,primary_customer_id").neq("status", "Cancelled").order("event_date", { ascending: false }),
        supabase.from("customers").select("id,customer_code,display_name").eq("is_active", true).order("display_name"),
        supabase.from("vendors").select("id,vendor_code,vendor_name,status").in("status", ["Active", "Preferred"]).order("vendor_name"),
        supabase.from("investors").select("id,investor_code,investor_name,status").neq("status", "Closed").order("investor_name"),
        loadEmployees()
    ]);

    const lookups = { categories, events, customers, vendors, investors };
    Object.entries(lookups).forEach(([key, result]) => {
        if (result.error) throw new Error(`Unable to load ${key}: ${result.error.message}`);
    });

    return {
        expenses,
        categories: categories.data || [],
        events: events.data || [],
        customers: customers.data || [],
        vendors: vendors.data || [],
        investors: investors.data || [],
        employees
    };
};

const normalizeExpense = (values) => {
    const baseAmount = amount(values.amount);
    const taxAmount = amount(values.tax_amount);
    const totalAmount = baseAmount + taxAmount;
    const paidAmount = amount(values.paid_amount);

    if (!values.category_id) throw new Error("Expense category is required.");
    if (!String(values.description || "").trim()) throw new Error("Description is required.");
    if (baseAmount <= 0) throw new Error("Expense amount must be greater than zero.");
    if (taxAmount < 0) throw new Error("Tax amount cannot be negative.");
    if (paidAmount < 0 || paidAmount > totalAmount) {
        throw new Error("Paid amount must be between zero and the total expense amount.");
    }
    if (paidAmount > 0 && !values.payment_mode) {
        throw new Error("Payment method is required when a paid amount is recorded.");
    }

    const paymentStatus = paidAmount >= totalAmount
        ? "Paid"
        : paidAmount > 0
            ? "Partially Paid"
            : values.payment_status === "Cancelled" ? "Cancelled" : "Pending";
    const approvalStatus = values.approval_status || "Pending";
    const requestedExpenseStatus = values.expense_status || "Draft";
    const expenseStatus = paymentStatus === "Paid"
        ? "Paid"
        : approvalStatus === "Rejected"
            ? "Rejected"
            : approvalStatus === "Approved" && ["Draft", "Submitted"].includes(requestedExpenseStatus)
                ? "Approved"
                : requestedExpenseStatus;

    return {
        event_id: values.event_id || null,
        customer_id: values.customer_id || null,
        employee_id: values.employee_id || null,
        vendor_id: values.vendor_id || null,
        investor_id: values.investor_id || null,
        category_id: values.category_id,
        expense_date: values.expense_date || today(),
        description: String(values.description).trim(),
        amount: baseAmount,
        tax_amount: taxAmount,
        //total_amount: totalAmount,
        payment_mode: values.payment_mode || null,
        payment_status: paymentStatus,
        paid_amount: paidAmount,
        expense_status: expenseStatus,
        approval_status: approvalStatus,
        approved_at: approvalStatus === "Approved" ? values.approved_at || new Date().toISOString() : null,
        rejected_reason: approvalStatus === "Rejected" ? values.rejected_reason || null : null,
        receipt_path: values.receipt_path || null,
        receipt_name: values.receipt_name || null,
        receipt_mime_type: values.receipt_mime_type || null,
        receipt_size: values.receipt_size ? Number(values.receipt_size) : null,
        remarks: values.remarks || null
    };
};

export const saveExpense = async ({ id, values }) => {
    const payload = normalizeExpense(values);
    const query = id
        ? supabase.from("expenses").update(payload).eq("id", id)
        : supabase.from("expenses").insert([{ ...payload, expense_code: uniqueCode("EXP") }]);
    const { data, error } = await query.select(EXPENSE_SELECT).single();
    if (error) throw new Error(error.message);
    return addSignedReceiptUrl(data);
};

export const softDeleteExpense = async ({ id, reason }) => {
    if (!id) throw new Error("Expense is required.");
    const { data: current, error: currentError } = await supabase
        .from("expenses")
        .select("remarks")
        .eq("id", id)
        .is("deleted_at", null)
        .single();
    if (currentError) throw new Error(currentError.message);
    const archiveNote = reason ? `Archived: ${reason}` : "Archived from finance ledger";
    const { data, error } = await supabase
        .from("expenses")
        .update({
            deleted_at: new Date().toISOString(),
            remarks: [current.remarks, archiveNote].filter(Boolean).join("\n")
        })
        .eq("id", id)
        .is("deleted_at", null)
        .select("id")
        .single();
    if (error) throw new Error(error.message);
    return data;
};

export const uploadExpenseReceipt = async ({ file, expenseCode }) => {
    if (!file) return null;
    const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
    if (!allowedTypes.has(file.type)) {
        throw new Error("Receipt must be a PDF, JPG, PNG, or WEBP file.");
    }
    if (file.size > 10 * 1024 * 1024) {
        throw new Error("Receipt must be 10 MB or smaller.");
    }

    const extension = file.name.split(".").pop()?.toLowerCase() || "bin";
    const safeCode = String(expenseCode || uniqueCode("EXP")).replace(/[^a-zA-Z0-9_-]/g, "-");
    const path = `${safeCode}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
    const { data, error } = await supabase.storage
        .from(EXPENSE_RECEIPT_BUCKET)
        .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
    if (error) throw new Error(messageForStorageError(error));
    return {
        receipt_path: data.path,
        receipt_name: file.name,
        receipt_mime_type: file.type,
        receipt_size: file.size
    };
};

const optionalRows = async (query) => {
    try {
        const { data, error } = await query;
        return { data: error ? [] : data || [], error: error?.message || null };
    } catch (error) {
        return { data: [], error: error.message };
    }
};

const loadTransactions = async () => {
    let result = await supabase
        .from("payment_transactions")
        .select(`
            *,
            event:event_id(id,event_code,event_name,event_date),
            customer:customer_id(id,customer_code,display_name),
            employee:employee_id(id,employee_code,full_name),
            vendor:vendor_id(id,vendor_code,vendor_name),
            investor:investor_id(id,investor_code,investor_name)
        `)
        .is("deleted_at", null)
        .order("transaction_date", { ascending: false });
    if (result.error && /event_id|customer_id|employee_id|vendor_id|investor_id|deleted_at|relationship|permission denied for table employees/i.test(result.error.message)) {
        const employeeJoinRestricted = /permission denied for table employees/i.test(result.error.message);
        let fallbackQuery = supabase
            .from("payment_transactions")
            .select("*")
            .order("transaction_date", { ascending: false });
        if (employeeJoinRestricted) fallbackQuery = fallbackQuery.is("deleted_at", null);
        result = await fallbackQuery;
    }
    return { data: result.error ? [] : result.data || [], error: result.error?.message || null };
};

const employeeName = (row, employeesById) => row.employee?.full_name
    || row.staff?.full_name
    || row.employee_name
    || row.staff_name
    || employeesById.get(row.employee_id || row.staff_id)?.full_name
    || "-";

const eventLabel = (row, eventsById) => row.event?.event_name
    || row.event_name
    || eventsById.get(row.event_id)?.event_name
    || "-";

const reportRow = ({ id, date, eventId, eventName, employeeId, party, category, status, inflow = 0, outflow = 0, amount: explicitAmount, rowAmount, description, source }) => ({
    id,
    date,
    event_id: eventId || null,
    event_name: eventName || "-",
    employee_id: employeeId || null,
    party: party || "-",
    category: category || "Other",
    status: status || "-",
    inflow: amount(inflow),
    outflow: amount(outflow),
    amount: amount(rowAmount ?? explicitAmount ?? (amount(inflow) || amount(outflow))),
    description: description || "-",
    source
});

export const buildFinanceReportCollections = ({
    events = [],
    eventPayments = [],
    expenses = [],
    employees = [],
    employeePayments = [],
    incentives = [],
    transactions = []
}) => {
    const eventsById = new Map(events.map((event) => [event.id, event]));
    const employeesById = new Map(employees.map((employee) => [employee.id, employee]));
    const revenue = eventPayments
        .filter((payment) => payment.payment_type === "Income")
        .map((payment) => reportRow({
            id: `revenue-${payment.id}`,
            date: payment.payment_date,
            eventId: payment.event_id,
            eventName: eventLabel(payment, eventsById),
            party: payment.event?.customer?.display_name,
            category: payment.payment_category,
            status: "Received",
            inflow: payment.amount,
            rowAmount: payment.amount,
            description: payment.reference_number || payment.remarks,
            source: "Customer payment"
        }));

    const detailedExpenses = expenses.filter((expense) => !expense.deleted_at);
    const refunds = eventPayments.filter((payment) => payment.payment_type === "Expense" && payment.payment_category === "Refund");
    const expenseSource = detailedExpenses.length
        ? [...detailedExpenses, ...refunds]
        : eventPayments.filter((payment) => payment.payment_type === "Expense");
    const expenseRows = expenseSource
        .map((expense) => reportRow({
            id: `expense-${expense.id}`,
            date: expense.expense_date || expense.payment_date,
            eventId: expense.event_id,
            eventName: eventLabel(expense, eventsById),
            party: expense.vendor?.vendor_name || expense.customer?.display_name || expense.investor?.investor_name || employeeName(expense, employeesById),
            category: expense.category?.category_name || expense.payment_category,
            status: expense.payment_status || expense.expense_status,
            outflow: expense.total_amount ?? expense.amount,
            rowAmount: expense.total_amount ?? expense.amount,
            description: expense.description || expense.remarks,
            source: expense.expense_date ? "Expense ledger" : "Payment ledger"
        }));

    const revenueByEvent = new Map();
    revenue.forEach((row) => revenueByEvent.set(row.event_id, amount(revenueByEvent.get(row.event_id)) + row.inflow));
    const expenseByEvent = new Map();
    expenseRows.forEach((row) => expenseByEvent.set(row.event_id, amount(expenseByEvent.get(row.event_id)) + row.outflow));

    const profit = events.map((event) => {
        const eventRevenue = revenueByEvent.get(event.id) ?? amount(event.actual_revenue);
        const eventExpense = expenseByEvent.get(event.id) ?? amount(event.actual_expense);
        return reportRow({
            id: `profit-${event.id}`,
            date: event.event_date,
            eventId: event.id,
            eventName: event.event_name,
            party: event.customer?.display_name,
            category: event.event_type,
            status: event.status,
            inflow: eventRevenue,
            outflow: eventExpense,
            rowAmount: eventRevenue - eventExpense,
            description: eventRevenue - eventExpense >= 0 ? "Profit" : "Loss",
            source: "Event profitability"
        });
    });

    const customerOutstanding = events.map((event) => {
        const expected = amount(event.estimated_revenue);
        const refunded = refunds
            .filter((payment) => payment.event_id === event.id)
            .reduce((total, payment) => total + amount(payment.amount), 0);
        const received = Math.max(amount(revenueByEvent.get(event.id)) - refunded, 0);
        return reportRow({
            id: `outstanding-${event.id}`,
            date: event.event_date,
            eventId: event.id,
            eventName: event.event_name,
            party: event.customer?.display_name,
            category: "Customer balance",
            status: expected - received > 0 ? "Pending" : "Settled",
            rowAmount: Math.max(expected - received, 0),
            description: `Expected ${expected}; received ${received}`,
            source: "Event receivable"
        });
    }).filter((row) => row.amount > 0);

    const salaries = employeePayments.map((payment) => reportRow({
        id: `salary-${payment.id}`,
        date: payment.payment_date || payment.paid_at || payment.created_at,
        eventId: payment.event_id || payment.assignment?.event_id,
        eventName: eventLabel(payment, eventsById),
        employeeId: payment.employee_id || payment.staff_id,
        party: employeeName(payment, employeesById),
        category: payment.payment_type || "Salary",
        status: payment.payment_status || payment.status,
        outflow: payment.amount || payment.paid_amount,
        rowAmount: payment.amount || payment.paid_amount,
        description: payment.reference_number || payment.notes || payment.remarks,
        source: "Employee payment"
    }));

    const incentiveRows = incentives.map((incentive) => reportRow({
        id: `incentive-${incentive.id}`,
        date: incentive.payment_date || incentive.earned_date || incentive.eligible_at || incentive.created_at,
        eventId: incentive.event_id || incentive.assignment?.event_id,
        eventName: eventLabel(incentive, eventsById),
        employeeId: incentive.employee_id || incentive.staff_id,
        party: employeeName(incentive, employeesById),
        category: incentive.incentive_type || "Incentive",
        status: incentive.payment_status || incentive.status,
        outflow: incentive.incentive_amount || incentive.amount,
        rowAmount: incentive.incentive_amount || incentive.amount,
        description: incentive.description || incentive.notes || incentive.remarks,
        source: "Employee incentive"
    }));

    const expenseOutstanding = detailedExpenses.map((expense) => {
        const pending = Math.max(amount(expense.total_amount ?? expense.amount) - amount(expense.paid_amount), 0);
        return reportRow({
            id: `outstanding-expense-${expense.id}`,
            date: expense.expense_date,
            eventId: expense.event_id,
            eventName: eventLabel(expense, eventsById),
            employeeId: expense.employee_id,
            party: expense.vendor?.vendor_name || expense.employee?.full_name || expense.investor?.investor_name,
            category: "Expense payable",
            status: expense.payment_status || "Pending",
            outflow: pending,
            rowAmount: pending,
            description: expense.description,
            source: "Expense payable"
        });
    }).filter((row) => row.amount > 0 && !["Cancelled", "Rejected"].includes(row.status));
    const salaryOutstanding = salaries
        .filter((row) => !["Paid", "Completed", "Processed", "Cancelled", "Rejected"].includes(row.status))
        .map((row) => ({ ...row, id: `outstanding-${row.id}`, category: "Salary payable", source: "Employee payable" }));
    const incentiveOutstanding = incentiveRows
        .filter((row) => !["Paid", "Completed", "Processed", "Cancelled", "Rejected"].includes(row.status))
        .map((row) => ({ ...row, id: `outstanding-${row.id}`, category: "Incentive payable", source: "Employee payable" }));
    const outstanding = [...customerOutstanding, ...expenseOutstanding, ...salaryOutstanding, ...incentiveOutstanding];

    let cashflow = transactions.filter((transaction) => !transaction.deleted_at && transaction.status === "Completed").map((transaction) => reportRow({
        id: `cash-${transaction.id}`,
        date: transaction.transaction_date,
        eventId: transaction.event_id,
        eventName: eventLabel(transaction, eventsById),
        employeeId: transaction.employee_id,
        party: transaction.customer?.display_name
            || transaction.vendor?.vendor_name
            || transaction.investor?.investor_name
            || employeeName(transaction, employeesById),
        category: transaction.category || transaction.transaction_type,
        status: transaction.status,
        inflow: transaction.direction === "Inflow" ? transaction.amount : 0,
        outflow: transaction.direction === "Outflow" ? transaction.amount : 0,
        rowAmount: transaction.amount,
        description: transaction.reference_number || transaction.remarks,
        source: "Payment transaction"
    }));
    if (!cashflow.length) {
        const expenseCashRows = detailedExpenses.length
            ? [
                ...detailedExpenses
                    .filter((expense) => amount(expense.paid_amount) > 0)
                    .map((expense) => reportRow({
                        id: `expense-cash-${expense.id}`,
                        date: expense.expense_date,
                        eventId: expense.event_id,
                        eventName: eventLabel(expense, eventsById),
                        party: expense.vendor?.vendor_name || employeeName(expense, employeesById),
                        category: expense.category?.category_name,
                        status: expense.payment_status,
                        outflow: expense.paid_amount,
                        rowAmount: expense.paid_amount,
                        description: expense.description,
                        source: "Paid expense"
                    })),
                ...expenseRows.filter((row) => row.category === "Refund")
            ]
            : expenseRows;
        const salaryCashRows = salaries.filter((row) => ["Paid", "Completed", "Processed"].includes(row.status));
        const incentiveCashRows = incentiveRows.filter((row) => ["Paid", "Completed", "Processed"].includes(row.status));
        cashflow = [...revenue, ...expenseCashRows, ...salaryCashRows, ...incentiveCashRows];
    }
    cashflow = [...cashflow].sort((left, right) => String(left.date || "").localeCompare(String(right.date || "")));
    let runningBalance = 0;
    cashflow = cashflow.map((row) => {
        runningBalance += row.inflow - row.outflow;
        return { ...row, balance: runningBalance };
    }).reverse();

    return { revenue, expenses: expenseRows, profit, outstanding, salaries, incentives: incentiveRows, cashflow };
};

export const getFinanceReportData = async () => {
    const [events, eventPayments, expenses, employees, employeePayments, staffPayments, incentives, transactions] = await Promise.all([
        optionalRows(supabase.from("events").select("*,customer:primary_customer_id(id,display_name)").order("event_date", { ascending: false })),
        optionalRows(supabase.from("event_payments").select("*,event:event_id(id,event_code,event_name,event_date,primary_customer_id,customer:primary_customer_id(id,display_name)),vendor:vendor_id(id,vendor_name)").order("payment_date", { ascending: false })),
        getExpenses().then((data) => ({ data, error: null })).catch((error) => ({ data: [], error: error.message })),
        loadEmployees().then((data) => ({ data, error: null })).catch((error) => ({ data: [], error: error.message })),
        optionalRows(supabase.from("employee_payments").select("*").order("payment_date", { ascending: false })),
        optionalRows(supabase.from("staff_payments").select("*").order("payment_date", { ascending: false })),
        optionalRows(supabase.from("employee_incentives").select("*").order("created_at", { ascending: false })),
        loadTransactions()
    ]);

    const selectedEmployeePayments = employeePayments.data.length ? employeePayments.data : staffPayments.data;
    const collections = buildFinanceReportCollections({
        events: events.data,
        eventPayments: eventPayments.data,
        expenses: expenses.data,
        employees: employees.data,
        employeePayments: selectedEmployeePayments,
        incentives: incentives.data,
        transactions: transactions.data
    });

    const warnings = [];
    [events, eventPayments, expenses, employees, transactions]
        .filter((result) => result.error)
        .forEach((result) => warnings.push(isEmployeeAccessRestriction(result.error) ? EMPLOYEE_FINANCE_ACCESS_NOTICE : result.error));
    if (employeePayments.error && staffPayments.error) {
        warnings.push(isEmployeeAccessRestriction(employeePayments.error) ? EMPLOYEE_FINANCE_ACCESS_NOTICE : employeePayments.error);
    }
    if (incentives.error && !/does not exist|schema cache/i.test(incentives.error)) {
        warnings.push(isEmployeeAccessRestriction(incentives.error) ? EMPLOYEE_FINANCE_ACCESS_NOTICE : incentives.error);
    }

    return {
        collections,
        events: events.data,
        employees: employees.data,
        warnings: [...new Set(warnings)]
    };
};
