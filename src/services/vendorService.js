import { supabase } from "./supabase";

const optionalText = (value) => {
    const normalized = typeof value === "string" ? value.trim() : value;
    return normalized === "" || normalized === undefined ? null : normalized;
};

const buildVendorPayload = (vendor) => ({
    vendor_name: vendor.vendor_name?.trim(),
    contact_person: optionalText(vendor.contact_person),
    mobile: vendor.mobile?.trim(),
    alternate_mobile: optionalText(vendor.alternate_mobile),
    whatsapp_number: optionalText(vendor.whatsapp_number),
    email: optionalText(vendor.email),
    website: optionalText(vendor.website),
    category_id: vendor.category_id || null,
    gst_number: optionalText(vendor.gst_number),
    pan_number: optionalText(vendor.pan_number),
    bank_account_name: optionalText(vendor.bank_account_name),
    bank_account_number: optionalText(vendor.bank_account_number),
    bank_ifsc: optionalText(vendor.bank_ifsc),
    bank_name: optionalText(vendor.bank_name),
    address_line1: optionalText(vendor.address_line1),
    address_line2: optionalText(vendor.address_line2),
    city: optionalText(vendor.city),
    state: optionalText(vendor.state),
    country: optionalText(vendor.country),
    postal_code: optionalText(vendor.postal_code),
    status: vendor.status || "Active",
    blacklist_reason: vendor.status === "Blacklisted"
        ? optionalText(vendor.blacklist_reason)
        : null,
    notes: optionalText(vendor.notes)
});

export const getVendors = async () => {
    const { data, error } = await supabase
        .from("vendors")
        .select(`
            *,
            vendor_categories (
                id,
                category_name
            )
        `)
        .order("vendor_name", { ascending: true });

    if (error) throw new Error(error.message);

    return data || [];
};

export const getAssignableVendors = async () => {
    const { data, error } = await supabase
        .from("vendors")
        .select(`
            *,
            vendor_categories (
                id,
                category_name
            )
        `)
        .in("status", ["Active", "Preferred"]);

    if (error) throw new Error(error.message);

    return (data || []).sort((first, second) => {
        const preferredDifference = Number(second.status === "Preferred") -
            Number(first.status === "Preferred");

        if (preferredDifference !== 0) return preferredDifference;

        const ratingDifference = Number(second.average_rating || 0) -
            Number(first.average_rating || 0);

        if (ratingDifference !== 0) return ratingDifference;

        return (first.vendor_name || "").localeCompare(second.vendor_name || "");
    });
};

export const getVendorById = async (id) => {
    const { data, error } = await supabase
        .from("vendors")
        .select(`
            *,
            vendor_categories (
                id,
                category_name
            )
        `)
        .eq("id", id)
        .single();

    if (error) throw new Error(error.message);

    return data;
};

export const createVendor = async (vendor) => {
    const { data, error } = await supabase
        .from("vendors")
        .insert([buildVendorPayload(vendor)])
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

export const updateVendor = async (id, vendor) => {
    const { data, error } = await supabase
        .from("vendors")
        .update(buildVendorPayload(vendor))
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

export const deactivateVendor = async (id) => {
    const { data, error } = await supabase
        .from("vendors")
        .update({ status: "Inactive" })
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

// Kept as a compatibility alias for callers outside the Vendor module.
export const deleteVendor = deactivateVendor;

export const assignVendorToEvent = async (assignment) => {
    const agreedAmount = Number(assignment.agreed_amount || 0);
    const finalAmount = Number(assignment.final_amount || 0) || agreedAmount;
    const advancePaid = Number(assignment.advance_paid || 0);
    const pendingAmount = Math.max(finalAmount - advancePaid, 0);

    const payload = {
        event_id: assignment.event_id,
        vendor_id: assignment.vendor_id,
        vendor_name: optionalText(assignment.vendor_name),
        service_category: optionalText(assignment.service_category),
        agreed_amount: agreedAmount,
        advance_paid: advancePaid,
        final_amount: finalAmount,
        //pending_amount: pendingAmount,
        payment_status: pendingAmount === 0
            ? "Paid"
            : "Pending",
        assignment_status: assignment.assignment_status || "Assigned",
        assigned_date: assignment.assigned_date,
        remarks: optionalText(assignment.remarks)
    };

    const { data, error } = await supabase
        .from("event_vendors")
        .insert([payload])
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

export const getEventVendors = async (eventId) => {
    const { data, error } = await supabase
        .from("event_vendors")
        .select(`
            *,
            vendors (
                *,
                vendor_categories (
                    id,
                    category_name
                )
            )
        `)
        .eq("event_id", eventId)
        .neq("assignment_status", "Cancelled");

    if (error) throw new Error(error.message);

    return data || [];
};

export const removeVendorFromEvent = async (id) => {
    const { data, error } = await supabase
        .from("event_vendors")
        .update({ assignment_status: "Cancelled" })
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

export const getVendorPayments = async (vendorId) => {
    const { data, error } = await supabase
        .from("event_payments")
        .select(`
            *,
            event:event_id (
                id,
                event_code,
                event_name,
                event_date
            )
        `)
        .eq("vendor_id", vendorId)
        .eq("payment_type", "Expense")
        .order("payment_date", { ascending: false });

    if (error) throw new Error(error.message);

    return data || [];
};

export const getVendorEvents = async (vendorId) => {
    const { data, error } = await supabase
        .from("event_vendors")
        .select(`
            *,
            events (
                id,
                event_code,
                event_name,
                event_type,
                event_date,
                venue_name,
                city,
                status
            )
        `)
        .eq("vendor_id", vendorId)
        .order("assigned_date", { ascending: false });

    if (error) throw new Error(error.message);

    return data || [];
};

export const getVendorCategories = async () => {
    const { data, error } = await supabase
        .from("vendor_categories")
        .select("id, category_name")
        .eq("is_active", true)
        .order("category_name");

    if (error) throw new Error(error.message);

    return data || [];
};

export const getVendorSchedulingConflicts = async ({
    vendorId,
    eventId,
    eventDate
}) => {
    if (!vendorId || !eventDate) return [];

    const { data, error } = await supabase
        .from("event_vendors")
        .select(`
            id,
            assignment_status,
            events!inner (
                id,
                event_code,
                event_name,
                event_date,
                status
            )
        `)
        .eq("vendor_id", vendorId)
        .neq("event_id", eventId)
        .eq("events.event_date", eventDate)
        .neq("assignment_status", "Cancelled");

    if (error) throw new Error(error.message);

    return data || [];
};

export const getVendorServices = async (vendorId) => {
    const { data, error } = await supabase
        .from("vendor_services")
        .select(`
            *,
            vendor_categories (
                id,
                category_name
            )
        `)
        .eq("vendor_id", vendorId)
        .order("service_name");

    if (error) throw new Error(error.message);

    return data || [];
};

const buildServicePayload = (vendorId, service) => ({
    vendor_id: vendorId,
    category_id: service.category_id || null,
    service_name: service.service_name?.trim(),
    description: optionalText(service.description),
    is_active: service.is_active !== false
});

export const createVendorService = async (vendorId, service) => {
    const { data, error } = await supabase
        .from("vendor_services")
        .insert([buildServicePayload(vendorId, service)])
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

export const updateVendorService = async (id, vendorId, service) => {
    const { data, error } = await supabase
        .from("vendor_services")
        .update(buildServicePayload(vendorId, service))
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

export const deactivateVendorService = async (id) => {
    const { data, error } = await supabase
        .from("vendor_services")
        .update({ is_active: false })
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

export const getVendorFeedback = async (vendorId) => {
    const { data, error } = await supabase
        .from("vendor_feedback")
        .select(`
            *,
            event_vendors (
                id,
                event_id,
                service_category,
                events (
                    id,
                    event_name,
                    event_date
                )
            )
        `)
        .eq("vendor_id", vendorId)
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data || [];
};

const buildFeedbackPayload = (vendorId, feedback) => {
    const ratings = [
        feedback.quality_rating,
        feedback.timeliness_rating,
        feedback.professionalism_rating,
        feedback.communication_rating,
        feedback.cost_effectiveness_rating
    ].map(Number);

    return {
        vendor_id: vendorId,
        event_vendor_id: feedback.event_vendor_id,
        quality_rating: ratings[0],
        timeliness_rating: ratings[1],
        professionalism_rating: ratings[2],
        communication_rating: ratings[3],
        cost_effectiveness_rating: ratings[4],
        overall_rating: Number(
            (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length)
                .toFixed(2)
        ),
        comments: optionalText(feedback.comments)
    };
};

export const createVendorFeedback = async (vendorId, feedback) => {
    const { data, error } = await supabase
        .from("vendor_feedback")
        .insert([buildFeedbackPayload(vendorId, feedback)])
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

export const updateVendorFeedback = async (id, vendorId, feedback) => {
    const { data, error } = await supabase
        .from("vendor_feedback")
        .update(buildFeedbackPayload(vendorId, feedback))
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};
