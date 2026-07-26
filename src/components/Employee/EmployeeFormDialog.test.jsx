import { validateEmployeeForm } from "./EmployeeFormDialog";

describe("employee intake validation", () => {
    test("requires the employee identity and employment fields", () => {
        expect(validateEmployeeForm({}, "add")).toEqual({
            full_name: "Employee name is required.",
            phone: "Phone number is required.",
            department: "Department is required.",
            designation: "Designation is required.",
            join_date: "Joining date is required."
        });
    });

    test("rejects invalid email and negative opening salary", () => {
        expect(validateEmployeeForm({
            full_name: "Vishal Makena",
            phone: "9876543210",
            department: "Operations",
            designation: "Event Manager",
            join_date: "2026-07-26",
            email: "not-an-email",
            current_salary: -1
        }, "add")).toEqual({
            current_salary: "Salary cannot be negative.",
            email: "Enter a valid email address."
        });
    });

    test("normal edits do not validate salary revisions", () => {
        expect(validateEmployeeForm({
            full_name: "Vishal Makena",
            phone: "9876543210",
            department: "Operations",
            designation: "Event Manager",
            join_date: "2026-07-26",
            current_salary: -1
        }, "edit")).toEqual({});
    });
});
