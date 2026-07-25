import { validateCustomerForm } from "./customerFormValidation";

describe("validateCustomerForm", () => {
  test("requires the fields enforced by the customer table", () => {
    expect(validateCustomerForm({ customer_type: "Individual" })).toEqual({
      first_name: "First name is required.",
      phone: "Phone number is required."
    });
  });

  test("requires a company name for corporate customers", () => {
    expect(validateCustomerForm({
      customer_type: "Corporate",
      first_name: "Khushi",
      phone: "+91 98765 43210"
    })).toEqual({
      company_name: "Company name is required for a corporate customer."
    });
  });

  test("accepts a complete customer and validates optional email", () => {
    expect(validateCustomerForm({
      customer_type: "Individual",
      first_name: "Khushi",
      phone: "+91 98765 43210",
      email: "khushi@example.com"
    })).toEqual({});

    expect(validateCustomerForm({
      customer_type: "Individual",
      first_name: "Khushi",
      phone: "9876543210",
      email: "not-an-email"
    })).toMatchObject({ email: "Enter a valid email address." });
  });
});
