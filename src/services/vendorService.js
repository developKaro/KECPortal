import { supabase } from "../services/supabase";

/* ===========================
   Get All Vendors
=========================== */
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

    return data;
};

/* ===========================
   Get Vendor By Id
=========================== */
export const getVendorById = async (id) => {
    const { data, error } = await supabase
        .from("vendors")
        .select("*")
        .eq("id", id)
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/* ===========================
   Create Vendor
=========================== */
export const createVendor = async (vendor) => {
    const { data, error } = await supabase
        .from("vendors")
        .insert(vendor)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/* ===========================
   Update Vendor
=========================== */
export const updateVendor = async (id, vendor) => {
    const {
        id: vendorId,
        created_at,
        updated_at,
        event_vendors,
        vendor_payments,
        ...vendorData
    } = vendor;

    const { data, error } = await supabase
        .from("vendors")
        .update(vendorData)
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/* ===========================
   Delete Vendor
=========================== */
export const deleteVendor = async (id) => {
    const { error } = await supabase
        .from("vendors")
        .delete()
        .eq("id", id);

    if (error) throw new Error(error.message);

    return true;
};

/* ===========================
   Assign Vendor To Event
=========================== */
export const assignVendorToEvent = async (assignment) => {
    const { data, error } = await supabase
        .from("event_vendors")
        .insert(assignment)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/* ===========================
   Get Vendors For Event
=========================== */
export const getEventVendors = async (eventId) => {
    const { data, error } = await supabase
        .from("event_vendors")
        .select(`
            *,
            vendors(*)
        `)
        .eq("event_id", eventId);

    if (error) throw new Error(error.message);

    return data;
};

/* ===========================
   Remove Vendor From Event
=========================== */
export const removeVendorFromEvent = async (id) => {
    const { error } = await supabase
        .from("event_vendors")
        .delete()
        .eq("id", id);

    if (error) throw new Error(error.message);

    return true;
};

/* ===========================
   Get Vendor Payments
=========================== */
export const getVendorPayments = async (vendorId) => {
    const { data, error } = await supabase
        .from("vendor_payments")
        .select("*")
        .eq("vendor_id", vendorId)
        .order("payment_date", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

/* ===========================
   Get Events For Vendor
=========================== */
export const getVendorEvents = async (vendorId) => {
    const { data, error } = await supabase
        .from("event_vendors")
        .select(`
            *,
            events(
                id,
                event_code,
                event_name,
                event_date,
                status
            )
        `)
        .eq("vendor_id", vendorId);

    if (error) throw new Error(error.message);

    return data;
};

export const getVendorCategories = async () => {
    const { data, error } = await supabase
        .from("vendor_categories")
        .select("id, category_name")
        .eq("is_active", true)
        .order("category_name");

    if (error) throw new Error(error.message);

    return data;
};


