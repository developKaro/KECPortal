import { supabase } from "./supabase";

const ensureSuccess = (result, label) => {
    if (result.error) throw new Error(`${label}: ${result.error.message}`);
    return result.data || [];
};

export const getEmployeeOperationsOverview = async () => {
    const [staffAssignments, staffPayments] = await Promise.all([
        supabase
            .from("event_staff")
            .select(`
                *,
                event:event_id(id, event_code, event_name, event_date, status),
                staff:staff_id(id, employee_code, full_name, designation, status)
            `)
            .order("assigned_date", { ascending: false }),
        supabase
            .from("staff_payments")
            .select(`
                *,
                assignment:event_staff_id(
                    id,
                    staff_name,
                    role,
                    event_id,
                    event:events(id, event_code, event_name, event_date, status)
                ),
                staff:staff_id(id, employee_code, full_name, designation)
            `)
            .order("payment_date", { ascending: false })
    ]);

    return {
        assignments: ensureSuccess(staffAssignments, "Unable to load staff assignments"),
        payments: ensureSuccess(staffPayments, "Unable to load staff payments")
    };
};

export const getAdministrationOverview = async () => {
    const [
        customerSources,
        vendorCategories,
        expenseCategories,
        configuration,
        bonusRules,
        customers,
        events
    ] = await Promise.all([
        supabase
            .from("customer_sources")
            .select("id, source_code, source_name, source_type, campaign_name, referral_reward, total_customers, total_business, is_active")
            .order("source_name"),
        supabase
            .from("vendor_categories")
            .select("id, category_code, category_name, description, is_active")
            .order("category_name"),
        supabase
            .from("expense_categories")
            .select("id, category_code, category_name, category_type, description, is_active")
            .order("category_name"),
        supabase
            .from("application_configuration")
            .select("id, config_key, config_value, config_group, description, is_editable, updated_at")
            .order("config_group")
            .order("config_key"),
        supabase
            .from("bonus_rules")
            .select("id, rule_name, min_continuous_years, bonus_percentage, description, is_active, effective_from, effective_to")
            .order("effective_from", { ascending: false }),
        supabase
            .from("customers")
            .select("id, source_id")
            .eq("is_active", true),
        supabase
            .from("events")
            .select("primary_customer_id, estimated_revenue, status")
            .neq("status", "Cancelled")
    ]);

    const sourceRows = ensureSuccess(customerSources, "Unable to load customer sources");
    const customerRows = ensureSuccess(customers, "Unable to load source attribution");
    const eventRows = ensureSuccess(events, "Unable to load source business value");
    const sourceByCustomer = new Map(customerRows.map((customer) => [customer.id, customer.source_id]));
    const performanceBySource = new Map();

    customerRows.forEach((customer) => {
        if (!customer.source_id) return;
        const performance = performanceBySource.get(customer.source_id) || { total_customers: 0, total_business: 0 };
        performance.total_customers += 1;
        performanceBySource.set(customer.source_id, performance);
    });
    eventRows.forEach((event) => {
        const sourceId = sourceByCustomer.get(event.primary_customer_id);
        if (!sourceId) return;
        const performance = performanceBySource.get(sourceId) || { total_customers: 0, total_business: 0 };
        performance.total_business += Number(event.estimated_revenue || 0);
        performanceBySource.set(sourceId, performance);
    });

    return {
        customerSources: sourceRows.map((source) => ({
            ...source,
            ...(performanceBySource.get(source.id) || { total_customers: 0, total_business: 0 })
        })),
        vendorCategories: ensureSuccess(vendorCategories, "Unable to load vendor categories"),
        expenseCategories: ensureSuccess(expenseCategories, "Unable to load expense categories"),
        configuration: ensureSuccess(configuration, "Unable to load application configuration"),
        bonusRules: ensureSuccess(bonusRules, "Unable to load bonus rules")
    };
};
