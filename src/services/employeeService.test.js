import {
    computeEmployeeMetrics,
    computeIncentiveSummary,
    sanitizeEmployeePayload
} from "./employeeService";

describe("employee service helpers", () => {
    test("sanitizes employee writes and excludes salary during normal edits", () => {
        const employee = {
            id: "server-id",
            employee_code: " EMP-100 ",
            full_name: "  Vishal Makena ",
            phone: " 9876543210 ",
            reporting_manager_id: "",
            current_salary: "50000",
            status: "",
            paid_amount: 999999
        };

        expect(sanitizeEmployeePayload(employee)).toEqual({
            employee_code: "EMP-100",
            full_name: "Vishal Makena",
            phone: "9876543210",
            reporting_manager_id: null,
            current_salary: 50000,
            status: "Active"
        });

        expect(sanitizeEmployeePayload(employee, { includeSalary: false }))
            .not.toHaveProperty("current_salary");
    });

    test("computes employee event and payment totals without archived records", () => {
        expect(computeEmployeeMetrics({
            employee: { pending_salary: 1000, pending_incentives: 500 },
            assignments: [
                { event_id: "event-1", assignment_type: "Manager", status: "Completed" },
                { event_id: "event-2", assignment_type: "Staff", status: "Assigned" },
                { event_id: "event-2", assignment_type: "Staff", status: "Cancelled" }
            ],
            payments: [
                { amount: 5000, payment_status: "Paid" },
                { amount: 750, payment_status: "Pending" }
            ],
            incentives: [
                { incentive_type: "Manager", amount: 2000, status: "Paid" },
                { incentive_type: "Monthly", amount: 500, status: "Pending" }
            ]
        })).toMatchObject({
            total_events: 2,
            active_assignments: 2,
            manager_events: 1,
            staff_events: 1,
            paid_amount: 5000,
            pending_amount: 750,
            incentive_paid: 2000,
            incentive_pending: 500,
            lifetime_incentive: 2500
        });
    });

    test("calculates manager, staff, monthly, yearly, paid, and lifetime incentives", () => {
        expect(computeIncentiveSummary([
            { incentive_type: "Manager", amount: 1000, status: "Paid" },
            { incentive_type: "Staff", amount: 750, status: "Pending" },
            { incentive_type: "Monthly", amount: 500, status: "Approved" },
            { incentive_type: "Yearly", amount: 2500, status: "Paid" }
        ])).toEqual({
            manager: 1000,
            staff: 750,
            monthly: 500,
            yearly: 2500,
            paid: 3500,
            pending: 1250,
            lifetime: 4750
        });
    });
});
