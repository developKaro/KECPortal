import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    Paper,
    Stack,
    TextField,
    Typography
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

import Title from "../../components/Title/Title";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import Loader from "../../components/Loader/Loader";
import { getAllPayments } from "../../services/paymentService";
import { formatCurrency, formatDate } from "../../utils/format";

const number = (value) => Number(value || 0);

const FinancialOverview = ({ mode = "payments" }) => {
    const isExpenses = mode === "expenses";
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const loadPayments = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            setPayments(await getAllPayments());
        } catch (loadError) {
            console.error(loadError);
            setError(loadError.message || "Unable to load financial records.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadPayments();
    }, [loadPayments]);

    const rows = useMemo(() => {
        const query = search.trim().toLowerCase();
        return payments.filter((payment) => {
            if (isExpenses && payment.payment_type !== "Expense") return false;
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
    }, [payments, search, isExpenses]);

    const summary = useMemo(() => {
        const income = rows
            .filter((payment) => payment.payment_type === "Income")
            .reduce((sum, payment) => sum + number(payment.amount), 0);
        const expenses = rows
            .filter((payment) => payment.payment_type === "Expense")
            .reduce((sum, payment) => sum + number(payment.amount), 0);
        const refunds = rows
            .filter((payment) => payment.payment_category === "Refund")
            .reduce((sum, payment) => sum + number(payment.amount), 0);
        const vendorExpenses = rows
            .filter((payment) => payment.payment_type === "Expense" && payment.vendor_id)
            .reduce((sum, payment) => sum + number(payment.amount), 0);

        return { income, expenses, refunds, vendorExpenses };
    }, [rows]);

    const metrics = isExpenses
        ? [
            { label: "Total Expenses", value: formatCurrency(summary.expenses), color: "blue", icon: <TrendingDownIcon /> },
            { label: "Vendor Payments", value: formatCurrency(summary.vendorExpenses), color: "orange", icon: <ReceiptLongIcon /> },
            { label: "Other Expenses", value: formatCurrency(summary.expenses - summary.vendorExpenses), color: "purple", icon: <AccountBalanceWalletIcon /> },
            { label: "Expense Entries", value: rows.length, color: "red", icon: <ReceiptLongIcon /> }
        ]
        : [
            { label: "Customer Receipts", value: formatCurrency(summary.income), color: "green", icon: <TrendingUpIcon /> },
            { label: "Refunds", value: formatCurrency(summary.refunds), color: "red", icon: <TrendingDownIcon /> },
            { label: "Net Collected", value: formatCurrency(summary.income - summary.refunds), color: "purple", icon: <AccountBalanceWalletIcon /> },
            { label: "Payment Entries", value: rows.length, color: "blue", icon: <ReceiptLongIcon /> }
        ];

    const columns = [
        { field: "payment_code", headerName: "Payment ID", minWidth: 150, flex: 0.75 },
        {
            field: "payment_date",
            headerName: "Date",
            width: 125,
            renderCell: ({ value }) => formatDate(value)
        },
        {
            field: "event",
            headerName: "Event",
            minWidth: 180,
            flex: 1,
            renderCell: ({ row }) => row.event?.event_name || row.event?.event_code || "-"
        },
        {
            field: "customer",
            headerName: "Customer",
            minWidth: 160,
            flex: 0.9,
            renderCell: ({ row }) => row.event?.customer?.display_name || "-"
        },
        {
            field: "payment_category",
            headerName: "Category",
            width: 130,
            renderCell: ({ value }) => <Chip size="small" variant="outlined" label={value || "Other"} />
        },
        {
            field: "vendor",
            headerName: "Vendor",
            minWidth: 150,
            flex: 0.8,
            renderCell: ({ row }) => row.vendor?.vendor_name || "-"
        },
        { field: "payment_mode", headerName: "Method", width: 130 },
        {
            field: "payment_type",
            headerName: "Type",
            width: 110,
            renderCell: ({ value }) => <Chip size="small" label={value} color={value === "Income" ? "success" : "warning"} />
        },
        {
            field: "amount",
            headerName: "Amount",
            width: 145,
            align: "right",
            headerAlign: "right",
            renderCell: ({ value }) => <Typography fontWeight={700}>{formatCurrency(value)}</Typography>
        }
    ];

    if (loading) return <Loader />;

    const title = isExpenses ? "Expenses" : "Payments";
    const subtitle = isExpenses
        ? "Read-only expense ledger across every event."
        : "Read-only income, refund, and payment activity across every event.";

    return (
        <Box>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "flex-start" }} gap={2}>
                <Title subtitle={subtitle}>{title}</Title>
                <Button variant="outlined" onClick={loadPayments}>Refresh</Button>
            </Stack>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={loadPayments}>Retry</Button>}>
                    {error}
                </Alert>
            )}

            <SummaryCard metrics={metrics} />

            <Paper variant="outlined" sx={{ mt: 2, p: { xs: 1.25, sm: 2 } }}>
                <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={1.5} sx={{ mb: 1.5 }}>
                    <Box>
                        <Typography variant="h6">{isExpenses ? "Expense ledger" : "Payment ledger"}</Typography>
                        <Typography variant="body2" color="text.secondary">Use search to locate a record by event, customer, vendor, category, or reference.</Typography>
                    </Box>
                    <TextField
                        size="small"
                        label="Search records"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        sx={{ minWidth: { sm: 260 } }}
                    />
                </Stack>
                <DataGrid
                    rows={rows}
                    columns={columns}
                    autoHeight
                    disableRowSelectionOnClick
                    slots={{ toolbar: GridToolbar }}
                    slotProps={{ toolbar: { showQuickFilter: false } }}
                    initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
                    pageSizeOptions={[10, 25, 50]}
                    sx={{ border: 0, minHeight: 260 }}
                />
            </Paper>
        </Box>
    );
};

export const PaymentsOverview = () => <FinancialOverview mode="payments" />;
export const ExpensesOverview = () => <FinancialOverview mode="expenses" />;

export default FinancialOverview;
