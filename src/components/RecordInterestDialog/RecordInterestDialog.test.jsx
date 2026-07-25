import {
    calculateSuggestedInterest,
    validateInterestRecord
} from "./RecordInterestDialog";

describe("interest recording", () => {
    test("calculates interest from outstanding principal", () => {
        const amount = calculateSuggestedInterest(
            { investment_amount: 200000, repaid_amount: 100000, interest_rate: 3.65 },
            "2026-01-01",
            "2026-01-11"
        );

        expect(amount).toBe("100.00");
    });

    test("rejects non-positive amounts and assignment rates outside 1-5%", () => {
        expect(validateInterestRecord({
            interest_period_from: "2026-01-01",
            interest_period_to: "2026-01-11",
            interest_amount: "0"
        }, { interest_rate: 3 }).interest_amount).toBe("Enter a positive interest amount.");

        expect(validateInterestRecord({
            interest_period_from: "2026-01-01",
            interest_period_to: "2026-01-11",
            interest_amount: "100"
        }, { interest_rate: 6 }).interest_amount).toBe("Assignment interest rate must be between 1% and 5%.");
    });
});
