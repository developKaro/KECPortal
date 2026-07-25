import {
  buildCustomerActivities,
  computeCustomerMetrics,
  mergeCustomerEvents,
  sanitizeCustomerPayload
} from "./customerService";

describe("customerService helpers", () => {
  test("sanitizes customer writes and keeps generated fields server-owned", () => {
    expect(sanitizeCustomerPayload({
      id: "generated-id",
      customer_code: "generated-code",
      first_name: "  Khushi  ",
      last_name: "  Events ",
      display_name: "",
      phone: " 9876543210 ",
      source_id: "",
      total_paid: 999999
    })).toEqual({
      first_name: "Khushi",
      last_name: "Events",
      display_name: "Khushi Events",
      phone: "9876543210",
      source_id: null
    });
  });

  test("merges primary and secondary event histories without duplicates", () => {
    expect(mergeCustomerEvents(
      [{ id: "a", event_date: "2026-01-01" }],
      [{ id: "a", event_date: "2026-01-01" }, { id: "b", event_date: "2026-02-01" }]
    ).map((event) => event.id)).toEqual(["b", "a"]);
  });

  test("computes event counts and customer-facing financial totals", () => {
    const metrics = computeCustomerMetrics({
      events: [
        {
          id: "event-1",
          event_date: "2099-01-01",
          status: "Confirmed",
          estimated_revenue: 90000,
          is_active: true
        },
        {
          id: "event-2",
          event_date: "2020-01-01",
          status: "Completed",
          estimated_revenue: 50000,
          is_active: true
        }
      ],
      quotations: [
        { id: "q1", event_id: "event-1", status: "Approved", version_no: 1, total_amount: 95000 },
        { id: "q2", event_id: "event-1", status: "Approved", version_no: 2, total_amount: 100000 }
      ],
      payments: [
        { id: "p1", payment_type: "Income", payment_category: "Advance", amount: 25000 },
        { id: "p2", payment_type: "Expense", payment_category: "Refund", amount: 5000 }
      ]
    });

    expect(metrics).toEqual({
      totalEvents: 2,
      upcomingEvents: 1,
      completedEvents: 1,
      activeEvents: 1,
      eventValue: 150000,
      amountPaid: 20000,
      amountPending: 130000
    });

    expect(computeCustomerMetrics({
      events: [
        { id: "primary", status: "Confirmed", event_date: "2099-01-01", estimated_revenue: 80000 },
        { id: "secondary", status: "Confirmed", event_date: "2099-02-01", estimated_revenue: 50000 }
      ],
      financialEventIds: ["primary"]
    }).eventValue).toBe(80000);
  });

  test("builds a newest-first combined activity stream", () => {
    const activities = buildCustomerActivities({
      events: [{ id: "e1", event_name: "Wedding", event_date: "2026-01-01" }],
      communications: [{
        id: "c1",
        communication_type: "Phone",
        subject: "Requirements",
        message: "Discussed guest count",
        communication_date: "2026-02-01T10:00:00Z"
      }]
    });

    expect(activities.map((activity) => activity.id)).toEqual([
      "communication-c1",
      "event-e1"
    ]);
  });
});
