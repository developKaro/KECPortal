import { supabase } from "./supabase";

const CUSTOMER_WRITABLE_FIELDS = [
  "customer_type",
  "first_name",
  "last_name",
  "company_name",
  "display_name",
  "phone",
  "alternate_phone",
  "whatsapp_number",
  "email",
  "website",
  "gender",
  "date_of_birth",
  "anniversary_date",
  "occupation",
  "address_line1",
  "address_line2",
  "city",
  "district",
  "state",
  "country",
  "postal_code",
  "source_id",
  "referred_by_customer_id",
  "preferred_contact_method",
  "communication_language",
  "customer_status",
  "lead_stage",
  "loyalty_points",
  "notes",
  "profile_photo_url"
];

const COMPLETED_EVENT_STATUSES = new Set(["Completed", "Closed", "Event Closed"]);
const INACTIVE_EVENT_STATUSES = new Set(["Completed", "Closed", "Event Closed", "Cancelled"]);

const emptyResult = (label, error) => ({
  data: [],
  warning: error ? `${label}: ${error.message}` : null
});

const queryRows = async (label, query) => {
  try {
    const { data, error } = await query;

    if (error) return emptyResult(label, error);

    return { data: data || [], warning: null };
  } catch (error) {
    return emptyResult(label, error);
  }
};

const uniqueById = (rows) => {
  const byId = new Map();

  rows.forEach((row) => {
    if (row?.id) byId.set(row.id, row);
  });

  return [...byId.values()];
};

const toNumber = (value) => Number(value) || 0;

const normalizeText = (value) => (
  typeof value === "string" ? value.trim() : value
);

export const sanitizeCustomerPayload = (customer = {}) => {
  const payload = CUSTOMER_WRITABLE_FIELDS.reduce((result, field) => {
    if (Object.prototype.hasOwnProperty.call(customer, field)) {
      result[field] = normalizeText(customer[field]);
    }

    return result;
  }, {});

  ["date_of_birth", "anniversary_date", "source_id", "referred_by_customer_id"].forEach((field) => {
    if (payload[field] === "") payload[field] = null;
  });

  const firstName = payload.first_name || "";
  const lastName = payload.last_name || "";

  if (!payload.display_name) {
    payload.display_name = `${firstName} ${lastName}`.trim() || payload.company_name || "";
  }

  return payload;
};

const syncReferralRelationship = async (referredCustomerId, referrerCustomerId, sourceId) => {
  if (!referredCustomerId || !referrerCustomerId || referredCustomerId === referrerCustomerId) {
    return null;
  }

  let referralReward = 0;
  if (sourceId) {
    const { data: source, error: sourceError } = await supabase
      .from("customer_sources")
      .select("referral_reward")
      .eq("id", sourceId)
      .maybeSingle();
    if (sourceError) return sourceError.message;
    referralReward = Number(source?.referral_reward || 0);
  }

  const { error } = await supabase
    .from("customer_referrals")
    .upsert(
      [{
        customer_id: referrerCustomerId,
        referred_customer_id: referredCustomerId,
        referral_date: new Date().toISOString().split("T")[0],
        referral_reward: referralReward,
        payment_status: "Pending"
      }],
      {
        onConflict: "customer_id,referred_customer_id",
        ignoreDuplicates: true
      }
    );

  return error?.message || null;
};

export const createCustomer = async (customer) => {
  const payload = sanitizeCustomerPayload(customer);
  const { data, error } = await supabase
    .from("customers")
    .insert([payload])
    .select()
    .single();

  if (error) throw error;

  const referralWarning = await syncReferralRelationship(
    data.id,
    payload.referred_by_customer_id,
    payload.source_id
  );

  return { customer: data, referralWarning };
};

export const getCustomers = async () => {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("is_active", true)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data || [];
};

export const getCustomer = async (id) => {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
};

export const updateCustomer = async (id, customer) => {
  const payload = sanitizeCustomerPayload(customer);
  const { data, error } = await supabase
    .from("customers")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  const referralWarning = await syncReferralRelationship(
    id,
    payload.referred_by_customer_id,
    payload.source_id
  );

  return { customer: data, referralWarning };
};

export const archiveCustomer = async (id) => {
  const { data, error } = await supabase
    .from("customers")
    .update({
      is_active: false,
      customer_status: "Inactive",
      deleted_at: new Date().toISOString()
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
};

// Backwards-compatible export for existing callers. This now archives instead of deleting.
export const deleteCustomer = archiveCustomer;

export const getCustomerById = getCustomer;

export const getCustomerFormLookups = async (excludeCustomerId = null) => {
  let customersQuery = supabase
    .from("customers")
    .select("id, customer_code, display_name, phone")
    .eq("is_active", true)
    .is("deleted_at", null)
    .order("display_name");

  if (excludeCustomerId) {
    customersQuery = customersQuery.neq("id", excludeCustomerId);
  }

  const [sourcesResult, customersResult] = await Promise.all([
    queryRows(
      "Customer sources",
      supabase
        .from("customer_sources")
        .select("id, source_code, source_name, source_type, campaign_name, referral_reward")
        .eq("is_active", true)
        .order("source_name")
    ),
    queryRows("Customer lookup", customersQuery)
  ]);

  return {
    sources: sourcesResult.data,
    customers: customersResult.data,
    warnings: [sourcesResult.warning, customersResult.warning].filter(Boolean)
  };
};

export const mergeCustomerEvents = (primaryEvents = [], linkedEvents = []) => (
  uniqueById([...primaryEvents, ...linkedEvents])
    .sort((left, right) => String(right.event_date || "").localeCompare(String(left.event_date || "")))
);

export const computeCustomerMetrics = ({
  events = [],
  payments = [],
  quotations = [],
  financialEventIds = null
}) => {
  const today = new Date().toISOString().split("T")[0];
  const latestApprovedByEvent = new Map();
  const financialEventSet = financialEventIds ? new Set(financialEventIds) : null;

  quotations
    .filter((quotation) => quotation.status === "Approved")
    .forEach((quotation) => {
      const current = latestApprovedByEvent.get(quotation.event_id);

      if (!current || toNumber(quotation.version_no) >= toNumber(current.version_no)) {
        latestApprovedByEvent.set(quotation.event_id, quotation);
      }
    });

  const eventValue = events.reduce((total, event) => {
    if (financialEventSet && !financialEventSet.has(event.id)) return total;

    const approvedQuotation = latestApprovedByEvent.get(event.id);
    const value = approvedQuotation?.total_amount
      ?? event.actual_revenue
      ?? event.estimated_revenue
      ?? 0;

    return total + toNumber(value);
  }, 0);

  const amountPaid = payments.reduce((total, payment) => {
    const amount = toNumber(payment.amount);
    const isRefund = String(payment.payment_category || "").toLowerCase() === "refund";

    if (isRefund) return total - amount;
    if (payment.payment_type === "Income") return total + amount;

    return total;
  }, 0);

  return {
    totalEvents: events.length,
    upcomingEvents: events.filter((event) => (
      event.event_date >= today
      && !INACTIVE_EVENT_STATUSES.has(event.status)
      && event.is_active !== false
    )).length,
    completedEvents: events.filter((event) => COMPLETED_EVENT_STATUSES.has(event.status)).length,
    activeEvents: events.filter((event) => (
      !INACTIVE_EVENT_STATUSES.has(event.status) && event.is_active !== false
    )).length,
    eventValue,
    amountPaid: Math.max(amountPaid, 0),
    amountPending: Math.max(eventValue - amountPaid, 0)
  };
};

export const buildCustomerActivities = ({
  events = [],
  payments = [],
  quotations = [],
  communications = [],
  notes = [],
  followups = []
}) => {
  const activities = [
    ...events.map((event) => ({
      id: `event-${event.id}`,
      type: "Event",
      title: event.event_name,
      description: `${event.status || "Event"} · ${event.event_code || "No code"}`,
      date: event.updated_at || event.created_at || event.event_date
    })),
    ...payments.map((payment) => ({
      id: `payment-${payment.id}`,
      type: "Payment",
      title: `${payment.payment_type}: ${payment.payment_category}`,
      description: `₹ ${toNumber(payment.amount).toLocaleString("en-IN")}`,
      date: payment.created_at || payment.payment_date
    })),
    ...quotations.map((quotation) => ({
      id: `quotation-${quotation.id}`,
      type: "Quotation",
      title: quotation.quotation_number,
      description: `${quotation.status || "Draft"} · ₹ ${toNumber(quotation.total_amount).toLocaleString("en-IN")}`,
      date: quotation.updated_at || quotation.created_at
    })),
    ...communications.map((communication) => ({
      id: `communication-${communication.id}`,
      type: "Communication",
      title: communication.subject || communication.communication_type,
      description: communication.message,
      date: communication.communication_date || communication.created_at
    })),
    ...notes.map((note) => ({
      id: `note-${note.id}`,
      type: "Note",
      title: note.title || note.note_type,
      description: note.note,
      date: note.updated_at || note.created_at
    })),
    ...followups.map((followup) => ({
      id: `followup-${followup.id}`,
      type: "Follow-up",
      title: followup.subject,
      description: `${followup.status || "Pending"} · ${followup.followup_type}`,
      date: followup.updated_at || followup.created_at || followup.due_date
    }))
  ];

  return activities
    .filter((activity) => activity.date)
    .sort((left, right) => new Date(right.date) - new Date(left.date));
};

export const getCustomerDashboard = async (customerId) => {
  const customer = await getCustomer(customerId);
  const warnings = [];

  const [primaryEventsResult, linkedRowsResult] = await Promise.all([
    queryRows(
      "Primary events",
      supabase
        .from("events")
        .select("*")
        .eq("primary_customer_id", customerId)
        .order("event_date", { ascending: false })
    ),
    queryRows(
      "Associated events",
      supabase
        .from("event_customers")
        .select("*")
        .eq("customer_id", customerId)
    )
  ]);

  warnings.push(primaryEventsResult.warning, linkedRowsResult.warning);

  const linkedEventIds = linkedRowsResult.data.map((row) => row.event_id).filter(Boolean);
  const linkedEventsResult = linkedEventIds.length
    ? await queryRows(
      "Associated event details",
      supabase.from("events").select("*").in("id", linkedEventIds)
    )
    : { data: [], warning: null };

  warnings.push(linkedEventsResult.warning);

  const events = mergeCustomerEvents(primaryEventsResult.data, linkedEventsResult.data);
  const eventIds = events.map((event) => event.id);

  const eventScoped = (table, columns = "*") => (
    eventIds.length
      ? queryRows(table, supabase.from(table).select(columns).in("event_id", eventIds))
      : Promise.resolve({ data: [], warning: null })
  );

  const [
    contactsResult,
    paymentsResult,
    quotationsResult,
    referralsResult,
    communicationsResult,
    notesResult,
    documentsResult,
    followupsResult,
    sourceResult,
    referrerResult,
    customerOptionsResult
  ] = await Promise.all([
    eventScoped("event_customers"),
    eventScoped("event_payments"),
    queryRows(
      "Quotations",
      supabase
        .from("quotations")
        .select("*")
        .eq("customer_id", customerId)
        .order("created_at", { ascending: false })
    ),
    queryRows(
      "Referrals",
      supabase
        .from("customer_referrals")
        .select("*")
        .or(`customer_id.eq.${customerId},referred_customer_id.eq.${customerId}`)
        .order("referral_date", { ascending: false })
    ),
    queryRows(
      "Communications",
      supabase
        .from("customer_communications")
        .select("*")
        .eq("customer_id", customerId)
        .order("communication_date", { ascending: false })
    ),
    queryRows(
      "Notes",
      supabase
        .from("customer_notes")
        .select("*")
        .eq("customer_id", customerId)
        .order("created_at", { ascending: false })
    ),
    queryRows(
      "Documents",
      supabase
        .from("customer_documents")
        .select("*")
        .eq("customer_id", customerId)
        .order("created_at", { ascending: false })
    ),
    queryRows(
      "Follow-ups",
      supabase
        .from("customer_followups")
        .select("*")
        .eq("customer_id", customerId)
        .order("due_date", { ascending: true })
    ),
    customer.source_id
      ? queryRows(
        "Source details",
        supabase.from("customer_sources").select("*").eq("id", customer.source_id)
      )
      : Promise.resolve({ data: [], warning: null }),
    customer.referred_by_customer_id
      ? queryRows(
        "Referrer details",
        supabase
          .from("customers")
          .select("id, customer_code, display_name, phone")
          .eq("id", customer.referred_by_customer_id)
      )
      : Promise.resolve({ data: [], warning: null }),
    queryRows(
      "Customer contact options",
      supabase
        .from("customers")
        .select("id, customer_code, display_name, phone")
        .eq("is_active", true)
        .is("deleted_at", null)
        .order("display_name")
    )
  ]);

  [
    contactsResult,
    paymentsResult,
    quotationsResult,
    referralsResult,
    communicationsResult,
    notesResult,
    documentsResult,
    followupsResult,
    sourceResult,
    referrerResult,
    customerOptionsResult
  ].forEach((result) => warnings.push(result.warning));

  const contactRows = [...contactsResult.data];

  events.forEach((event) => {
    if (!contactRows.some((row) => (
      row.event_id === event.id && row.customer_id === event.primary_customer_id
    ))) {
      contactRows.push({
        id: `primary-${event.id}`,
        event_id: event.id,
        customer_id: event.primary_customer_id,
        customer_role: "Primary",
        is_primary: true,
        remarks: "Primary customer"
      });
    }
  });

  const relatedCustomerIds = uniqueById([
    ...contactRows.map((row) => ({ id: row.customer_id })),
    ...referralsResult.data.flatMap((row) => [
      { id: row.customer_id },
      { id: row.referred_customer_id }
    ])
  ]).map((row) => row.id);

  const relatedCustomersResult = relatedCustomerIds.length
    ? await queryRows(
      "Related customers",
      supabase
        .from("customers")
        .select("id, customer_code, display_name, phone, email")
        .in("id", relatedCustomerIds)
    )
    : { data: [], warning: null };

  warnings.push(relatedCustomersResult.warning);

  const eventMap = new Map(events.map((event) => [event.id, event]));
  const customerMap = new Map(relatedCustomersResult.data.map((row) => [row.id, row]));

  const contacts = contactRows.map((row) => ({
    ...row,
    event: eventMap.get(row.event_id),
    contact: customerMap.get(row.customer_id)
  }));

  const referrals = referralsResult.data.map((row) => ({
    ...row,
    referrer: customerMap.get(row.customer_id),
    referredCustomer: customerMap.get(row.referred_customer_id)
  }));

  // event_payments has no customer_id. To avoid attributing another contact's
  // money to this customer, payment totals include only primary-customer events.
  const primaryEventIds = events
    .filter((event) => event.primary_customer_id === customerId)
    .map((event) => event.id);
  const customerPayments = paymentsResult.data.filter((payment) => (
    primaryEventIds.includes(payment.event_id)
  ));
  const financialEventIds = uniqueById([
    ...primaryEventIds.map((eventId) => ({ id: eventId })),
    ...quotationsResult.data.map((quotation) => ({ id: quotation.event_id }))
  ]).map((row) => row.id);

  const metrics = computeCustomerMetrics({
    events,
    payments: customerPayments,
    quotations: quotationsResult.data,
    financialEventIds
  });

  const activities = buildCustomerActivities({
    events,
    payments: customerPayments,
    quotations: quotationsResult.data,
    communications: communicationsResult.data,
    notes: notesResult.data,
    followups: followupsResult.data
  });

  return {
    customer,
    metrics,
    events,
    payments: customerPayments,
    quotations: quotationsResult.data,
    contacts,
    referrals,
    source: sourceResult.data[0] || null,
    referrer: referrerResult.data[0] || null,
    communications: communicationsResult.data,
    notes: notesResult.data,
    documents: documentsResult.data,
    followups: followupsResult.data,
    activities,
    customerOptions: customerOptionsResult.data,
    warnings: warnings.filter(Boolean)
  };
};

export const addEventContact = async ({ event_id, customer_id, customer_role, remarks }) => {
  const { data, error } = await supabase
    .from("event_customers")
    .upsert(
      [{
        event_id,
        customer_id,
        customer_role,
        is_primary: customer_role === "Primary",
        remarks: remarks || null
      }],
      { onConflict: "event_id,customer_id" }
    )
    .select()
    .single();

  if (error) throw error;

  return data;
};

export const createCustomerNote = async (customerId, note) => {
  const { data, error } = await supabase
    .from("customer_notes")
    .insert([{
      customer_id: customerId,
      note_type: note.note_type || "General",
      title: note.title || null,
      note: note.note,
      follow_up_date: note.follow_up_date || null,
      is_private: Boolean(note.is_private)
    }])
    .select()
    .single();

  if (error) throw error;

  return data;
};

export const createCustomerCommunication = async (customerId, communication) => {
  const { data, error } = await supabase
    .from("customer_communications")
    .insert([{
      customer_id: customerId,
      communication_type: communication.communication_type,
      subject: communication.subject || null,
      message: communication.message,
      communication_date: communication.communication_date || new Date().toISOString(),
      status: communication.status || "Completed"
    }])
    .select()
    .single();

  if (error) throw error;

  return data;
};

export const createCustomerFollowup = async (customerId, followup) => {
  const { data, error } = await supabase
    .from("customer_followups")
    .insert([{
      customer_id: customerId,
      followup_type: followup.followup_type || "Call",
      subject: followup.subject,
      description: followup.description || null,
      due_date: followup.due_date,
      priority: followup.priority || "Medium",
      status: followup.status || "Pending",
      reminder_at: followup.reminder_at || null
    }])
    .select()
    .single();

  if (error) throw error;

  return data;
};

export const completeCustomerFollowup = async (followupId) => {
  const { data, error } = await supabase
    .from("customer_followups")
    .update({
      status: "Completed",
      completed_date: new Date().toISOString()
    })
    .eq("id", followupId)
    .select()
    .single();

  if (error) throw error;

  return data;
};
