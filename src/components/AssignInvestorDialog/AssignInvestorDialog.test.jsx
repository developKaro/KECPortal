import { validateInvestorAssignment } from "./AssignInvestorDialog";

describe("validateInvestorAssignment", () => {
    test("requires a positive allocation within the investor balance", () => {
        const errors = validateInvestorAssignment({
            form: { investor_id: "investor-1", investment_amount: "125000", interest_rate: "3" },
            isEdit: false,
            selectedInvestor: { available_balance: 100000 }
        });

        expect(errors.investment_amount).toMatch(/Exceeds available balance/);
    });

    test.each(["0", "5.01", "Infinity"])("rejects invalid interest rate %s", (interestRate) => {
        const errors = validateInvestorAssignment({
            form: { investor_id: "investor-1", investment_amount: "50000", interest_rate: interestRate },
            isEdit: false,
            selectedInvestor: { available_balance: 100000 }
        });

        expect(errors.interest_rate).toBe("Interest rate must be between 1% and 5%.");
    });
});
