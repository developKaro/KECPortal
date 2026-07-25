import { supabase } from "../services/supabase";
import {
    canCompleteEvent,
    canEditEvent,
    getConfirmationEligibility
} from "../utils/eventLifecycle";

const EVENT_FIELDS = [
    "event_name",
    "event_type",
    "primary_customer_id",
    "event_date",
    "start_time",
    "end_time",
    "venue_name",
    "venue_address",
    "city",
    "state",
    "expected_guests",
    "event_manager_id",
    "estimated_budget",
    "estimated_revenue",
    "progress_percent"
];

const nullableFields = new Set([
    "start_time",
    "end_time",
    "venue_address",
    "city",
    "state",
    "event_manager_id"
]);

const pickEventFields = (event) => EVENT_FIELDS.reduce((payload, field) => {
    if (!Object.prototype.hasOwnProperty.call(event, field)) return payload;

    const value = event[field];
    payload[field] = nullableFields.has(field) && value === "" ? null : value;
    return payload;
}, {});

const journeyStageForStatus = {
    Draft: "Requirement Discussion",
    Planning: "Planning Started",
    "Quotation Shared": "Quotation Shared",
    Confirmed: "Event Confirmed",
    "In Progress": "Planning Started",
    Completed: "Event Executed",
    Closed: "Event Closed"
};

const recordStatusHistory = async ({ eventId, previousStatus, newStatus, reason }) => {
    const { error } = await supabase
        .from("event_status_history")
        .insert([{
            event_id: eventId,
            previous_status: previousStatus || null,
            new_status: newStatus,
            change_reason: reason || null
        }]);

    return error?.message || null;
};

const syncCustomerJourney = async (customerId, status) => {
    const leadStage = journeyStageForStatus[status];
    if (!customerId || !leadStage) return;

    await supabase
        .from("customers")
        .update({ lead_stage: leadStage })
        .eq("id", customerId);
};

/**
 * Get All Events
 */
export const getEvents = async ({ includeArchived = false } = {}) => {
    let query = supabase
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

    if (!includeArchived) {
        query = query.eq("is_active", true);
    }

    const { data, error } = await query;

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
    const payload = {
        ...pickEventFields(event),
        status: "Draft",
        actual_expense: 0,
        actual_revenue: 0,
        profit_loss: 0,
        cancellation_reason: null,
        is_active: true
    };

    const { data, error } = await supabase
        .from("events")
        .insert([payload])
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    const { error: customerLinkError } = await supabase
        .from("event_customers")
        .insert([{
            event_id: data.id,
            customer_id: data.primary_customer_id,
            customer_role: "Primary",
            is_primary: true
        }]);

    if (customerLinkError) {
        await supabase.from("events").delete().eq("id", data.id);
        throw new Error(`Unable to link the primary customer: ${customerLinkError.message}`);
    }

    const historyWarning = await recordStatusHistory({
        eventId: data.id,
        previousStatus: null,
        newStatus: "Draft",
        reason: "Event created"
    });

    let noteWarning = null;
    if (event.notes?.trim()) {
        const { error: noteError } = await supabase
            .from("event_notes")
            .insert([{
                event_id: data.id,
                note_type: "General",
                title: "Initial event notes",
                note: event.notes.trim(),
                is_private: false
            }]);
        noteWarning = noteError?.message || null;
    }

    await syncCustomerJourney(data.primary_customer_id, "Draft");

    return historyWarning || noteWarning
        ? { ...data, historyWarning, noteWarning }
        : data;
};

/**
 * Update Event
 */
export const updateEvent = async (id, event) => {
    const existing = await getEventById(id);

    if (!canEditEvent(existing.status)) {
        throw new Error("Event details can only be edited while the event is in Draft or Planning status.");
    }

    const eventData = pickEventFields(event);

    if (event.status && !canEditEvent(event.status)) {
        throw new Error("Confirmation and completion statuses are controlled by the event workflow.");
    }

    if (event.status) eventData.status = event.status;

    const { data, error } = await supabase
        .from("events")
        .update(eventData)
        .eq("id", id)
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    if (existing.primary_customer_id !== data.primary_customer_id) {
        await supabase
            .from("event_customers")
            .update({ customer_id: data.primary_customer_id })
            .eq("event_id", id)
            .eq("is_primary", true);
    }

    return data;
};

/**
 * Delete Event
 */
export const deleteEvent = async (id) => {
    const { data, error } = await supabase
        .from("events")
        .update({ is_active: false })
        .eq("id", id)
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;
};

export const updateEventStatus = async (id, newStatus, reason = "") => {
    const event = await getEventById(id);

    if (newStatus === "Confirmed") {
        throw new Error("Confirmed status is applied automatically after quotation approval and advance receipt.");
    }

    if (newStatus === "Cancelled" && !reason.trim()) {
        throw new Error("A cancellation reason is required.");
    }

    if (newStatus === "Completed") {
        const [{ data: tasks, error: tasksError }, { data: checklists, error: checklistError }] = await Promise.all([
            supabase.from("event_tasks").select("status").eq("event_id", id),
            supabase.from("event_checklists").select("is_mandatory,is_completed").eq("event_id", id)
        ]);

        if (tasksError || checklistError) {
            throw new Error(tasksError?.message || checklistError?.message);
        }

        const completion = canCompleteEvent({ tasks, checklists });
        if (!completion.canComplete) {
            throw new Error(
                `Complete ${completion.incompleteTasks} open task(s) and ${completion.incompleteMandatoryItems} mandatory checklist item(s) first.`
            );
        }
    }

    const allowedTransitions = {
        Draft: ["Planning", "Quotation Shared", "Cancelled"],
        Planning: ["Quotation Shared", "Cancelled"],
        "Quotation Shared": ["Planning", "Cancelled"],
        Confirmed: ["In Progress", "Cancelled"],
        "In Progress": ["Completed", "Cancelled"],
        Completed: ["Closed"],
        Cancelled: ["Closed"],
        Closed: []
    };

    if (!(allowedTransitions[event.status] || []).includes(newStatus)) {
        throw new Error(`Cannot move an event from ${event.status} to ${newStatus}.`);
    }

    const update = {
        status: newStatus,
        cancellation_reason: newStatus === "Cancelled" ? reason.trim() : event.cancellation_reason,
        progress_percent: newStatus === "Completed" || newStatus === "Closed" ? 100 : event.progress_percent,
        is_active: newStatus !== "Closed"
    };

    const { data, error } = await supabase
        .from("events")
        .update(update)
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    const historyWarning = await recordStatusHistory({
        eventId: id,
        previousStatus: event.status,
        newStatus,
        reason
    });

    let settlementWarning = null;
    if (newStatus === "Completed" && event.event_type === "Corporate") {
        const repaymentDate = new Date();
        repaymentDate.setDate(repaymentDate.getDate() + 45);
        const { error: settlementError } = await supabase
            .from("event_investors")
            .update({ repayment_due_date: repaymentDate.toISOString().split("T")[0] })
            .eq("event_id", id)
            .not("settlement_status", "in", "(Settled,Completed,Cancelled)");
        settlementWarning = settlementError?.message || null;
    }

    await syncCustomerJourney(event.primary_customer_id, newStatus);
    return historyWarning || settlementWarning
        ? { ...data, historyWarning, settlementWarning }
        : data;
};

export const syncEventConfirmationStatus = async (eventId) => {
    const event = await getEventById(eventId);
    if (["Confirmed", "In Progress", "Completed", "Closed", "Cancelled"].includes(event.status)) {
        return { event, changed: false, reason: "Event has already left the quotation stage." };
    }

    const [{ data: quotations, error: quotationError }, { data: payments, error: paymentError }] = await Promise.all([
        supabase
            .from("quotations")
            .select("id,status,total_amount,advance_required,version_no,updated_at")
            .eq("event_id", eventId)
            .eq("status", "Approved")
            .order("version_no", { ascending: false })
            .limit(1),
        supabase
            .from("event_payments")
            .select("amount,payment_type,payment_category")
            .eq("event_id", eventId)
    ]);

    if (quotationError || paymentError) {
        throw new Error(quotationError?.message || paymentError?.message);
    }

    const quotation = quotations?.[0];
    const amountReceived = (payments || [])
        .filter((payment) => payment.payment_type === "Income")
        .reduce((sum, payment) => sum + Number(payment.amount || 0), 0) -
        (payments || [])
            .filter((payment) => payment.payment_type === "Expense" && payment.payment_category === "Refund")
            .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

    const eligibility = getConfirmationEligibility({
        quotationStatus: quotation?.status,
        quotationTotal: quotation?.total_amount,
        advanceRequired: quotation?.advance_required,
        amountReceived
    });

    if (!eligibility.canConfirm) {
        return { event, quotation, eligibility, changed: false };
    }

    const { data, error } = await supabase
        .from("events")
        .update({ status: "Confirmed" })
        .eq("id", eventId)
        .select()
        .single();

    if (error) throw new Error(error.message);

    const historyWarning = await recordStatusHistory({
        eventId,
        previousStatus: event.status,
        newStatus: "Confirmed",
        reason: `Approved quotation and ${eligibility.amountReceived} advance received`
    });

    await syncCustomerJourney(event.primary_customer_id, "Confirmed");

    return {
        event: historyWarning ? { ...data, historyWarning } : data,
        quotation,
        eligibility,
        changed: true
    };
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

export const getBusinessDashboard = async () => {
    const today = new Date().toISOString().split("T")[0];
    const [eventsResult, paymentsResult, customersResult, investorsResult, vendorsResult, upcomingResult] = await Promise.all([
        supabase.from("events").select("id,status,event_date,estimated_revenue,actual_revenue,actual_expense,profit_loss,is_active"),
        supabase.from("event_payments").select("payment_type,payment_category,amount,payment_date"),
        supabase.from("customers").select("id", { count: "exact", head: true }).eq("is_active", true),
        supabase.from("investors").select("id", { count: "exact", head: true }).eq("status", "Active"),
        supabase.from("vendors").select("id", { count: "exact", head: true }).in("status", ["Active", "Preferred"]),
        supabase
            .from("events")
            .select("id,event_code,event_name,event_date,status,customer:primary_customer_id(display_name)")
            .gte("event_date", today)
            .eq("is_active", true)
            .order("event_date", { ascending: true })
            .limit(5)
    ]);

    const firstError = [eventsResult, paymentsResult, customersResult, investorsResult, vendorsResult, upcomingResult]
        .find((result) => result.error)?.error;
    if (firstError) throw new Error(firstError.message);

    const payments = paymentsResult.data || [];
    const revenue = payments
        .filter((payment) => payment.payment_type === "Income")
        .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    const expenses = payments
        .filter((payment) => payment.payment_type === "Expense")
        .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    const events = eventsResult.data || [];

    return {
        totalRevenue: revenue,
        totalExpenses: expenses,
        netProfit: revenue - expenses,
        activeEvents: events.filter((event) => event.is_active && !["Completed", "Closed", "Cancelled"].includes(event.status)).length,
        completedEvents: events.filter((event) => ["Completed", "Closed"].includes(event.status)).length,
        customers: customersResult.count || 0,
        investors: investorsResult.count || 0,
        vendors: vendorsResult.count || 0,
        upcomingEvents: upcomingResult.data || []
    };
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
        .eq("is_active", true)
        .order("event_date", { ascending: true });

    if (error) {
        throw new Error(error.message);
    }

    return data;
};  

export const getCustomerEvents = async (customerId) => {
    const [{ data: primaryEvents, error: primaryError }, { data: links, error: linkError }] = await Promise.all([
        supabase
            .from("events")
            .select("*")
            .eq("primary_customer_id", customerId),
        supabase
            .from("event_customers")
            .select("event_id,customer_role,is_primary")
            .eq("customer_id", customerId)
    ]);

    if (primaryError || linkError) {
        throw new Error(primaryError?.message || linkError?.message);
    }

    const primaryIds = new Set((primaryEvents || []).map((event) => event.id));
    const secondaryIds = (links || [])
        .map((link) => link.event_id)
        .filter((eventId) => !primaryIds.has(eventId));

    let secondaryEvents = [];
    if (secondaryIds.length) {
        const { data, error } = await supabase
            .from("events")
            .select("*")
            .in("id", secondaryIds);

        if (error) throw new Error(error.message);
        secondaryEvents = data || [];
    }

    return [...(primaryEvents || []), ...secondaryEvents]
        .sort((a, b) => new Date(b.event_date) - new Date(a.event_date));
};

export const getActiveEventsCount = async () => {
    const { count, error } = await supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true)
        .in("status", ["Draft", "Planning", "Quotation Shared", "Confirmed", "In Progress"]);

    if (error) throw error;

    return count || 0;
};
