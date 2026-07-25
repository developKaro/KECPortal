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
    investments = [],
    assignments = [],
    interestRecords = [],
    payments = [],
    withdrawals = [],
    bonusRecords = [],
    inventory = [],
    asOfDate = new Date()
}) => {
    const cashInvestment = Number(investor?.total_investment || 0);
    const inventoryValue = sum(inventory, (item) => item.estimated_value);
    const totalInvestment = cashInvestment + inventoryValue;
    const availableBalance = Number(investor?.available_balance || 0);
    const allocatedBalance = Number(investor?.allocated_balance || 0);
    const nonCancelledAssignments = assignments.filter((assignment) => assignment.settlement_status !== "Cancelled");

    const totalAssigned = sum(nonCancelledAssignments, (a) => a.investment_amount);
    const totalRepaid = sum(nonCancelledAssignments, (a) => a.repaid_amount);
    const outstandingPrincipal = Math.max(totalAssigned - totalRepaid, 0);

    const totalInterestEarned = sum(interestRecords, (i) => i.interest_amount);
    const totalInterestPaid = sum(
        payments.filter((p) => p.payment_type === "Interest" && p.status === "Completed"),
        (p) => p.amount
    );
    const pendingInterest = Math.max(totalInterestEarned - totalInterestPaid, 0);

    const totalPrincipalWithdrawn = sum(
        payments.filter((p) => p.payment_type === "Withdrawal" && p.status === "Completed"),
        (p) => p.amount
    );
    const recordedInvestmentTotal = sum(
        investments.filter((investment) => (investment.investment_type || "Cash") === "Cash"),
        (investment) => investment.amount
    );
    const expectedPrincipalBalance = Math.max(recordedInvestmentTotal - totalPrincipalWithdrawn, 0);
    const storedPrincipalBalance = availableBalance + allocatedBalance;
    const reconciliationDifference = storedPrincipalBalance - expectedPrincipalBalance;

    const pendingWithdrawalRequests = withdrawals.filter(
        (w) => ["Requested", "Under Review", "Approved"].includes(w.status)
    );

    const activeInvestments = nonCancelledAssignments.filter(
        (a) => ["Pending", "Partial", "Partially Settled"].includes(a.settlement_status)
    ).length;

    const completedInvestments = nonCancelledAssignments.filter(
        (a) => ["Completed", "Settled"].includes(a.settlement_status)
    ).length;

    const totalBonusEarned = sum(
        bonusRecords.filter((bonus) => ["Eligible", "Paid"].includes(bonus.status)),
        (bonus) => bonus.bonus_amount
    );
    const totalBonusPaid = sum(
        payments.filter((payment) => payment.payment_type === "Bonus" && payment.status === "Completed"),
        (payment) => payment.amount
    );
    const fundedEventIds = new Set(nonCancelledAssignments.map((assignment) => assignment.event_id).filter(Boolean));
    const upcomingPayouts = nonCancelledAssignments.filter(
        (assignment) => assignment.repayment_due_date && !["Completed", "Settled"].includes(assignment.settlement_status)
    ).length + withdrawals.filter((withdrawal) => withdrawal.status === "Approved").length;

    const processedWithdrawalDates = withdrawals
        .filter((withdrawal) => ["Processed", "Completed"].includes(withdrawal.status) && withdrawal.processed_at)
        .map((withdrawal) => new Date(withdrawal.processed_at));
    const investmentDates = investments
        .map((investment) => new Date(`${investment.investment_date}T00:00:00`))
        .filter((date) => !Number.isNaN(date.getTime()));
    const profileStart = investor?.investment_start_date
        ? new Date(`${investor.investment_start_date}T00:00:00`)
        : null;
    const validStartDates = [profileStart, ...investmentDates]
        .filter((date) => date && !Number.isNaN(date.getTime()));
    const initialStart = validStartDates.length
        ? new Date(Math.min(...validStartDates.map((date) => date.getTime())))
        : null;
    const latestReset = processedWithdrawalDates.length
        ? new Date(Math.max(...processedWithdrawalDates.map((date) => date.getTime())))
        : null;
    const firstInvestmentAfterReset = latestReset
        ? investmentDates
            .filter((date) => date > latestReset)
            .sort((left, right) => left - right)[0]
        : null;
    const eligibilityStart = firstInvestmentAfterReset || latestReset || initialStart;
    const durationDays = eligibilityStart
        ? Math.max(Math.floor((asOfDate.getTime() - eligibilityStart.getTime()) / 86400000), 0)
        : 0;
    const latestBonus = bonusRecords[0];
    const bonusEligibilityStatus = ["Eligible", "Paid"].includes(latestBonus?.status)
        ? latestBonus.status
        : durationDays >= 365
            ? "Eligible"
            : `${Math.max(365 - durationDays, 0)} days remaining`;

    return {
        totalInvestment,
        cashInvestment,
        availableBalance,
        allocatedBalance,
        totalAssigned,
        outstandingPrincipal,
        totalInterestEarned,
        totalInterestPaid,
        pendingInterest,
        totalPrincipalWithdrawn,
        recordedInvestmentTotal,
        expectedPrincipalBalance,
        storedPrincipalBalance,
        reconciliationDifference,
        isReconciled: Math.abs(reconciliationDifference) < 0.01,
        pendingWithdrawalRequests: pendingWithdrawalRequests.length,
        activeInvestments,
        completedInvestments,
        totalBonusEarned,
        totalBonusPaid,
        inventoryValue,
        eventsFunded: fundedEventIds.size,
        upcomingPayouts,
        investmentDurationDays: durationDays,
        bonusEligibilityStatus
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

    const principalReturnPayments = payments.filter(
        (row) => row.payment_type === "Principal Return" && row.status === "Completed"
    );
    const recordedPrincipalReturns = sum(principalReturnPayments, (row) => row.amount);
    const assignmentPrincipalReturns = sum(assignments, (row) => row.repaid_amount);
    const legacyPrincipalReturn = Math.max(assignmentPrincipalReturns - recordedPrincipalReturns, 0);
    const legacyReturnDates = assignments
        .filter((row) => Number(row.repaid_amount || 0) > 0 && row.updated_at)
        .map((row) => row.updated_at.split("T")[0])
        .sort();
    const latestLegacyReturnDate = legacyReturnDates[legacyReturnDates.length - 1];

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
            .filter((row) => row.settlement_status === "Cancelled")
            .map((row) => ({
                id: `assignment-cancelled-${row.id}`,
                date: row.updated_at?.split("T")[0],
                type: "Assignment Cancelled",
                event: eventNameById[row.event_id] || "-",
                debit: 0,
                credit: Number(row.investment_amount || 0),
                notes: "Allocated funds restored to available balance",
                affectsPrincipal: true
            })),
        ...principalReturnPayments.map((row) => ({
            id: `principal-return-payment-${row.id}`,
            date: row.payment_date,
            type: "Principal Returned",
            event: "-",
            debit: 0,
            credit: Number(row.amount || 0),
            notes: row.remarks || row.reference_number || "Principal repaid from event",
            affectsPrincipal: true
        })),
        ...(legacyPrincipalReturn > 0 ? [{
            id: "legacy-principal-return",
            date: latestLegacyReturnDate,
            type: "Principal Returned (historical)",
            event: "-",
            debit: 0,
            credit: legacyPrincipalReturn,
            notes: "Cumulative return recorded before itemized repayment history",
            affectsPrincipal: true
        }] : []),
        ...interestRecords.map((row) => ({
            id: `interest-${row.id}`,
            date: row.paid_date || row.interest_period_to,
            type: "Interest Accrued",
            event: eventNameById[row.event_id] || "-",
            debit: 0,
            credit: Number(row.interest_amount || 0),
            notes: row.remarks || `Period: ${row.interest_period_from || "-"} to ${row.interest_period_to || "-"} — ${row.payment_status}`,
            affectsPrincipal: false
        })),
        ...payments
            .filter((row) => row.payment_type === "Withdrawal" && row.status === "Completed")
            .map((row) => ({
                id: `withdrawal-payment-${row.id}`,
                date: row.payment_date,
                type: "Withdrawal Paid",
                event: "-",
                debit: Number(row.amount || 0),
                credit: 0,
                notes: row.remarks || row.reference_number,
                affectsPrincipal: true
            })),
        ...payments
            .filter((row) => !["Withdrawal", "Principal Return"].includes(row.payment_type))
            .map((row) => ({
                id: `payment-${row.id}`,
                date: row.payment_date,
                type: row.payment_type || "Payment",
                event: "-",
                debit: row.status === "Completed" ? Number(row.amount || 0) : 0,
                credit: 0,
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
