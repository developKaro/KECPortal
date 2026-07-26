const filenameSafe = (value) => String(value || "finance-report")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "finance-report";

const displayValue = (value) => {
    if (value === null || value === undefined) return "";
    if (value instanceof Date) return value.toISOString();
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
};

const escapeCsv = (value) => {
    const text = displayValue(value);
    return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

const escapeHtml = (value) => displayValue(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const pdfSafe = (value) => displayValue(value)
    .replaceAll("₹", "INR ")
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "")
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");

export const toCsv = ({ columns, rows }) => {
    const headers = columns.map((column) => escapeCsv(column.label));
    const body = rows.map((row) => columns.map((column) => (
        escapeCsv(column.value ? column.value(row) : row[column.field])
    )));
    return [headers, ...body].map((line) => line.join(",")).join("\r\n");
};

export const toExcelHtml = ({ title, columns, rows }) => `<!doctype html>
<html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title></head>
<body><table border="1"><caption><strong>${escapeHtml(title)}</strong></caption>
<thead><tr>${columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join("")}</tr></thead>
<tbody>${rows.map((row) => `<tr>${columns.map((column) => `<td>${escapeHtml(column.value ? column.value(row) : row[column.field])}</td>`).join("")}</tr>`).join("")}</tbody>
</table></body></html>`;

const wrapPdfLine = (line, limit = 102) => {
    if (line.length <= limit) return [line];
    const chunks = [];
    let remaining = line;
    while (remaining.length > limit) {
        let index = remaining.lastIndexOf(" ", limit);
        if (index < Math.floor(limit * 0.55)) index = limit;
        chunks.push(remaining.slice(0, index));
        remaining = remaining.slice(index).trimStart();
    }
    if (remaining) chunks.push(remaining);
    return chunks;
};

export const toPdfDocument = ({ title, columns, rows }) => {
    const header = columns.map((column) => column.label).join(" | ");
    const sourceLines = [title, "", header, "-".repeat(Math.min(header.length, 102))];
    rows.forEach((row) => {
        sourceLines.push(columns.map((column) => (
            displayValue(column.value ? column.value(row) : row[column.field])
        )).join(" | "));
    });

    const lines = sourceLines.flatMap((line) => wrapPdfLine(pdfSafe(line)));
    const pageSize = 46;
    const pages = [];
    for (let index = 0; index < lines.length; index += pageSize) {
        pages.push(lines.slice(index, index + pageSize));
    }
    if (!pages.length) pages.push([pdfSafe(title)]);

    const objects = [];
    const addObject = (body) => {
        objects.push(body);
        return objects.length;
    };
    const catalogId = addObject("");
    const pagesId = addObject("");
    const fontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
    const pageIds = pages.map((pageLines) => {
        const commands = ["BT", "/F1 9 Tf", "40 800 Td", "12 TL"];
        pageLines.forEach((line, index) => {
            commands.push(`${index ? "T* " : ""}(${line}) Tj`);
        });
        commands.push("ET");
        const stream = commands.join("\n");
        const contentId = addObject(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
        return addObject(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`);
    });
    objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objects[pagesId - 1] = `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] >>`;

    let document = "%PDF-1.4\n";
    const offsets = [0];
    objects.forEach((body, index) => {
        offsets.push(document.length);
        document += `${index + 1} 0 obj\n${body}\nendobj\n`;
    });
    const xrefOffset = document.length;
    document += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    offsets.slice(1).forEach((offset) => {
        document += `${String(offset).padStart(10, "0")} 00000 n \n`;
    });
    document += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    return document;
};

const download = ({ content, mimeType, filename }) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
};

export const exportFinanceRows = ({ format, title, columns, rows }) => {
    const baseName = `${filenameSafe(title)}-${new Date().toISOString().slice(0, 10)}`;
    if (format === "csv") {
        download({ content: `\uFEFF${toCsv({ columns, rows })}`, mimeType: "text/csv;charset=utf-8", filename: `${baseName}.csv` });
        return;
    }
    if (format === "excel") {
        download({ content: `\uFEFF${toExcelHtml({ title, columns, rows })}`, mimeType: "application/vnd.ms-excel;charset=utf-8", filename: `${baseName}.xls` });
        return;
    }
    if (format === "pdf") {
        download({ content: toPdfDocument({ title, columns, rows }), mimeType: "application/pdf", filename: `${baseName}.pdf` });
        return;
    }
    throw new Error(`Unsupported export format: ${format}`);
};
