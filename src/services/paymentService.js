import { supabase } from "./supabase";
import { syncEventConfirmationStatus } from "./eventService";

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
    const amount = Number(payment.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Payment amount must be a positive number.");
    }

    const paymentType = payment.payment_category === "Refund"
        ? "Expense"
        : payment.payment_type;

    const payload = {
        payment_code: payment.payment_code,
        event_id: payment.event_id,
        payment_type: paymentType,
        payment_category: payment.payment_category,
        payment_date: payment.payment_date,
        amount,
        payment_mode: payment.payment_mode,
        reference_number: payment.reference_number || null,
        vendor_id: paymentType === "Expense"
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

    const confirmation = await syncEventConfirmationStatus(payment.event_id);
    return { ...data, eventConfirmation: confirmation };

};

/**
 * Update an existing payment
 */
export const updatePayment = async (id, payment) => {
    const amount = Number(payment.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Payment amount must be a positive number.");
    }

    const paymentType = payment.payment_category === "Refund"
        ? "Expense"
        : payment.payment_type;

    const payload = {
        payment_type: paymentType,
        payment_category: payment.payment_category,
        payment_date: payment.payment_date,
        amount,
        payment_mode: payment.payment_mode,
        reference_number: payment.reference_number || null,
        vendor_id: paymentType === "Expense"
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

    const confirmation = await syncEventConfirmationStatus(payment.event_id || data.event_id);
    return { ...data, eventConfirmation: confirmation };

};

/**
 * Delete a payment
 */
export const deletePayment = async (id) => {
    const original = await getPaymentById(id);
    const reversalType = original.payment_type === "Income" ? "Expense" : "Income";
    const reversalCategory = original.payment_type === "Income" ? "Refund" : "Reversal";

    const { data, error } = await supabase
        .from("event_payments")
        .insert([{
            event_id: original.event_id,
            payment_type: reversalType,
            payment_category: reversalCategory,
            payment_date: new Date().toISOString().split("T")[0],
            amount: Number(original.amount),
            payment_mode: original.payment_mode,
            reference_number: original.reference_number || null,
            vendor_id: original.vendor_id || null,
            remarks: `Reversal of ${original.payment_code}${original.remarks ? ` — ${original.remarks}` : ""}`
        }])
        .select(PAYMENT_SELECT)
        .single();

    if (error) {
        throw new Error(error.message);
    }

    await syncEventConfirmationStatus(original.event_id);
    return data;

};

/**
 * Vendor Lookup (used only when Payment Type = Expense)
 */
export const getVendorsLookup = async (eventId) => {

    if (eventId) {
        const { data, error } = await supabase
            .from("event_vendors")
            .select("vendor:vendor_id(id,vendor_name,status)")
            .eq("event_id", eventId)
            .neq("assignment_status", "Cancelled");

        if (error) throw new Error(error.message);

        return (data || [])
            .map((row) => row.vendor)
            .filter((vendor) => vendor && ["Active", "Preferred"].includes(vendor.status));
    }

    const { data, error } = await supabase
        .from("vendors")
        .select(`
            id,
            vendor_name
        `)
        .in("status", ["Active", "Preferred"])
        .order("vendor_name");

    if (error) {
        throw new Error(error.message);
    }

    return data;

};

export const getAllPayments = async () => {
    const { data, error } = await supabase
        .from("event_payments")
        .select(`
            ${PAYMENT_SELECT},
            event:event_id (
                id,
                event_code,
                event_name,
                primary_customer_id,
                customer:primary_customer_id (display_name)
            )
        `)
        .order("payment_date", { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
};
