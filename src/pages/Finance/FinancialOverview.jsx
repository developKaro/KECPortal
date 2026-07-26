import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    Paper,
    Stack,
    Tab,
    Tabs,
    TextField,
    Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

import Title from "../../components/Title/Title";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import Loader from "../../components/Loader/Loader";
import ExpenseLedger from "../../components/Finance/ExpenseLedger";
import FinanceReports from "../../components/Finance/FinanceReports";
import FinanceExportMenu from "../../components/Finance/FinanceExportMenu";
import { getAllPayments } from "../../services/paymentService";
import { getExpenseWorkspace, getFinanceReportData } from "../../services/financeManagementService";
import { exportFinanceRows } from "../../utils/financeExports";
import { formatCurrency, formatDate } from "../../utils/format";

const number = (value) => Number(value || 0);

const PaymentLedger = ({ payments, loading, error, onReload }) => {
    const [search, setSearch] = useState("");

    const rows = useMemo(() => {
        const query = search.trim().toLowerCase();
        return payments.filter((payment) => {
            if (!query) return true;
            return [
                payment.payment_code,
                payment.event?.event_code,
                payment.event?.event_name,
                payment.event?.customer?.display_name,
                payment.vendor?.vendor_name,
                payment.payment_category,
                payment.payment_mode,
                payment.reference_number
            ].some((value) => String(value || "").toLowerCase().includes(query));
        });
    }, [payments, search]);

    const summary = useMemo(() => {
        const income = rows.filter((payment) => payment.payment_type === "Income").reduce((sum, payment) => sum + number(payment.amount), 0);
        const expenses = rows.filter((payment) => payment.payment_type === "Expense").reduce((sum, payment) => sum + number(payment.amount), 0);
        const refunds = rows.filter((payment) => payment.payment_category === "Refund").reduce((sum, payment) => sum + number(payment.amount), 0);
        return { income, expenses, refunds };
    }, [rows]);

    const columns = [
        { field: "payment_code", headerName: "Payment ID", minWidth: 155, flex: 0.7 },
        { field: "payment_date", headerName: "Date", width: 125, renderCell: ({ value }) => formatDate(value) },
        { field: "event", headerName: "Event", minWidth: 180, flex: 1, renderCell: ({ row }) => row.event?.event_name || row.event?.event_code || "-" },
        { field: "customer", headerName: "Customer", minWidth: 160, flex: 0.85, renderCell: ({ row }) => row.event?.customer?.display_name || "-" },
        { field: "payment_category", headerName: "Category", width: 130, renderCell: ({ value }) => <Chip size="small" variant="outlined" label={value || "Other"} /> },
        { field: "vendor", headerName: "Vendor", minWidth: 150, flex: 0.75, renderCell: ({ row }) => row.vendor?.vendor_name || "-" },
        { field: "payment_mode", headerName: "Method", width: 130 },
        { field: "payment_type", headerName: "Type", width: 110, renderCell: ({ value }) => <Chip size="small" label={value} color={value === "Income" ? "success" : "warning"} /> },
        { field: "amount", headerName: "Amount", width: 145, align: "right", headerAlign: "right", renderCell: ({ value }) => <Typography fontWeight={700}>{formatCurrency(value)}</Typography> }
    ];

    const exportColumns = [
        { field: "payment_code", label: "Payment ID" },
        { field: "payment_date", label: "Date" },
        { label: "Event", value: (row) => row.event?.event_name || row.event?.event_code || "" },
        { label: "Customer", value: (row) => row.event?.customer?.display_name || "" },
        { field: "payment_category", label: "Category" },
        { label: "Vendor", value: (row) => row.vendor?.vendor_name || "" },
        { field: "payment_mode", label: "Method" },
        { field: "payment_type", label: "Type" },
        { field: "amount", label: "Amount" },
        { field: "reference_number", label: "Reference" },
        { field: "remarks", label: "Remarks" }
    ];

    const metrics = [
        { label: "Customer Receipts", value: formatCurrency(summary.income), color: "green", icon: <TrendingUpIcon /> },
        { label: "Refunds", value: formatCurrency(summary.refunds), color: "red", icon: <TrendingDownIcon /> },
        { label: "Net Collected", value: formatCurrency(summary.income - summary.refunds), color: "purple", icon: <AccountBalanceWalletIcon /> },
        { label: "Payment Entries", value: rows.length, color: "blue", icon: <ReceiptLongIcon /> }
    ];

    return (
        <Stack spacing={2}>
            {error && <Alert severity="error" action={<Button color="inherit" size="small" onClick={onReload}>Retry</Button>}>{error}</Alert>}
            <SummaryCard metrics={metrics} />
            <Paper variant="outlined" sx={{ p: { xs: 1.25, sm: 2 } }}>
                <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={1.5} sx={{ mb: 1.5 }}>
                    <Box>
                        <Typography variant="h6">Payment ledger</Typography>
                        <Typography variant="body2" color="text.secondary">Customer receipts, refunds, and event-linked cash movements.</Typography>
                    </Box>
                    <Stack direction={{ xs: "column", sm: "row" }} gap={1}>
                        <TextField size="small" label="Search payments" value={search} onChange={(event) => setSearch(event.target.value)} sx={{ minWidth: { sm: 250 } }} />
                        <FinanceExportMenu disabled={!rows.length} onExport={(format) => exportFinanceRows({ format, title: "Payment Ledger", columns: exportColumns, rows })} />
                    </Stack>
                </Stack>
                <DataGrid
                    rows={rows}
                    columns={columns}
                    loading={loading}
                    autoHeight
                    disableRowSelectionOnClick
                    initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
                    pageSizeOptions={[10, 25, 50, 100]}
                    sx={{ border: 0, minHeight: 260, "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" } }}
                />
            </Paper>
        </Stack>
    );
};

const emptyWorkspace = { expenses: [], categories: [], events: [], customers: [], vendors: [], investors: [], employees: [] };

const FinancialOverview = ({ mode = "payments" }) => {
    const isExpenses = mode === "expenses";
    const [activeTab, setActiveTab] = useState(0);
    const [payments, setPayments] = useState([]);
    const [expenseWorkspace, setExpenseWorkspace] = useState(emptyWorkspace);
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [ledgerError, setLedgerError] = useState("");
    const [reportError, setReportError] = useState("");

    const loadData = useCallback(async () => {
        setLoading(true);
        setLedgerError("");
        setReportError("");
        const [ledgerResult, reportResult] = await Promise.allSettled([
            isExpenses ? getExpenseWorkspace() : getAllPayments(),
            getFinanceReportData()
        ]);

        if (ledgerResult.status === "fulfilled") {
            if (isExpenses) setExpenseWorkspace(ledgerResult.value);
            else setPayments(ledgerResult.value);
        } else {
            setLedgerError(ledgerResult.reason?.message || "Unable to load finance ledger.");
        }

        if (reportResult.status === "fulfilled") setReportData(reportResult.value);
        else setReportError(reportResult.reason?.message || "Unable to load finance reports.");
        setLoading(false);
    }, [isExpenses]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    if (loading && !reportData && !(isExpenses ? expenseWorkspace.expenses.length : payments.length)) return <Loader />;

    const title = isExpenses ? "Expenses" : "Payments";
    const subtitle = isExpenses
        ? "Record, approve, pay, and audit expenses across events and business parties."
        : "Review payments and analyse the full financial position of the business.";

    return (
        <Box>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "flex-start" }} gap={2}>
                <Title subtitle={subtitle}>{title}</Title>
                <Button variant="outlined" onClick={loadData} disabled={loading}>Refresh</Button>
            </Stack>

            <Paper variant="outlined" sx={{ mb: 2, px: { xs: 0.5, sm: 1 } }}>
                <Tabs value={activeTab} onChange={(_event, value) => setActiveTab(value)} variant="scrollable" allowScrollButtonsMobile>
                    <Tab label={isExpenses ? "Expense Ledger" : "Payment Ledger"} />
                    <Tab label="Financial Reports" />
                </Tabs>
            </Paper>

            {activeTab === 0 && (isExpenses
                ? <ExpenseLedger workspace={expenseWorkspace} loading={loading} error={ledgerError} onReload={loadData} />
                : <PaymentLedger payments={payments} loading={loading} error={ledgerError} onReload={loadData} />)}
            {activeTab === 1 && <FinanceReports data={reportData} loading={loading} error={reportError} onRetry={loadData} />}
        </Box>
    );
};

export const PaymentsOverview = () => <FinancialOverview mode="payments" />;
export const ExpensesOverview = () => <FinancialOverview mode="expenses" />;

export default FinancialOverview;
