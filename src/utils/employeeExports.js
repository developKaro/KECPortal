const EMPLOYEE_EXPORT_COLUMNS = [
    ["employee_code", "Employee ID"],
    ["full_name", "Name"],
    ["department", "Department"],
    ["designation", "Designation"],
    ["current_salary", "Current Salary"],
    ["status", "Status"],
    ["total_events", "Events"],
    ["paid_amount", "Paid Amount"],
    ["pending_amount", "Pending Amount"]
];

const safeText = (value) => String(value ?? "")
    .replace(/\r?\n/g, " ")
    .trim();

const csvCell = (value) => `"${safeText(value).replace(/"/g, "\"\"")}"`;

const employeeExportRows = (rows) => rows.map((row) => ({
    ...row,
    full_name: row.full_name || [row.first_name, row.last_name].filter(Boolean).join(" "),
    total_events: row.total_events ?? row.event_count ?? 0,
    paid_amount: row.paid_amount ?? row.total_paid ?? 0,
    pending_amount: row.pending_amount ?? (
        Number(row.pending_salary || 0) + Number(row.pending_incentives || 0)
    )
}));

export const buildEmployeeCsv = (rows) => {
    const normalizedRows = employeeExportRows(rows);
    return [
        EMPLOYEE_EXPORT_COLUMNS.map(([, label]) => csvCell(label)).join(","),
        ...normalizedRows.map((row) => EMPLOYEE_EXPORT_COLUMNS
            .map(([key]) => csvCell(row[key]))
            .join(","))
    ].join("\r\n");
};

const htmlEscape = (value) => safeText(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const buildEmployeeExcelHtml = (rows) => {
    const normalizedRows = employeeExportRows(rows);
    const headers = EMPLOYEE_EXPORT_COLUMNS
        .map(([, label]) => `<th>${htmlEscape(label)}</th>`)
        .join("");
    const body = normalizedRows.map((row) => (
        `<tr>${EMPLOYEE_EXPORT_COLUMNS
            .map(([key]) => `<td>${htmlEscape(row[key])}</td>`)
            .join("")}</tr>`
    )).join("");

    return [
        "<!doctype html>",
        "<html><head><meta charset=\"utf-8\"><style>",
        "table{border-collapse:collapse;font-family:Arial,sans-serif;font-size:12px}",
        "th,td{border:1px solid #cbd5e1;padding:7px;text-align:left}",
        "th{background:#f8fafc;font-weight:700}",
        "</style></head><body>",
        "<h2>Khushi Event Creations - Employee Report</h2>",
        `<table><thead><tr>${headers}</tr></thead><tbody>${body}</tbody></table>`,
        "</body></html>"
    ].join("");
};

const pdfEscape = (value) => safeText(value)
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");

const clip = (value, length) => {
    const text = pdfEscape(value);
    return text.length <= length ? text : `${text.slice(0, Math.max(length - 3, 0))}...`;
};

const buildPdfPageStream = (rows, pageNumber, pageCount) => {
    const lines = [
        "BT",
        "/F1 14 Tf",
        "40 805 Td",
        "(Khushi Event Creations - Employee Report) Tj",
        "/F1 8 Tf",
        "0 -22 Td",
        `(Page ${pageNumber} of ${pageCount}) Tj`,
        "0 -20 Td",
        "(Employee ID | Name | Department | Status | Events | Paid | Pending) Tj",
        "0 -14 Td"
    ];

    rows.forEach((row) => {
        const name = row.full_name || [row.first_name, row.last_name].filter(Boolean).join(" ");
        const line = [
            clip(row.employee_code, 14).padEnd(14),
            clip(name, 24).padEnd(24),
            clip(row.department, 16).padEnd(16),
            clip(row.status, 10).padEnd(10),
            String(row.total_events ?? row.event_count ?? 0).padStart(3),
            String(row.paid_amount ?? row.total_paid ?? 0).padStart(10),
            String(row.pending_amount ?? (
                Number(row.pending_salary || 0) + Number(row.pending_incentives || 0)
            )).padStart(10)
        ].join(" | ");

        lines.push(`(${pdfEscape(line)}) Tj`, "0 -14 Td");
    });

    lines.push("ET");
    return lines.join("\n");
};

export const buildEmployeePdf = (rows) => {
    const normalizedRows = employeeExportRows(rows);
    const rowsPerPage = 42;
    const pageChunks = [];

    for (let index = 0; index < normalizedRows.length; index += rowsPerPage) {
        pageChunks.push(normalizedRows.slice(index, index + rowsPerPage));
    }

    if (pageChunks.length === 0) pageChunks.push([]);

    const pageCount = pageChunks.length;
    const objects = [];
    const addObject = (content) => {
        objects.push(content);
        return objects.length;
    };

    const catalogId = addObject("");
    const pagesId = addObject("");
    const fontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
    const pageIds = [];

    pageChunks.forEach((pageRows, index) => {
        const stream = buildPdfPageStream(pageRows, index + 1, pageCount);
        const streamId = addObject(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
        const pageId = addObject(
            `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 595 842] ` +
            `/Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${streamId} 0 R >>`
        );
        pageIds.push(pageId);
    });

    objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objects[pagesId - 1] = (
        `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] ` +
        `/Count ${pageIds.length} >>`
    );

    let document = "%PDF-1.4\n";
    const offsets = [0];

    objects.forEach((content, index) => {
        offsets.push(document.length);
        document += `${index + 1} 0 obj\n${content}\nendobj\n`;
    });

    const xrefOffset = document.length;
    document += `xref\n0 ${objects.length + 1}\n`;
    document += "0000000000 65535 f \n";
    offsets.slice(1).forEach((offset) => {
        document += `${String(offset).padStart(10, "0")} 00000 n \n`;
    });
    document += (
        `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\n` +
        `startxref\n${xrefOffset}\n%%EOF`
    );

    return document;
};

const downloadBlob = (content, mimeType, fileName) => {
    const blob = content instanceof Blob
        ? content
        : new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
};

export const exportEmployees = (format, rows) => {
    const date = new Date().toISOString().slice(0, 10);

    if (format === "csv") {
        downloadBlob(
            `\uFEFF${buildEmployeeCsv(rows)}`,
            "text/csv;charset=utf-8",
            `employees-${date}.csv`
        );
        return;
    }

    if (format === "excel") {
        downloadBlob(
            buildEmployeeExcelHtml(rows),
            "application/vnd.ms-excel;charset=utf-8",
            `employees-${date}.xls`
        );
        return;
    }

    if (format === "pdf") {
        downloadBlob(
            buildEmployeePdf(rows),
            "application/pdf",
            `employees-${date}.pdf`
        );
        return;
    }

    throw new Error(`Unsupported export format: ${format}`);
};

export { EMPLOYEE_EXPORT_COLUMNS };
