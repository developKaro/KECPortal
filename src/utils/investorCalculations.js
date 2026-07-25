/**
 * Centralized, reusable calculations for the investor financial
 * dashboard. Kept in one place so every screen (Investor Details,
 * future Investor List summary, Event Details investor tab) derives
 * numbers the same way.
 *
 * All inputs are the raw rows returned by investorService — nothing
 * here assumes columns beyond what's verified in Supabase:
 *   event_investors: investment_amount, repaid_amount, settlement_status
 *   investor_interest: interest_amount, payment_status
 *   investor_payments: amount, payment_type, status
 *   investor_withdrawals: approved_amount, requested_amount, withdrawal_type, status
 */

const sum = (rows, selector) =>
    rows.reduce((total, row) => total + Number(selector(row) || 0), 0);

export const calculateInvestorSummary = ({
    investor,
    assignments = [],
    interestRecords = [],
    payments = [],
    withdrawals = []
}) => {
    const totalInvestment = Number(investor?.total_investment || 0);
    const availableBalance = Number(investor?.available_balance || 0);

    const totalAssigned = sum(assignments, (a) => a.investment_amount);
    const totalRepaid = sum(assignments, (a) => a.repaid_amount);
    const outstandingPrincipal = Math.max(totalAssigned - totalRepaid, 0);

    const totalInterestEarned = sum(interestRecords, (i) => i.interest_amount);
    const totalInterestPaid = sum(
        payments.filter((p) => p.payment_type === "Interest Payment" && p.status === "Completed"),
        (p) => p.amount
    );
    const pendingInterest = Math.max(totalInterestEarned - totalInterestPaid, 0);

    const totalPrincipalWithdrawn = sum(
        payments.filter((p) => p.payment_type === "Principal Withdrawal" && p.status === "Completed"),
        (p) => p.amount
    );

    const pendingWithdrawalRequests = withdrawals.filter(
        (w) => w.status === "Requested" || w.status === "Approved"
    );

    const activeInvestments = assignments.filter(
        (a) => a.settlement_status === "Active" || a.settlement_status === "Pending"
    ).length;

    const completedInvestments = assignments.filter(
        (a) => a.settlement_status === "Completed" || a.settlement_status === "Closed"
    ).length;

    return {
        totalInvestment,
        availableBalance,
        totalAssigned,
        outstandingPrincipal,
        totalInterestEarned,
        totalInterestPaid,
        pendingInterest,
        totalPrincipalWithdrawn,
        pendingWithdrawalRequests: pendingWithdrawalRequests.length,
        activeInvestments,
        completedInvestments
    };
};

/**
 * Merges investments, event assignments, interest, payments, and
 * withdrawals into a single date-ordered ledger (passbook style).
 * Running balance tracks principal movements only (investments in,
 * assignments/withdrawals out); interest rows are informational and
 * carry the balance forward unchanged, matching how the underlying
 * tables separate principal from interest.
 */
export const buildInvestorLedger = ({
    investments = [],
    assignments = [],
    events = [],
    interestRecords = [],
    payments = [],
    withdrawals = []
}) => {
    const eventNameById = events.reduce((map, event) => {
        map[event.id] = event.event_name;
        return map;
    }, {});

    const entries = [
        ...investments.map((row) => ({
            id: `investment-${row.id}`,
            date: row.investment_date,
            type: "Investment",
            event: "-",
            debit: 0,
            credit: Number(row.amount || 0),
            notes: row.remarks || row.investment_type,
            affectsPrincipal: true
        })),
        ...assignments.map((row) => ({
            id: `assignment-${row.id}`,
            date: row.created_at?.split("T")[0],
            type: "Event Assignment",
            event: eventNameById[row.event_id] || "-",
            debit: Number(row.investment_amount || 0),
            credit: 0,
            notes: row.remarks || `Interest rate ${row.interest_rate || 0}%`,
            affectsPrincipal: true
        })),
        ...assignments
            .filter((row) => Number(row.repaid_amount || 0) > 0)
            .map((row) => ({
                id: `repayment-${row.id}`,
                date: row.updated_at?.split("T")[0],
                type: "Principal Returned",
                event: eventNameById[row.event_id] || "-",
                debit: 0,
                credit: Number(row.repaid_amount || 0),
                notes: "Principal repaid from event",
                affectsPrincipal: true
            })),
        ...interestRecords.map((row) => ({
            id: `interest-${row.id}`,
            date: row.paid_date || row.interest_period_to,
            type: row.payment_status === "Paid" ? "Interest Paid" : "Interest Accrued",
            event: eventNameById[row.event_id] || "-",
            debit: 0,
            credit: Number(row.interest_amount || 0),
            notes: row.remarks || `Period: ${row.interest_period_from || "-"} to ${row.interest_period_to || "-"}`,
            affectsPrincipal: false
        })),
        ...payments
            .filter((row) => row.payment_type === "Principal Withdrawal")
            .map((row) => ({
                id: `withdrawal-payment-${row.id}`,
                date: row.payment_date,
                type: "Principal Withdrawal",
                event: "-",
                debit: Number(row.amount || 0),
                credit: 0,
                notes: row.remarks || row.reference_number,
                affectsPrincipal: true
            })),
        ...payments
            .filter((row) => row.payment_type !== "Principal Withdrawal")
            .map((row) => ({
                id: `payment-${row.id}`,
                date: row.payment_date,
                type: row.payment_type || "Payment",
                event: "-",
                debit: 0,
                credit: Number(row.amount || 0),
                notes: row.remarks || `${row.status}${row.reference_number ? " — Ref: " + row.reference_number : ""}`,
                affectsPrincipal: false
            })),
        ...withdrawals.map((row) => ({
            id: `withdrawal-request-${row.id}`,
            date: row.request_date,
            type: `Withdrawal Request (${row.withdrawal_type})`,
            event: "-",
            debit: 0,
            credit: 0,
            notes: `Status: ${row.status}${row.reason ? " — " + row.reason : ""}`,
            affectsPrincipal: false
        }))
    ].filter((entry) => entry.date);

    entries.sort((a, b) => new Date(a.date) - new Date(b.date));

    let runningBalance = 0;

    return entries.map((entry) => {
        if (entry.affectsPrincipal) {
            runningBalance += entry.credit - entry.debit;
        }

        return {
            ...entry,
            runningBalance: entry.affectsPrincipal ? runningBalance : null
        };
    });
};
