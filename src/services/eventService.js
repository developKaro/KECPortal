import { supabase } from "../services/supabase";

/**
 * Get All Events
 */
export const getEvents = async () => {
    const { data, error } = await supabase
        .from("events")
        .select(`
            *,
            customer:primary_customer_id (
                id,
                customer_code,
                display_name,
                phone
            )
        `)
        .order("created_at", { ascending: false });

    if (error) {
        throw new Error(error.message);
    }

    return data;
};

/**
 * Get Event By Id
 */
export const getEventById = async (id) => {
    const { data, error } = await supabase
        .from("events")
        .select(`
            *,
            customer:primary_customer_id (
                id,
                customer_code,
                display_name,
                phone,
                email
            )
        `)
        .eq("id", id)
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;
};

/**
 * Create Event
 */
export const createEvent = async (event) => {
    const { data, error } = await supabase
        .from("events")
        .insert([event])
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;
};

/**
 * Update Event
 */
export const updateEvent = async (id, event) => {

    const eventData = {
        event_name: event.event_name,
        event_type: event.event_type,
        primary_customer_id: event.primary_customer_id,
        event_date: event.event_date,
        start_time: event.start_time,
        end_time: event.end_time,
        venue_name: event.venue_name,
        venue_address: event.venue_address,
        city: event.city,
        state: event.state,
        expected_guests: event.expected_guests,
        event_manager_id: event.event_manager_id,
        status: event.status,
        estimated_budget: event.estimated_budget,
        estimated_revenue: event.estimated_revenue,
        actual_expense: event.actual_expense,
        actual_revenue: event.actual_revenue,
        profit_loss: event.profit_loss,
        progress_percent: event.progress_percent,
        cancellation_reason: event.cancellation_reason
    };

    const { data, error } = await supabase
        .from("events")
        .update(eventData)
        .eq("id", id)
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;
};

/**
 * Delete Event
 */
export const deleteEvent = async (id) => {
    const { error } = await supabase
        .from("events")
        .delete()
        .eq("id", id);

    if (error) {
        throw new Error(error.message);
    }

    return true;
};

/**
 * Customer Lookup
 */
export const getCustomersLookup = async () => {
    const { data, error } = await supabase
        .from("customers")
        .select(`
            id,
            customer_code,
            display_name
        `)
        .eq("customer_status", "Active")
        .order("display_name");

    if (error) {
        throw new Error(error.message);
    }

    return data;
};

/**
 * Dashboard Statistics
 */
export const getEventDashboard = async () => {
    const { data, error } = await supabase
        .from("events")
        .select(`
            id,
            status,
            estimated_budget,
            estimated_revenue,
            actual_revenue,
            actual_expense,
            profit_loss
        `);

    if (error) {
        throw new Error(error.message);
    }

    return data;
};

/**
 * Upcoming Events
 */
export const getUpcomingEvents = async () => {
    const today = new Date().toISOString().split("T")[0];

    const { data, error } = await supabase
        .from("events")
        .select(`
            *,
            customer:primary_customer_id (
                display_name
            )
        `)
        .gte("event_date", today)
        .order("event_date", { ascending: true });

    if (error) {
        throw new Error(error.message);
    }

    return data;
};  

export const getCustomerEvents = async (customerId) => {
    const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("primary_customer_id", customerId)
        .order("event_date", { ascending: false });

    if (error) throw error;

    return data;
};

export const getActiveEventsCount = async () => {
    const { count, error } = await supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true);

    if (error) throw error;

    return count || 0;
};