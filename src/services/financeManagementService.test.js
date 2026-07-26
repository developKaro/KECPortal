import { buildFinanceReportCollections } from "./financeManagementService";

describe("finance report calculations", () => {
    const events = [{
        id: "event-1",
        event_name: "Annual Gala",
        event_date: "2026-07-20",
        event_type: "Corporate Event",
        status: "Completed",
        estimated_revenue: 200000,
        customer: { display_name: "Northwind" }
    }];

    test("builds revenue, expense, profitability, and outstanding reports", () => {
        const reports = buildFinanceReportCollections({
            events,
            eventPayments: [{
                id: "pay-1",
                event_id: "event-1",
                payment_type: "Income",
                payment_category: "Advance",
                payment_date: "2026-07-01",
                amount: 120000
            }],
            expenses: [{
                id: "expense-1",
                event_id: "event-1",
                expense_date: "2026-07-10",
                amount: 50000,
                tax_amount: 9000,
                total_amount: 59000,
                payment_status: "Paid",
                category: { category_name: "Catering" }
            }]
        });

        expect(reports.revenue[0]).toMatchObject({ amount: 120000, inflow: 120000 });
        expect(reports.expenses[0]).toMatchObject({ amount: 59000, outflow: 59000 });
        expect(reports.profit[0]).toMatchObject({ amount: 61000, inflow: 120000, outflow: 59000 });
        expect(reports.outstanding[0]).toMatchObject({ amount: 80000, status: "Pending" });
    });

    test("uses posted payment transactions as the cash-flow source when available", () => {
        const reports = buildFinanceReportCollections({
            events,
            eventPayments: [{ id: "pay-1", event_id: "event-1", payment_type: "Income", amount: 100000 }],
            expenses: [{ id: "expense-1", event_id: "event-1", total_amount: 40000 }],
            transactions: [
                { id: "txn-1", event_id: "event-1", transaction_date: "2026-07-01", direction: "Inflow", amount: 100000, status: "Completed" },
                { id: "txn-2", event_id: "event-1", transaction_date: "2026-07-02", direction: "Outflow", amount: 40000, status: "Completed" }
            ]
        });

        expect(reports.cashflow).toHaveLength(2);
        expect(reports.cashflow[0]).toMatchObject({ id: "cash-txn-2", balance: 60000 });
        expect(reports.cashflow[1]).toMatchObject({ id: "cash-txn-1", balance: 100000 });
    });
});
