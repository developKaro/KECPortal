import { useDeferredValue, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useNavigate } from "react-router-dom";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ListAltIcon from "@mui/icons-material/ListAlt";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

import SummaryCard from "../SummaryCard/SummaryCard";
import { exportFinanceRows } from "../../utils/financeExports";
import { formatCurrency, formatDate } from "../../utils/format";
import FinanceExportMenu from "./FinanceExportMenu";

const REPORT_TYPES = [
    { value: "revenue", label: "Revenue" },
    { value: "expenses", label: "Expenses" },
    { value: "profit", label: "Profit / Loss" },
    { value: "outstanding", label: "Outstanding Receivables" },
    { value: "salaries", label: "Employee Salaries" },
    { value: "incentives", label: "Employee Incentives" },
    { value: "cashflow", label: "Cash Flow" }
];

const statusColor = (status) => {
    if (["Paid", "Completed", "Received", "Settled", "Approved"].includes(status)) return "success";
    if (["Rejected", "Failed", "Cancelled"].includes(status)) return "error";
    if (["Pending", "Submitted", "Partially Paid"].includes(status)) return "warning";
    return "default";
};

const FinanceReports = ({ data, loading = false, error = "", onRetry }) => {
    const navigate = useNavigate();
    const [reportType, setReportType] = useState("revenue");
    const [search, setSearch] = useState("");
    const deferredSearch = useDeferredValue(search);
    const [eventId, setEventId] = useState("");
    const [employeeId, setEmployeeId] = useState("");
    const [status, setStatus] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");

    const sourceRows = data?.collections?.[reportType] || [];
    const currentType = REPORT_TYPES.find((item) => item.value === reportType);
    const statuses = useMemo(() => [...new Set(sourceRows.map((row) => row.status).filter(Boolean))].sort(), [sourceRows]);

    const rows = useMemo(() => {
        const query = deferredSearch.trim().toLowerCase();
        return sourceRows.filter((row) => {
            if (eventId && row.event_id !== eventId) return false;
            if (employeeId && row.employee_id !== employeeId) return false;
            if (status && row.status !== status) return false;
            if (dateFrom && row.date && row.date < dateFrom) return false;
            if (dateTo && row.date && row.date > dateTo) return false;
            if (!query) return true;
            return [row.event_name, row.party, row.category, row.status, row.description, row.source]
                .some((value) => String(value || "").toLowerCase().includes(query));
        });
    }, [dateFrom, dateTo, deferredSearch, employeeId, eventId, sourceRows, status]);

    const totals = useMemo(() => rows.reduce((summary, row) => ({
        amount: summary.amount + Number(row.amount || 0),
        inflow: summary.inflow + Number(row.inflow || 0),
        outflow: summary.outflow + Number(row.outflow || 0)
    }), { amount: 0, inflow: 0, outflow: 0 }), [rows]);

    const metrics = [
        { label: currentType?.label || "Report Total", value: formatCurrency(totals.amount), color: reportType === "expenses" ? "red" : "purple", icon: <AccountBalanceWalletIcon /> },
        { label: "Filtered Inflow", value: formatCurrency(totals.inflow), color: "green", icon: <TrendingUpIcon /> },
        { label: "Filtered Outflow", value: formatCurrency(totals.outflow), color: "orange", icon: <TrendingDownIcon /> },
        { label: "Records", value: rows.length, color: "blue", icon: <ListAltIcon /> }
    ];

    const columns = [
        { field: "date", headerName: "Date", width: 125, renderCell: ({ value }) => formatDate(value) },
        { field: "event_name", headerName: "Event", minWidth: 180, flex: 0.9 },
        { field: "party", headerName: "Customer / Payee", minWidth: 170, flex: 0.8 },
        { field: "category", headerName: "Category", minWidth: 145, flex: 0.65 },
        {
            field: "status",
            headerName: "Status",
            width: 130,
            renderCell: ({ value }) => <Chip size="small" variant="outlined" color={statusColor(value)} label={value || "-"} />
        },
        {
            field: "inflow",
            headerName: "Inflow",
            width: 135,
            align: "right",
            headerAlign: "right",
            renderCell: ({ value }) => value ? <Typography color="success.main" fontWeight={700}>{formatCurrency(value)}</Typography> : "-"
        },
        {
            field: "outflow",
            headerName: "Outflow",
            width: 135,
            align: "right",
            headerAlign: "right",
            renderCell: ({ value }) => value ? <Typography color="warning.dark" fontWeight={700}>{formatCurrency(value)}</Typography> : "-"
        },
        {
            field: "amount",
            headerName: reportType === "profit" ? "Net" : "Amount",
            width: 140,
            align: "right",
            headerAlign: "right",
            renderCell: ({ value }) => <Typography fontWeight={700} color={reportType === "profit" && value < 0 ? "error.main" : "text.primary"}>{formatCurrency(value)}</Typography>
        },
        ...(reportType === "cashflow" ? [{
            field: "balance",
            headerName: "Running Balance",
            width: 165,
            align: "right",
            headerAlign: "right",
            renderCell: ({ value }) => <Typography fontWeight={700}>{formatCurrency(value)}</Typography>
        }] : []),
        {
            field: "actions",
            headerName: "Drilldown",
            width: 115,
            sortable: false,
            filterable: false,
            renderCell: ({ row }) => row.event_id
                ? <Button size="small" variant="text" onClick={() => navigate(`/EventDetails/${row.event_id}`)}>View event</Button>
                : "-"
        }
    ];

    const exportColumns = [
        { field: "date", label: "Date" },
        { field: "event_name", label: "Event" },
        { field: "party", label: "Customer / Payee" },
        { field: "category", label: "Category" },
        { field: "status", label: "Status" },
        { field: "inflow", label: "Inflow" },
        { field: "outflow", label: "Outflow" },
        { field: "amount", label: "Amount" },
        ...(reportType === "cashflow" ? [{ field: "balance", label: "Running Balance" }] : []),
        { field: "description", label: "Description" },
        { field: "source", label: "Source" }
    ];

    const resetFilters = () => {
        setSearch("");
        setEventId("");
        setEmployeeId("");
        setStatus("");
        setDateFrom("");
        setDateTo("");
    };

    return (
        <Stack spacing={2}>
            {error && <Alert severity="error" action={onRetry ? <Button color="inherit" size="small" onClick={onRetry}>Retry</Button> : null}>{error}</Alert>}
            {(data?.warnings || []).length > 0 && (
                <Alert severity="warning">Some supporting finance sources could not be loaded: {data.warnings.join(" · ")}</Alert>
            )}

            <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
                <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} gap={1.5}>
                    <Box>
                        <Typography variant="h6">Financial reports</Typography>
                        <Typography variant="body2" color="text.secondary">Filter operational finance records, inspect their source, open an event, or export the current result.</Typography>
                    </Box>
                    <Stack direction="row" gap={1}>
                        <Button variant="text" onClick={resetFilters}>Clear filters</Button>
                        <FinanceExportMenu
                            disabled={!rows.length}
                            onExport={(format) => exportFinanceRows({ format, title: currentType?.label || "Finance Report", columns: exportColumns, rows })}
                        />
                    </Stack>
                </Stack>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" }, gap: 1.5, mt: 2 }}>
                    <TextField select size="small" label="Report" value={reportType} onChange={(event) => { setReportType(event.target.value); setStatus(""); }}>
                        {REPORT_TYPES.map((item) => <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>)}
                    </TextField>
                    <TextField size="small" label="Search report" value={search} onChange={(event) => setSearch(event.target.value)} />
                    <TextField select size="small" label="Event" value={eventId} onChange={(event) => setEventId(event.target.value)}>
                        <MenuItem value="">All events</MenuItem>
                        {(data?.events || []).map((item) => <MenuItem key={item.id} value={item.id}>{item.event_name}</MenuItem>)}
                    </TextField>
                    <TextField select size="small" label="Employee" value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} disabled={!data?.employees?.length}>
                        <MenuItem value="">All employees</MenuItem>
                        {(data?.employees || []).map((item) => <MenuItem key={item.id} value={item.id}>{item.full_name}</MenuItem>)}
                    </TextField>
                    <TextField select size="small" label="Status" value={status} onChange={(event) => setStatus(event.target.value)}>
                        <MenuItem value="">All statuses</MenuItem>
                        {statuses.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                    </TextField>
                    <TextField size="small" type="date" label="From" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} InputLabelProps={{ shrink: true }} />
                    <TextField size="small" type="date" label="To" value={dateTo} onChange={(event) => setDateTo(event.target.value)} InputLabelProps={{ shrink: true }} />
                </Box>
            </Paper>

            <SummaryCard metrics={metrics} />

            <Paper variant="outlined" sx={{ p: { xs: 1, sm: 1.5 } }}>
                <DataGrid
                    rows={rows}
                    columns={columns}
                    loading={loading}
                    autoHeight
                    disableRowSelectionOnClick
                    pageSizeOptions={[10, 25, 50, 100]}
                    initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
                    localeText={{ noRowsLabel: "No records match the selected report filters." }}
                    sx={{ border: 0, minHeight: 260, "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" } }}
                />
            </Paper>
        </Stack>
    );
};

export default FinanceReports;
