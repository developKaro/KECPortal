const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+()\-\s]{7,20}$/;

export const validateCustomerForm = (customer = {}) => {
  const errors = {};
  const firstName = String(customer.first_name || "").trim();
  const companyName = String(customer.company_name || "").trim();
  const phone = String(customer.phone || "").trim();
  const email = String(customer.email || "").trim();

  if (!firstName) {
    errors.first_name = "First name is required.";
  }

  if (customer.customer_type === "Corporate" && !companyName) {
    errors.company_name = "Company name is required for a corporate customer.";
  }

  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (!PHONE_PATTERN.test(phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  if (email && !EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (
    customer.id
    && customer.referred_by_customer_id
    && customer.id === customer.referred_by_customer_id
  ) {
    errors.referred_by_customer_id = "A customer cannot refer themselves.";
  }

  return errors;
};

export const hasCustomerFormErrors = (errors) => Object.keys(errors).length > 0;
