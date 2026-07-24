import { supabase } from "./supabase";

/**
 * NOTE: The columns used below have been verified against the
 * `event_payments` table schema in Supabase. Only real columns
 * (id, payment_code, event_id, payment_type, payment_category,
 * payment_date, amount, payment_mode, reference_number, vendor_id,
 * remarks, created_at, updated_at) are read from / written to.
 */

const PAYMENT_SELECT = `
    *,
    vendor:vendor_id (
        id,
        vendor_name
    )
`;

/**
 * Get all payments for a specific event
 */
export const getEventPayments = async (eventId) => {

    const { data, error } = await supabase
        .from("event_payments")
        .select(PAYMENT_SELECT)
        .eq("event_id", eventId)
        .order("payment_date", { ascending: false });

    if (error) {
        throw new Error(error.message);
    }

    return data;

};

/**
 * Get a single payment by id
 */
export const getPaymentById = async (id) => {

    const { data, error } = await supabase
        .from("event_payments")
        .select(PAYMENT_SELECT)
        .eq("id", id)
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;

};

/**
 * Create a new payment
 */
export const createPayment = async (payment) => {

    const payload = {
        payment_code: payment.payment_code,
        event_id: payment.event_id,
        payment_type: payment.payment_type,
        payment_category: payment.payment_category,
        payment_date: payment.payment_date,
        amount: Number(payment.amount),
        payment_mode: payment.payment_mode,
        reference_number: payment.reference_number || null,
        vendor_id: payment.payment_type === "Expense"
            ? payment.vendor_id || null
            : null,
        remarks: payment.remarks || null
    };

    const { data, error } = await supabase
        .from("event_payments")
        .insert([payload])
        .select(PAYMENT_SELECT)
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;

};

/**
 * Update an existing payment
 */
export const updatePayment = async (id, payment) => {

    const payload = {
        payment_type: payment.payment_type,
        payment_category: payment.payment_category,
        payment_date: payment.payment_date,
        amount: Number(payment.amount),
        payment_mode: payment.payment_mode,
        reference_number: payment.reference_number || null,
        vendor_id: payment.payment_type === "Expense"
            ? payment.vendor_id || null
            : null,
        remarks: payment.remarks || null
    };

    const { data, error } = await supabase
        .from("event_payments")
        .update(payload)
        .eq("id", id)
        .select(PAYMENT_SELECT)
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;

};

/**
 * Delete a payment
 */
export const deletePayment = async (id) => {

    const { error } = await supabase
        .from("event_payments")
        .delete()
        .eq("id", id);

    if (error) {
        throw new Error(error.message);
    }

    return true;

};

/**
 * Vendor Lookup (used only when Payment Type = Expense)
 */
export const getVendorsLookup = async () => {

    const { data, error } = await supabase
        .from("vendors")
        .select(`
            id,
            vendor_name
        `)
        .eq("status", "Active")
        .order("vendor_name");

    if (error) {
        throw new Error(error.message);
    }

    return data;

};
