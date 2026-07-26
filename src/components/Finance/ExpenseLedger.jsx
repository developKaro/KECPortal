import { useDeferredValue, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Link,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Tooltip,
    Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import ArchiveIcon from "@mui/icons-material/Archive";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import EditIcon from "@mui/icons-material/Edit";
import PaymentsIcon from "@mui/icons-material/Payments";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import VisibilityIcon from "@mui/icons-material/Visibility";

import CommonButton from "../CommonButton/CommonButton";
import SummaryCard from "../SummaryCard/SummaryCard";
import { formatCurrency, formatDate } from "../../utils/format";
import { exportFinanceRows } from "../../utils/financeExports";
import { saveExpense, softDeleteExpense, uploadExpenseReceipt } from "../../services/financeManagementService";
import ExpenseFormDialog from "./ExpenseFormDialog";
import FinanceExportMenu from "./FinanceExportMenu";

const statusColor = (value) => {
    if (["Approved", "Paid"].includes(value)) return "success";
    if (["Rejected", "Cancelled"].includes(value)) return "error";
    if (["Submitted", "Partially Paid", "Pending"].includes(value)) return "warning";
    return "default";
};

const ExpenseLedger = ({ workspace, loading, error, onReload }) => {
    const [search, setSearch] = useState("");
    const deferredSearch = useDeferredValue(search);
    const [categoryId, setCategoryId] = useState("");
    const [eventId, setEventId] = useState("");
    const [approval, setApproval] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [dialog, setDialog] = useState({ open: false, mode: "add", expense: null });
    const [archiveTarget, setArchiveTarget] = useState(null);
    const [archiveReason, setArchiveReason] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [mutationError, setMutationError] = useState("");
    const [notice, setNotice] = useState("");

    const rows = useMemo(() => {
        const query = deferredSearch.trim().toLowerCase();
        return (workspace.expenses || []).filter((expense) => {
            if (categoryId && expense.category_id !== categoryId) return false;
            if (eventId && expense.event_id !== eventId) return false;
            if (approval && (expense.approval_status || expense.expense_status) !== approval) return false;
            if (paymentStatus && expense.payment_status !== paymentStatus) return false;
            if (dateFrom && expense.expense_date < dateFrom) return false;
            if (dateTo && expense.expense_date > dateTo) return false;
            if (!query) return true;
            return [
                expense.expense_code,
                expense.description,
                expense.category?.category_name,
                expense.event?.event_name,
                expense.customer?.display_name,
                expense.employee?.full_name,
                expense.vendor?.vendor_name,
                expense.investor?.investor_name,
                expense.remarks
            ].some((value) => String(value || "").toLowerCase().includes(query));
        });
    }, [approval, categoryId, dateFrom, dateTo, deferredSearch, eventId, paymentStatus, workspace.expenses]);

    const summary = useMemo(() => rows.reduce((totals, expense) => {
        const total = Number(expense.total_amount ?? (Number(expense.amount || 0) + Number(expense.tax_amount || 0)));
        const paid = Number(expense.paid_amount || 0);
        return { total: totals.total + total, paid: totals.paid + paid, pending: totals.pending + Math.max(total - paid, 0) };
    }, { total: 0, paid: 0, pending: 0 }), [rows]);

    const openDialog = (mode, expense = null) => {
        setMutationError("");
        setDialog({ open: true, mode, expense });
    };

    const handleSave = async ({ values, receipt }) => {
        try {
            setSubmitting(true);
            setMutationError("");
            const receiptFields = receipt
                ? await uploadExpenseReceipt({ file: receipt, expenseCode: values.expense_code })
                : {};
            await saveExpense({ id: dialog.expense?.id || null, values: { ...values, ...receiptFields } });
            setDialog({ open: false, mode: "add", expense: null });
            setNotice(dialog.mode === "edit" ? "Expense updated." : "Expense recorded.");
            await onReload();
        } catch (saveError) {
            setMutationError(saveError.message || "Unable to save this expense.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleArchive = async () => {
        try {
            setSubmitting(true);
            setMutationError("");
            await softDeleteExpense({ id: archiveTarget.id, reason: archiveReason.trim() });
            setArchiveTarget(null);
            setArchiveReason("");
            setNotice("Expense archived. Historical audit data was retained.");
            await onReload();
        } catch (archiveError) {
            setMutationError(archiveError.message || "Unable to archive this expense.");
        } finally {
            setSubmitting(false);
        }
    };

    const columns = [
        { field: "expense_code", headerName: "Expense ID", minWidth: 165, flex: 0.65 },
        { field: "expense_date", headerName: "Date", width: 125, renderCell: ({ value }) => formatDate(value) },
        { field: "description", headerName: "Description", minWidth: 210, flex: 1 },
        { field: "category", headerName: "Category", minWidth: 130, flex: 0.55, renderCell: ({ row }) => row.category?.category_name || "-" },
        { field: "event", headerName: "Event", minWidth: 170, flex: 0.75, renderCell: ({ row }) => row.event?.event_name || "General" },
        { field: "payee", headerName: "Linked Party", minWidth: 165, flex: 0.7, renderCell: ({ row }) => row.vendor?.vendor_name || row.employee?.full_name || row.customer?.display_name || row.investor?.investor_name || "-" },
        {
            field: "approval_status",
            headerName: "Approval",
            width: 125,
            valueGetter: (_value, row) => row.approval_status || row.expense_status || "Pending",
            renderCell: ({ value }) => <Chip size="small" color={statusColor(value)} variant="outlined" label={value} />
        },
        {
            field: "payment_status",
            headerName: "Payment",
            width: 135,
            renderCell: ({ value }) => <Chip size="small" color={statusColor(value)} variant="outlined" label={value || "Pending"} />
        },
        {
            field: "total_amount",
            headerName: "Total",
            width: 140,
            align: "right",
            headerAlign: "right",
            valueGetter: (_value, row) => Number(row.total_amount ?? (Number(row.amount || 0) + Number(row.tax_amount || 0))),
            renderCell: ({ value }) => <Typography fontWeight={700}>{formatCurrency(value)}</Typography>
        },
        {
            field: "receipt",
            headerName: "Receipt",
            width: 100,
            sortable: false,
            renderCell: ({ row }) => row.receipt_signed_url
                ? <Link href={row.receipt_signed_url} target="_blank" rel="noreferrer" aria-label={`Open receipt for ${row.expense_code}`}><AttachFileIcon fontSize="small" /></Link>
                : "-"
        },
        {
            field: "actions",
            headerName: "Actions",
            width: 135,
            sortable: false,
            filterable: false,
            renderCell: ({ row }) => (
                <Stack direction="row">
                    <Tooltip title="View"><IconButton size="small" onClick={() => openDialog("view", row)}><VisibilityIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Edit"><IconButton size="small" onClick={() => openDialog("edit", row)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Archive"><IconButton size="small" color="error" onClick={() => { setMutationError(""); setArchiveTarget(row); }}><ArchiveIcon fontSize="small" /></IconButton></Tooltip>
                </Stack>
            )
        }
    ];

    const exportColumns = [
        { field: "expense_code", label: "Expense ID" },
        { field: "expense_date", label: "Date" },
        { label: "Description", value: (row) => row.description },
        { label: "Category", value: (row) => row.category?.category_name || "" },
        { label: "Event", value: (row) => row.event?.event_name || "General" },
        { label: "Customer", value: (row) => row.customer?.display_name || "" },
        { label: "Employee", value: (row) => row.employee?.full_name || "" },
        { label: "Vendor", value: (row) => row.vendor?.vendor_name || "" },
        { label: "Investor", value: (row) => row.investor?.investor_name || "" },
        { label: "Approval", value: (row) => row.approval_status || row.expense_status || "Pending" },
        { field: "payment_status", label: "Payment Status" },
        { field: "amount", label: "Amount" },
        { field: "tax_amount", label: "Tax" },
        { label: "Total", value: (row) => row.total_amount ?? (Number(row.amount || 0) + Number(row.tax_amount || 0)) },
        { field: "paid_amount", label: "Paid Amount" },
        { field: "payment_mode", label: "Payment Method" },
        { field: "remarks", label: "Remarks" }
    ];

    const clearFilters = () => {
        setSearch("");
        setCategoryId("");
        setEventId("");
        setApproval("");
        setPaymentStatus("");
        setDateFrom("");
        setDateTo("");
    };

    const metrics = [
        { label: "Filtered Expenses", value: formatCurrency(summary.total), color: "red", icon: <ReceiptLongIcon /> },
        { label: "Paid", value: formatCurrency(summary.paid), color: "green", icon: <PaymentsIcon /> },
        { label: "Pending", value: formatCurrency(summary.pending), color: "orange", icon: <PaymentsIcon /> },
        { label: "Entries", value: rows.length, color: "blue", icon: <ReceiptLongIcon /> }
    ];

    return (
        <Stack spacing={2}>
            {error && <Alert severity="error" action={<Button color="inherit" size="small" onClick={onReload}>Retry</Button>}>{error}</Alert>}
            {mutationError && !dialog.open && <Alert severity="error" onClose={() => setMutationError("")}>{mutationError}</Alert>}
            {notice && <Alert severity="success" onClose={() => setNotice("")}>{notice}</Alert>}

            <SummaryCard metrics={metrics} />

            <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
                <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} gap={1.5}>
                    <Box>
                        <Typography variant="h6">Expense ledger</Typography>
                        <Typography variant="body2" color="text.secondary">Approval, payment, receipts, and linked business parties stay traceable in one ledger.</Typography>
                    </Box>
                    <Stack direction={{ xs: "column", sm: "row" }} gap={1}>
                        <Button variant="text" onClick={clearFilters}>Clear filters</Button>
                        <FinanceExportMenu disabled={!rows.length} onExport={(format) => exportFinanceRows({ format, title: "Expense Ledger", columns: exportColumns, rows })} />
                        <CommonButton startIcon={<AddIcon />} onClick={() => openDialog("add")} sx={{ minWidth: 160 }}>Record Expense</CommonButton>
                    </Stack>
                </Stack>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" }, gap: 1.5, mt: 2 }}>
                    <TextField size="small" label="Search expenses" value={search} onChange={(event) => setSearch(event.target.value)} />
                    <TextField select size="small" label="Category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
                        <MenuItem value="">All categories</MenuItem>
                        {(workspace.categories || []).map((item) => <MenuItem key={item.id} value={item.id}>{item.category_name}</MenuItem>)}
                    </TextField>
                    <TextField select size="small" label="Event" value={eventId} onChange={(event) => setEventId(event.target.value)}>
                        <MenuItem value="">All events</MenuItem>
                        {(workspace.events || []).map((item) => <MenuItem key={item.id} value={item.id}>{item.event_name}</MenuItem>)}
                    </TextField>
                    <TextField select size="small" label="Approval" value={approval} onChange={(event) => setApproval(event.target.value)}>
                        <MenuItem value="">All approvals</MenuItem>
                        {["Pending", "Approved", "Rejected"].map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                    </TextField>
                    <TextField select size="small" label="Payment" value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)}>
                        <MenuItem value="">All payments</MenuItem>
                        {["Pending", "Partially Paid", "Paid", "Cancelled"].map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                    </TextField>
                    <TextField size="small" type="date" label="From" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} InputLabelProps={{ shrink: true }} />
                    <TextField size="small" type="date" label="To" value={dateTo} onChange={(event) => setDateTo(event.target.value)} InputLabelProps={{ shrink: true }} />
                </Box>
            </Paper>

            <Paper variant="outlined" sx={{ p: { xs: 1, sm: 1.5 } }}>
                <DataGrid
                    rows={rows}
                    columns={columns}
                    loading={loading}
                    autoHeight
                    disableRowSelectionOnClick
                    pageSizeOptions={[10, 25, 50, 100]}
                    initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
                    localeText={{ noRowsLabel: "No expenses match the selected filters." }}
                    sx={{ border: 0, minHeight: 260, "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" } }}
                />
            </Paper>

            <ExpenseFormDialog
                open={dialog.open}
                mode={dialog.mode}
                expense={dialog.expense}
                lookups={workspace}
                submitting={submitting}
                submitError={mutationError}
                onClose={() => setDialog({ open: false, mode: "add", expense: null })}
                onSave={handleSave}
            />

            <Dialog open={Boolean(archiveTarget)} onClose={submitting ? undefined : () => setArchiveTarget(null)} maxWidth="xs" fullWidth>
                <DialogTitle>Archive expense?</DialogTitle>
                <DialogContent dividers>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        The expense will leave active views, while its financial and audit history remains stored.
                    </Typography>
                    <TextField fullWidth multiline minRows={2} label="Archive reason" value={archiveReason} onChange={(event) => setArchiveReason(event.target.value)} />
                    {mutationError && <Alert severity="error" sx={{ mt: 2 }}>{mutationError}</Alert>}
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <CommonButton variant="outlined" onClick={() => setArchiveTarget(null)} disabled={submitting}>Cancel</CommonButton>
                    <CommonButton color="error" onClick={handleArchive} loading={submitting}>Archive</CommonButton>
                </DialogActions>
            </Dialog>
        </Stack>
    );
};

export default ExpenseLedger;
