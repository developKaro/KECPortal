import {
    calculateEventPaymentSummary,
    canCompleteEvent,
    getConfirmationEligibility,
    getRequiredAdvance
} from "./eventLifecycle";

describe("event lifecycle rules", () => {
    test("requires at least twenty percent even when quotation asks for less", () => {
        expect(getRequiredAdvance({ quotationTotal: 500000, advanceRequired: 25000 }))
            .toBe(100000);
    });

    test("requires both approval and sufficient advance", () => {
        expect(getConfirmationEligibility({
            quotationStatus: "Approved",
            quotationTotal: 500000,
            advanceRequired: 0,
            amountReceived: 100000
        }).canConfirm).toBe(true);

        expect(getConfirmationEligibility({
            quotationStatus: "Sent",
            quotationTotal: 500000,
            advanceRequired: 0,
            amountReceived: 500000
        }).canConfirm).toBe(false);
    });

    test("treats refunds as money returned to the customer", () => {
        const summary = calculateEventPaymentSummary([
            { payment_type: "Income", payment_category: "Advance", amount: 200000 },
            { payment_type: "Expense", payment_category: "Refund", amount: 25000 },
            { payment_type: "Expense", payment_category: "Food", amount: 50000 }
        ], 400000);

        expect(summary.netReceived).toBe(175000);
        expect(summary.balanceDue).toBe(225000);
        expect(summary.totalExpense).toBe(75000);
    });

    test("blocks completion while tasks or mandatory checklist items remain", () => {
        expect(canCompleteEvent({
            tasks: [{ status: "In Progress" }],
            checklists: [{ is_mandatory: true, is_completed: false }]
        })).toEqual({
            canComplete: false,
            incompleteTasks: 1,
            incompleteMandatoryItems: 1
        });
    });
});
