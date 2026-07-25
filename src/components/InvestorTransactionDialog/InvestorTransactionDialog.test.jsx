import { validateInvestorTransaction } from "./InvestorTransactionDialog";

describe("validateInvestorTransaction", () => {
    test("enforces the minimum cash investment and finite amounts", () => {
        expect(validateInvestorTransaction({
            mode: "investment",
            form: { amount: "99999", investment_type: "Cash" }
        }).amount).toBe("Minimum investment amount is ₹1,00,000.");

        expect(validateInvestorTransaction({
            mode: "investment",
            form: { amount: "Infinity", investment_type: "Cash" }
        }).amount).toBe("Enter a positive amount.");

        expect(validateInvestorTransaction({
            mode: "investment",
            form: { amount: "100000", investment_type: "Inventory" }
        }).investment_type).toBe("Select a valid investment type.");
    });

    test("requires a full withdrawal to equal available balance", () => {
        const errors = validateInvestorTransaction({
            mode: "withdraw_principal",
            form: { amount: "90000", withdrawal_type: "Full", notice_period_days: "30" },
            limit: 100000
        });

        expect(errors.amount).toBe("A full request must equal the available balance.");
    });

    test("validates inventory value, quantity, and name", () => {
        const errors = validateInvestorTransaction({
            mode: "inventory",
            form: { item_name: "", quantity: "0", estimated_value: "50000", agreed_return_value: "-1" }
        });

        expect(errors).toEqual({
            item_name: "Item name is required.",
            quantity: "Enter a positive quantity.",
            estimated_value: "Minimum investment value is ₹1,00,000.",
            agreed_return_value: "Enter zero or a positive value."
        });
    });
});
