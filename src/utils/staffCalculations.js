/**
 * Centralized, reusable incentive calculations for the Employee
 * Details "Incentive Summary" tab. All derived from real columns —
 * event_staff.payment_amount (what's owed per assignment) and
 * staff_payments.amount/payment_status (what's actually been paid).
 * Nothing here is a stored/duplicated total; it's computed fresh from
 * the underlying records every time, so it can never drift.
 */

const sum = (rows, selector) =>
    rows.reduce((total, row) => total + Number(selector(row) || 0), 0);

const isSameMonth = (dateStr, reference) => {
    if (!dateStr) return false;
    const date = new Date(dateStr);
    return date.getMonth() === reference.getMonth() && date.getFullYear() === reference.getFullYear();
};

const isSameYear = (dateStr, reference) => {
    if (!dateStr) return false;
    return new Date(dateStr).getFullYear() === reference.getFullYear();
};

export const calculateIncentiveSummary = (assignments = [], payments = []) => {
    const now = new Date();

    const isManagerRow = (row) => (row.role || "").toLowerCase() === "manager";

    const lifetimeTotal = sum(assignments, (a) => a.payment_amount);
    const managerTotal = sum(assignments.filter(isManagerRow), (a) => a.payment_amount);
    const staffTotal = sum(assignments.filter((a) => !isManagerRow(a)), (a) => a.payment_amount);

    const monthlyTotal = sum(
        assignments.filter((a) => isSameMonth(a.assigned_date, now)),
        (a) => a.payment_amount
    );

    const yearlyTotal = sum(
        assignments.filter((a) => isSameYear(a.assigned_date, now)),
        (a) => a.payment_amount
    );

    const paidTotal = sum(
        payments.filter((p) => p.payment_status === "Completed"),
        (p) => p.amount
    );

    const pendingTotal = Math.max(lifetimeTotal - paidTotal, 0);

    return {
        lifetimeTotal,
        managerTotal,
        staffTotal,
        monthlyTotal,
        yearlyTotal,
        paidTotal,
        pendingTotal
    };
};
