import {
    buildInvestorLedger,
    calculateInvestorSummary
} from "./investorCalculations";

describe("calculateInvestorSummary", () => {
    test("classifies principal, interest, cancellations, and pending withdrawals correctly", () => {
        const summary = calculateInvestorSummary({
            investor: {
                total_investment: 500000,
                available_balance: 150000,
                allocated_balance: 350000,
                investment_start_date: "2025-01-01"
            },
            investments: [{ amount: 500000, investment_date: "2025-01-01" }],
            assignments: [
                { event_id: "event-1", investment_amount: 300000, repaid_amount: 100000, settlement_status: "Partially Settled" },
                { event_id: "event-2", investment_amount: 100000, repaid_amount: 0, settlement_status: "Cancelled" }
            ],
            interestRecords: [{ interest_amount: 50000 }],
            payments: [
                { payment_type: "Interest", amount: 20000, status: "Completed" },
                { payment_type: "Interest", amount: 10000, status: "Pending" },
                { payment_type: "Withdrawal", amount: 100000, status: "Completed" },
                { payment_type: "Principal Return", amount: 100000, status: "Completed" }
            ],
            withdrawals: [
                { status: "Requested" },
                { status: "Under Review" },
                { status: "Rejected" }
            ],
            bonusRecords: [{ status: "Eligible", bonus_amount: 25000 }],
            inventory: [{ estimated_value: 125000 }],
            asOfDate: new Date("2026-01-01T00:00:00")
        });

        expect(summary.totalAssigned).toBe(300000);
        expect(summary.outstandingPrincipal).toBe(200000);
        expect(summary.totalInterestPaid).toBe(20000);
        expect(summary.pendingInterest).toBe(30000);
        expect(summary.totalPrincipalWithdrawn).toBe(100000);
        expect(summary.pendingWithdrawalRequests).toBe(2);
        expect(summary.eventsFunded).toBe(1);
        expect(summary.inventoryValue).toBe(125000);
        expect(summary.reconciliationDifference).toBe(100000);
        expect(summary.isReconciled).toBe(false);
    });

    test("starts a new bonus duration at the first reinvestment after a processed withdrawal", () => {
        const summary = calculateInvestorSummary({
            investor: { investment_start_date: "2024-01-01" },
            investments: [
                { investment_date: "2024-01-01", amount: 100000 },
                { investment_date: "2026-03-01", amount: 100000 }
            ],
            withdrawals: [{ status: "Processed", processed_at: "2026-01-01T10:00:00Z" }],
            bonusRecords: [{ status: "Reset", bonus_date: "2026-01-01" }],
            asOfDate: new Date("2026-03-31T00:00:00")
        });

        expect(summary.investmentDurationDays).toBe(30);
        expect(summary.bonusEligibilityStatus).toBe("335 days remaining");
    });
});

describe("buildInvestorLedger", () => {
    test("keeps principal and payout directions distinct", () => {
        const ledger = buildInvestorLedger({
            investments: [{ id: "i1", investment_date: "2026-01-01", amount: 500000, investment_type: "Cash" }],
            assignments: [
                {
                    id: "a1",
                    event_id: "e1",
                    investment_amount: 200000,
                    repaid_amount: 50000,
                    settlement_status: "Partially Settled",
                    created_at: "2026-01-02T00:00:00Z",
                    updated_at: "2026-01-03T00:00:00Z"
                },
                {
                    id: "a2",
                    event_id: "e2",
                    investment_amount: 100000,
                    repaid_amount: 0,
                    settlement_status: "Cancelled",
                    created_at: "2026-01-04T00:00:00Z",
                    updated_at: "2026-01-05T00:00:00Z"
                }
            ],
            events: [
                { id: "e1", event_name: "Conference" },
                { id: "e2", event_name: "Gala" }
            ],
            interestRecords: [{
                id: "interest-1",
                event_id: "e1",
                interest_period_from: "2026-01-01",
                interest_period_to: "2026-01-06",
                interest_amount: 20000,
                payment_status: "Paid"
            }],
            payments: [
                { id: "p1", payment_type: "Principal Return", amount: 50000, status: "Completed", payment_date: "2026-01-03" },
                { id: "p2", payment_type: "Interest", amount: 10000, status: "Completed", payment_date: "2026-01-07" },
                { id: "p3", payment_type: "Withdrawal", amount: 100000, status: "Completed", payment_date: "2026-01-08" }
            ]
        });

        expect(ledger.find((entry) => entry.type === "Principal Returned")).toMatchObject({ credit: 50000, debit: 0 });
        expect(ledger.find((entry) => entry.type === "Assignment Cancelled")).toMatchObject({ credit: 100000, debit: 0 });
        expect(ledger.find((entry) => entry.type === "Interest")).toMatchObject({ debit: 10000, runningBalance: null });
        expect(ledger.find((entry) => entry.type === "Withdrawal Paid")).toMatchObject({ debit: 100000, runningBalance: 250000 });
    });
});
