import { toCsv, toExcelHtml, toPdfDocument } from "./financeExports";

const columns = [
    { field: "name", label: "Name" },
    { field: "amount", label: "Amount" }
];

describe("finance exports", () => {
    test("escapes commas, quotes, and new lines in CSV output", () => {
        const csv = toCsv({ columns, rows: [{ name: 'Food, "premium"\nservice', amount: 2500 }] });
        expect(csv).toContain('"Food, ""premium""\nservice",2500');
    });

    test("escapes user-entered values in Excel-compatible HTML", () => {
        const html = toExcelHtml({ title: "Expense <Report>", columns, rows: [{ name: "A & B", amount: 10 }] });
        expect(html).toContain("Expense &lt;Report&gt;");
        expect(html).toContain("A &amp; B");
        expect(html).not.toContain("<td>A & B</td>");
    });

    test("creates a downloadable PDF document without third-party dependencies", () => {
        const pdf = toPdfDocument({ title: "Cash Flow", columns, rows: [{ name: "Receipt", amount: "₹ 5,000" }] });
        expect(pdf.startsWith("%PDF-1.4")).toBe(true);
        expect(pdf).toContain("Cash Flow");
        expect(pdf).toContain("INR  5,000");
        expect(pdf.endsWith("%%EOF")).toBe(true);
    });
});
