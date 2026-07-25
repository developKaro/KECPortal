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
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import BadgeIcon from "@mui/icons-material/Badge";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import PaymentsIcon from "@mui/icons-material/Payments";
import PendingActionsIcon from "@mui/icons-material/PendingActions";

import Loader from "../../components/Loader/Loader";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import Title from "../../components/Title/Title";
import { getEmployeeOperationsOverview } from "../../services/operationsOverviewService";
import { formatCurrency, formatDate } from "../../utils/format";

const number = (value) => Number(value || 0);

const statusColor = (status) => {
    if (["Paid", "Completed", "Present", "Confirmed"].includes(status)) return "success";
    if (["Pending", "Assigned", "Partial", "Partially Paid"].includes(status)) return "warning";
    if (["Cancelled", "Absent", "Rejected"].includes(status)) return "error";
    return "default";
};

const EmployeeOverview = () => {
    const [data, setData] = useState({ assignments: [], payments: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [tab, setTab] = useState(0);

    const loadOverview = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            setData(await getEmployeeOperationsOverview());
        } catch (loadError) {
            console.error(loadError);
            setError(loadError.message || "Unable to load employee operations.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadOverview();
    }, [loadOverview]);

    const query = search.trim().toLowerCase();
    const assignments = useMemo(() => data.assignments.filter((assignment) => {
        if (!query) return true;
        return [
            assignment.staff_name,
            assignment.role,
            assignment.attendance_status,
            assignment.payment_status,
            assignment.event?.event_code,
            assignment.event?.event_name,
            assignment.staff?.full_name,
            assignment.staff?.employee_code
        ].some((value) => String(value || "").toLowerCase().includes(query));
    }), [data.assignments, query]);
    const payments = useMemo(() => data.payments.filter((payment) => {
        if (!query) return true;
        return [
            payment.payment_type,
            payment.payment_method,
            payment.payment_status,
            payment.reference_number,
            payment.assignment?.staff_name,
            payment.assignment?.role,
            payment.assignment?.event?.event_code,
            payment.assignment?.event?.event_name,
            payment.staff?.full_name,
            payment.staff?.employee_code
        ].some((value) => String(value || "").toLowerCase().includes(query));
    }), [data.payments, query]);

    const summary = useMemo(() => {
        const assignedValue = data.assignments.reduce((sum, item) => sum + number(item.payment_amount), 0);
        const paidValue = data.payments
            .filter((item) => item.payment_status === "Paid")
            .reduce((sum, item) => sum + number(item.amount), 0);
        const pendingAssignments = data.assignments.filter((item) => item.payment_status !== "Paid");

        return {
            assignedValue,
            paidValue,
            pendingValue: Math.max(assignedValue - paidValue, 0),
            activeAssignments: data.assignments.filter((item) => !["Cancelled", "Completed"].includes(item.attendance_status)).length,
            pendingCount: pendingAssignments.length
        };
    }, [data]);

    const metrics = [
        { label: "Active assignments", value: summary.activeAssignments, color: "blue", icon: <EventAvailableIcon /> },
        { label: "Assigned staff cost", value: formatCurrency(summary.assignedValue), color: "purple", icon: <BadgeIcon /> },
        { label: "Recorded payouts", value: formatCurrency(summary.paidValue), color: "green", icon: <PaymentsIcon /> },
        { label: "Pending staff cost", value: formatCurrency(summary.pendingValue), color: summary.pendingValue > 0 ? "orange" : "green", icon: <PendingActionsIcon /> }
    ];

    const assignmentColumns = [
        {
            field: "staff",
            headerName: "Staff member",
            minWidth: 190,
            flex: 1,
            valueGetter: (_, row) => row.staff?.full_name || row.staff_name || "Unassigned"
        },
        {
            field: "employee_code",
            headerName: "Employee ID",
            minWidth: 130,
            valueGetter: (_, row) => row.staff?.employee_code || "-"
        },
        { field: "role", headerName: "Event role", minWidth: 140, flex: 0.75 },
        {
            field: "event",
            headerName: "Event",
            minWidth: 190,
            flex: 1,
            valueGetter: (_, row) => row.event?.event_name || row.event?.event_code || "-"
        },
        {
            field: "event_date",
            headerName: "Event date",
            width: 130,
            valueGetter: (_, row) => row.event?.event_date,
            valueFormatter: (value) => formatDate(value)
        },
        {
            field: "assigned_date",
            headerName: "Assigned",
            width: 130,
            valueFormatter: (value) => formatDate(value)
        },
        {
            field: "attendance_status",
            headerName: "Attendance",
            width: 130,
            renderCell: ({ value }) => <Chip size="small" label={value || "Assigned"} color={statusColor(value || "Assigned")} />
        },
        {
            field: "payment_amount",
            headerName: "Agreed amount",
            width: 145,
            align: "right",
            headerAlign: "right",
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "payment_status",
            headerName: "Payment",
            width: 125,
            renderCell: ({ value }) => <Chip size="small" label={value || "Pending"} color={statusColor(value || "Pending")} />
        }
    ];

    const paymentColumns = [
        {
            field: "staff",
            headerName: "Staff member",
            minWidth: 190,
            flex: 1,
            valueGetter: (_, row) => row.staff?.full_name || row.assignment?.staff_name || "-"
        },
        {
            field: "event",
            headerName: "Event",
            minWidth: 190,
            flex: 1,
            valueGetter: (_, row) => row.assignment?.event?.event_name || row.assignment?.event?.event_code || "-"
        },
        { field: "payment_type", headerName: "Type", width: 125 },
        {
            field: "payment_date",
            headerName: "Payment date",
            width: 130,
            valueFormatter: (value) => formatDate(value)
        },
        { field: "payment_method", headerName: "Method", width: 130 },
        { field: "reference_number", headerName: "Reference", minWidth: 150, flex: 0.75 },
        {
            field: "amount",
            headerName: "Amount",
            width: 145,
            align: "right",
            headerAlign: "right",
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "payment_status",
            headerName: "Status",
            width: 125,
            renderCell: ({ value }) => <Chip size="small" label={value || "Pending"} color={statusColor(value || "Pending")} />
        }
    ];

    if (loading) return <Loader />;

    return (
        <Box>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "flex-start" }} gap={2}>
                <Title subtitle="Read-only event staffing and payment visibility across the business.">Employees</Title>
                <Button variant="outlined" onClick={loadOverview}>Refresh</Button>
            </Stack>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={loadOverview}>Retry</Button>}>
                    {error}
                </Alert>
            )}

            <SummaryCard metrics={metrics} />

            <Paper variant="outlined" sx={{ mt: 2, p: { xs: 1.25, sm: 2 } }}>
                <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={1.5} sx={{ mb: 1.25 }}>
                    <Box>
                        <Typography variant="h6">Staff operations</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {summary.pendingCount} assignment{summary.pendingCount === 1 ? "" : "s"} still carry a payment status other than paid.
                        </Typography>
                    </Box>
                    <TextField
                        label="Search staff or event"
                        size="small"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        sx={{ minWidth: { sm: 260 } }}
                    />
                </Stack>

                <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 1.25 }}>
                    <Tab label={`Assignments (${assignments.length})`} />
                    <Tab label={`Payouts (${payments.length})`} />
                </Tabs>

                <DataGrid
                    autoHeight
                    rows={tab === 0 ? assignments : payments}
                    columns={tab === 0 ? assignmentColumns : paymentColumns}
                    getRowId={(row) => row.id}
                    disableRowSelectionOnClick
                    slots={{ toolbar: GridToolbar }}
                    slotProps={{ toolbar: { showQuickFilter: false } }}
                    initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
                    pageSizeOptions={[10, 25, 50]}
                    sx={{ border: 0, minHeight: 280 }}
                />
            </Paper>
        </Box>
    );
};

export default EmployeeOverview;
