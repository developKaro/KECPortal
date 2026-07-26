import {
    buildEmployeeCsv,
    buildEmployeeExcelHtml,
    buildEmployeePdf
} from "./employeeExports";

const rows = [{
    employee_code: "EMP-0001",
    full_name: "Makena, Vishal",
    department: "Operations",
    designation: "Event Manager",
    current_salary: 50000,
    status: "Active",
    total_events: 4,
    paid_amount: 125000,
    pending_amount: 15000
}];

describe("employee export helpers", () => {
    test("builds escaped CSV with all financial columns", () => {
        const csv = buildEmployeeCsv(rows);

        expect(csv).toContain("\"Employee ID\"");
        expect(csv).toContain("\"Makena, Vishal\"");
        expect(csv).toContain("\"125000\"");
        expect(csv).toContain("\"15000\"");
    });

    test("builds an Excel-compatible table without injecting raw HTML", () => {
        const html = buildEmployeeExcelHtml([
            { ...rows[0], full_name: "<script>alert(1)</script>" }
        ]);

        expect(html).toContain("<table>");
        expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
        expect(html).not.toContain("<script>alert(1)</script>");
    });

    test("builds a downloadable PDF document", () => {
        const pdf = buildEmployeePdf(rows);

        expect(pdf.startsWith("%PDF-1.4")).toBe(true);
        expect(pdf).toContain("Khushi Event Creations - Employee Report");
        expect(pdf.endsWith("%%EOF")).toBe(true);
    });
});
