import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    IconButton,
    Paper,
    Stack,
    Tab,
    Tabs,
    Tooltip,
    Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import ArchiveIcon from "@mui/icons-material/Archive";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import BadgeIcon from "@mui/icons-material/Badge";
import DescriptionIcon from "@mui/icons-material/Description";
import EditIcon from "@mui/icons-material/Edit";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import LogoutIcon from "@mui/icons-material/Logout";
import PaymentsIcon from "@mui/icons-material/Payments";
import VerifiedIcon from "@mui/icons-material/Verified";
import VisibilityIcon from "@mui/icons-material/Visibility";

import CommonAlert from "../CommonAlert/CommonAlert";
import Loader from "../Loader/Loader";
import SummaryCard from "../SummaryCard/SummaryCard";
import Title from "../Title/Title";
import {
    archiveEmployee,
    createEmployeeAssignment,
    createEmployeeIncentive,
    createEmployeePayment,
    exitEmployee,
    getEmployeeDashboard,
    getEmployeeDocumentUrl,
    getEmployeeEventOptions,
    markEmployeeDocumentVerified,
    reviseEmployeeSalary,
    uploadEmployeeDocument
} from "../../services/employeeService";
import { formatCurrency, formatDate } from "../../utils/format";
import EmployeeRecordDialog from "./EmployeeRecordDialog";

const statusColor = (status) => {
    if (["Active", "Paid", "Completed", "Present", "Approved", "Verified"].includes(status)) {
        return "success";
    }
    if (["Pending", "Assigned", "On Leave", "Processing", "Partially Paid"].includes(status)) {
        return "warning";
    }
    if (["Inactive", "Cancelled", "Rejected", "Absent", "Failed"].includes(status)) {
        return "error";
    }
    return "default";
};

const InfoItem = ({ label, value, sensitive = false }) => {
    let displayValue = value;
    if (sensitive && value) {
        const text = String(value);
        displayValue = `${"•".repeat(Math.max(text.length - 4, 4))}${text.slice(-4)}`;
    }

    return (
        <Box>
            <Typography variant="caption" color="text.secondary">{label}</Typography>
            <Typography variant="body1" fontWeight={600} sx={{ overflowWrap: "anywhere" }}>
                {displayValue === null || displayValue === undefined || displayValue === ""
                    ? "-"
                    : displayValue}
            </Typography>
        </Box>
    );
};

const InfoGrid = ({ children }) => (
    <Box
        sx={{
            display: "grid",
            gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(3, minmax(0, 1fr))"
            },
            gap: 2.5
        }}
    >
        {children}
    </Box>
);

const TablePanel = ({ title, description, action, rows, columns }) => (
    <Paper variant="outlined" sx={{ p: { xs: 1.25, sm: 2 }, borderRadius: 2 }}>
        <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ sm: "center" }}
            gap={1.5}
            sx={{ mb: 2 }}
        >
            <Box>
                <Typography variant="h6">{title}</Typography>
                {description ? (
                    <Typography variant="body2" color="text.secondary">{description}</Typography>
                ) : null}
            </Box>
            {action}
        </Stack>
        <DataGrid
            autoHeight
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            disableRowSelectionOnClick
            initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
            pageSizeOptions={[10, 25, 50]}
            sx={{ border: 0, minHeight: 220 }}
        />
    </Paper>
);

const EmployeeDetailsView = ({
    employeeId,
    onBack,
    onEdit,
    onDataChanged
}) => {
    const [dashboard, setDashboard] = useState(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [tab, setTab] = useState(0);
    const [dialogType, setDialogType] = useState(null);
    const [saving, setSaving] = useState(false);
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });

    const loadDashboard = useCallback(async () => {
        try {
            setLoading(true);
            setLoadError("");
            const [dashboardData, eventData] = await Promise.all([
                getEmployeeDashboard(employeeId),
                getEmployeeEventOptions()
            ]);
            setDashboard(dashboardData);
            setEvents(eventData);
        } catch (error) {
            setLoadError(error.message || "Unable to load employee details.");
        } finally {
            setLoading(false);
        }
    }, [employeeId]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const employee = dashboard?.employee;

    const saveRecord = async (form) => {
        try {
            setSaving(true);

            if (dialogType === "salary") await reviseEmployeeSalary(employeeId, form);
            if (dialogType === "assignment") await createEmployeeAssignment(employeeId, form);
            if (dialogType === "payment") await createEmployeePayment(employeeId, form);
            if (dialogType === "incentive") await createEmployeeIncentive(employeeId, form);
            if (dialogType === "document") {
                await uploadEmployeeDocument(employeeId, form.document_type, form.file);
            }
            if (dialogType === "exit") await exitEmployee(employeeId, form);

            const savedType = dialogType;
            setDialogType(null);
            await loadDashboard();
            onDataChanged?.();
            setAlert({
                open: true,
                title: "Success",
                message: savedType === "salary"
                    ? "Salary revision recorded without overwriting prior history."
                    : savedType === "exit"
                        ? "Employee exit and settlement details recorded."
                        : "Employee record saved successfully."
            });
        } catch (error) {
            setAlert({
                open: true,
                title: "Unable to Save",
                message: error.message || "The employee record could not be saved."
            });
        } finally {
            setSaving(false);
        }
    };

    const handleArchive = async () => {
        const confirmed = window.confirm(
            "Archive this employee? Their salary, event, payment, incentive, document, and activity history will be preserved."
        );
        if (!confirmed) return;

        try {
            await archiveEmployee(employeeId);
            await onDataChanged?.();
            onBack();
        } catch (error) {
            setAlert({
                open: true,
                title: "Unable to Archive",
                message: error.message || "The employee could not be archived."
            });
        }
    };

    const openDocument = async (row) => {
        try {
            const signedUrl = await getEmployeeDocumentUrl(row);
            if (!signedUrl) throw new Error("A secure document URL was not returned.");
            window.open(signedUrl, "_blank", "noopener,noreferrer");
        } catch (error) {
            setAlert({
                open: true,
                title: "Unable to Open Document",
                message: error.message || "The document could not be opened."
            });
        }
    };

    const toggleDocumentVerification = async (row) => {
        try {
            await markEmployeeDocumentVerified(row.id, !row.is_verified);
            await loadDashboard();
            setAlert({
                open: true,
                title: "Success",
                message: row.is_verified
                    ? "Document marked as unverified."
                    : "Document verified successfully."
            });
        } catch (error) {
            setAlert({
                open: true,
                title: "Unable to Update",
                message: error.message || "Document verification could not be updated."
            });
        }
    };

    const salaryColumns = [
        {
            field: "previous_salary",
            headerName: "Previous Salary",
            width: 150,
            valueFormatter: formatCurrency
        },
        {
            field: "new_salary",
            headerName: "New Salary",
            width: 150,
            valueFormatter: formatCurrency
        },
        {
            field: "effective_date",
            headerName: "Effective Date",
            width: 145,
            valueFormatter: formatDate
        },
        { field: "reason", headerName: "Reason", minWidth: 220, flex: 1 },
        {
            field: "created_at",
            headerName: "Recorded",
            width: 140,
            valueFormatter: formatDate
        }
    ];

    const assignmentColumns = [
        {
            field: "event_name",
            headerName: "Event",
            minWidth: 190,
            flex: 1,
            valueGetter: (_, row) => row.event?.event_name || row.event?.event_code || "-"
        },
        {
            field: "assignment_type",
            headerName: "Type",
            width: 120,
            renderCell: ({ value }) => (
                <Chip size="small" label={value || "Staff"} color={value === "Manager" ? "primary" : "default"} />
            )
        },
        { field: "role", headerName: "Role", minWidth: 150, flex: 0.75 },
        { field: "assigned_date", headerName: "Assigned", width: 130, valueFormatter: formatDate },
        { field: "hours_worked", headerName: "Hours", width: 90, type: "number" },
        {
            field: "attendance_status",
            headerName: "Attendance",
            width: 125,
            renderCell: ({ value }) => (
                <Chip size="small" label={value || "Pending"} color={statusColor(value || "Pending")} />
            )
        },
        {
            field: "performance_rating",
            headerName: "Rating",
            width: 90,
            valueFormatter: (value) => value ? `${Number(value).toFixed(1)} / 5` : "-"
        },
        {
            field: "incentive_eligible",
            headerName: "Incentive",
            width: 120,
            valueFormatter: (value) => value ? "Eligible" : "Not eligible"
        },
        {
            field: "payment_amount",
            headerName: "Payment",
            width: 135,
            valueFormatter: formatCurrency
        },
        {
            field: "status",
            headerName: "Status",
            width: 120,
            renderCell: ({ value }) => (
                <Chip size="small" label={value || "Assigned"} color={statusColor(value || "Assigned")} />
            )
        }
    ];

    const incentiveColumns = [
        {
            field: "event_name",
            headerName: "Event",
            minWidth: 180,
            flex: 1,
            valueGetter: (_, row) => row.event?.event_name || "-"
        },
        { field: "incentive_type", headerName: "Type", width: 120 },
        {
            field: "period",
            headerName: "Period",
            width: 115,
            valueGetter: (_, row) => (
                row.period_month && row.period_year
                    ? `${String(row.period_month).padStart(2, "0")}/${row.period_year}`
                    : "-"
            )
        },
        { field: "base_amount", headerName: "Base", width: 125, valueFormatter: formatCurrency },
        {
            field: "rate",
            headerName: "Rate",
            width: 90,
            valueFormatter: (value) => value ? `${Number(value).toFixed(2)}%` : "-"
        },
        { field: "amount", headerName: "Amount", width: 135, valueFormatter: formatCurrency },
        { field: "eligible_at", headerName: "Eligible", width: 130, valueFormatter: formatDate },
        {
            field: "status",
            headerName: "Status",
            width: 120,
            renderCell: ({ value }) => (
                <Chip size="small" label={value || "Pending"} color={statusColor(value || "Pending")} />
            )
        }
    ];

    const paymentColumns = [
        { field: "payment_date", headerName: "Date", width: 125, valueFormatter: formatDate },
        { field: "payment_type", headerName: "Type", width: 140 },
        {
            field: "event_name",
            headerName: "Event",
            minWidth: 180,
            flex: 1,
            valueGetter: (_, row) => row.event?.event_name || "-"
        },
        { field: "amount", headerName: "Amount", width: 135, valueFormatter: formatCurrency },
        { field: "payment_method", headerName: "Method", width: 140 },
        { field: "reference_number", headerName: "Reference", width: 160 },
        {
            field: "payment_status",
            headerName: "Status",
            width: 120,
            renderCell: ({ value }) => (
                <Chip size="small" label={value || "Pending"} color={statusColor(value || "Pending")} />
            )
        }
    ];

    const documentColumns = [
        {
            field: "document_type",
            headerName: "Type",
            width: 150,
            renderCell: ({ value }) => (
                <Stack direction="row" alignItems="center" spacing={1}>
                    <DescriptionIcon fontSize="small" color="action" />
                    <span>{value}</span>
                </Stack>
            )
        },
        { field: "document_name", headerName: "Document", minWidth: 220, flex: 1 },
        {
            field: "file_size",
            headerName: "Size",
            width: 100,
            valueFormatter: (value) => value ? `${(Number(value) / 1024).toFixed(1)} KB` : "-"
        },
        {
            field: "is_verified",
            headerName: "Verification",
            width: 125,
            renderCell: ({ value }) => (
                <Chip
                    size="small"
                    label={value ? "Verified" : "Unverified"}
                    color={value ? "success" : "default"}
                />
            )
        },
        { field: "created_at", headerName: "Uploaded", width: 125, valueFormatter: formatDate },
        {
            field: "actions",
            headerName: "Actions",
            sortable: false,
            filterable: false,
            width: 110,
            renderCell: ({ row }) => (
                <Stack direction="row">
                    <Tooltip title="Open secure document">
                        <IconButton size="small" color="primary" onClick={() => openDocument(row)}>
                            <VisibilityIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={row.is_verified ? "Mark unverified" : "Verify document"}>
                        <IconButton
                            size="small"
                            color={row.is_verified ? "success" : "default"}
                            onClick={() => toggleDocumentVerification(row)}
                        >
                            <VerifiedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            )
        }
    ];

    if (loading) return <Loader />;

    if (!dashboard || loadError) {
        return (
            <Box>
                <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ mb: 2 }}>
                    Back to Employees
                </Button>
                <Alert
                    severity="error"
                    action={<Button color="inherit" size="small" onClick={loadDashboard}>Retry</Button>}
                >
                    {loadError || "Employee details are unavailable."}
                </Alert>
            </Box>
        );
    }

    const summaryMetrics = [
        {
            label: "Current Salary",
            value: formatCurrency(employee.current_salary),
            color: "purple",
            icon: <BadgeIcon />
        },
        {
            label: "Events Assigned",
            value: dashboard.metrics.total_events,
            color: "blue",
            icon: <EventAvailableIcon />
        },
        {
            label: "Amount Paid",
            value: formatCurrency(dashboard.metrics.paid_amount),
            color: "green",
            icon: <PaymentsIcon />
        },
        {
            label: "Amount Pending",
            value: formatCurrency(dashboard.metrics.pending_amount),
            color: dashboard.metrics.pending_amount > 0 ? "orange" : "green",
            icon: <PaymentsIcon />
        }
    ];

    const tabAction = (type, label) => (
        <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={() => setDialogType(type)}>
            {label}
        </Button>
    );

    return (
        <Box>
            <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ mb: 1 }}>
                Back to Employees
            </Button>
            <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                alignItems={{ md: "flex-start" }}
                gap={2}
            >
                <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ width: 56, height: 56, bgcolor: "primary.main" }}>
                        {employee.full_name?.slice(0, 1)?.toUpperCase() || "E"}
                    </Avatar>
                    <Title subtitle={`${employee.employee_code || "Employee"} · ${employee.department || "No department"}`}>
                        {employee.full_name}
                    </Title>
                </Stack>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Chip label={employee.status} color={statusColor(employee.status)} />
                    <Button variant="outlined" startIcon={<EditIcon />} onClick={() => onEdit(employee)}>
                        Edit
                    </Button>
                    {employee.status !== "Inactive" ? (
                        <Button variant="outlined" color="warning" startIcon={<LogoutIcon />} onClick={() => setDialogType("exit")}>
                            Exit
                        </Button>
                    ) : null}
                    <Button variant="outlined" color="error" startIcon={<ArchiveIcon />} onClick={handleArchive}>
                        Archive
                    </Button>
                </Stack>
            </Stack>

            <SummaryCard metrics={summaryMetrics} />

            <Paper variant="outlined" sx={{ mt: 2, mb: 2, px: 1 }}>
                <Tabs
                    value={tab}
                    onChange={(_, value) => setTab(value)}
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    <Tab label="Overview" />
                    <Tab label={`Salary History (${dashboard.salaryHistory.length})`} />
                    <Tab label={`Event Assignments (${dashboard.assignments.length})`} />
                    <Tab label={`Incentive Summary (${dashboard.incentives.length})`} />
                    <Tab label={`Payment History (${dashboard.payments.length})`} />
                    <Tab label={`Documents (${dashboard.documents.length})`} />
                    <Tab label={`Activity Timeline (${dashboard.activities.length})`} />
                </Tabs>
            </Paper>

            {tab === 0 ? (
                <Stack spacing={2}>
                    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>Personal & Employment</Typography>
                        <InfoGrid>
                            <InfoItem label="Employee ID" value={employee.employee_code} />
                            <InfoItem label="Full Name" value={employee.full_name} />
                            <InfoItem label="Phone" value={employee.phone} />
                            <InfoItem label="Email" value={employee.email} />
                            <InfoItem label="Date of Birth" value={formatDate(employee.date_of_birth)} />
                            <InfoItem label="Gender" value={employee.gender} />
                            <InfoItem label="Department" value={employee.department} />
                            <InfoItem label="Designation" value={employee.designation} />
                            <InfoItem label="Employment Type" value={employee.employment_type} />
                            <InfoItem label="Joining Date" value={formatDate(employee.join_date)} />
                            <InfoItem label="Salary Frequency" value={employee.salary_frequency} />
                            <InfoItem label="Address" value={[employee.address, employee.city, employee.state, employee.pincode].filter(Boolean).join(", ")} />
                        </InfoGrid>
                    </Paper>
                    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>Banking & Identification</Typography>
                        <InfoGrid>
                            <InfoItem label="Account Holder" value={employee.bank_account_name} />
                            <InfoItem label="Bank Name" value={employee.bank_name} />
                            <InfoItem label="Account Number" value={employee.bank_account_number} sensitive />
                            <InfoItem label="IFSC" value={employee.bank_ifsc} />
                            <InfoItem label="UPI ID" value={employee.upi_id} />
                            <InfoItem label="Aadhaar" value={employee.aadhaar_number} sensitive />
                            <InfoItem label="PAN" value={employee.pan_number} sensitive />
                        </InfoGrid>
                        {employee.exit_date ? (
                            <>
                                <Divider sx={{ my: 3 }} />
                                <Typography variant="h6" sx={{ mb: 2 }}>Exit & Settlement</Typography>
                                <InfoGrid>
                                    <InfoItem label="Exit Date" value={formatDate(employee.exit_date)} />
                                    <InfoItem label="Exit Reason" value={employee.exit_reason} />
                                    <InfoItem label="Final Settlement" value={formatCurrency(employee.final_settlement_amount)} />
                                    <InfoItem label="Pending Salary" value={formatCurrency(employee.pending_salary)} />
                                    <InfoItem label="Pending Incentives" value={formatCurrency(employee.pending_incentives)} />
                                </InfoGrid>
                            </>
                        ) : null}
                    </Paper>
                </Stack>
            ) : null}

            {tab === 1 ? (
                <TablePanel
                    title="Salary History"
                    description="Append-only revision history. Previous salaries are retained."
                    action={tabAction("salary", "Revise Salary")}
                    rows={dashboard.salaryHistory}
                    columns={salaryColumns}
                />
            ) : null}

            {tab === 2 ? (
                <TablePanel
                    title="Event Assignments"
                    description="Manager/staff roles, hours, attendance, rating, incentives, and payment state."
                    action={tabAction("assignment", "Assign Event")}
                    rows={dashboard.assignments}
                    columns={assignmentColumns}
                />
            ) : null}

            {tab === 3 ? (
                <Stack spacing={2}>
                    <SummaryCard metrics={[
                        { label: "Manager Incentives", value: formatCurrency(dashboard.incentiveSummary.manager), color: "purple" },
                        { label: "Staff Incentives", value: formatCurrency(dashboard.incentiveSummary.staff), color: "blue" },
                        { label: "Pending Incentives", value: formatCurrency(dashboard.incentiveSummary.pending), color: "orange" },
                        { label: "Lifetime Incentives", value: formatCurrency(dashboard.incentiveSummary.lifetime), color: "green" }
                    ]} />
                    <TablePanel
                        title="Incentive Summary"
                        description={`Monthly ${formatCurrency(dashboard.incentiveSummary.monthly)} · Yearly ${formatCurrency(dashboard.incentiveSummary.yearly)} · Paid ${formatCurrency(dashboard.incentiveSummary.paid)}`}
                        action={tabAction("incentive", "Add Incentive")}
                        rows={dashboard.incentives}
                        columns={incentiveColumns}
                    />
                </Stack>
            ) : null}

            {tab === 4 ? (
                <TablePanel
                    title="Payment History"
                    description="Salary, incentive, event, settlement, and reimbursement transactions."
                    action={tabAction("payment", "Record Payment")}
                    rows={dashboard.payments}
                    columns={paymentColumns}
                />
            ) : null}

            {tab === 5 ? (
                <TablePanel
                    title="Documents"
                    description="Files are stored privately and opened with short-lived signed URLs."
                    action={tabAction("document", "Upload Document")}
                    rows={dashboard.documents}
                    columns={documentColumns}
                />
            ) : null}

            {tab === 6 ? (
                <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
                    <Typography variant="h6">Activity Timeline</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Auditable employee, salary, assignment, payment, incentive, document, exit, and archive changes.
                    </Typography>
                    {dashboard.activities.length === 0 ? (
                        <Alert severity="info">No activity has been recorded yet.</Alert>
                    ) : (
                        <Stack divider={<Divider flexItem />}>
                            {dashboard.activities.map((activity) => (
                                <Stack
                                    key={activity.id}
                                    direction={{ xs: "column", sm: "row" }}
                                    justifyContent="space-between"
                                    gap={1}
                                    sx={{ py: 1.5 }}
                                >
                                    <Box>
                                        <Typography fontWeight={600}>{activity.summary || activity.activity_type}</Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {activity.entity_type || "Employee"} · {activity.activity_type}
                                        </Typography>
                                    </Box>
                                    <Typography variant="caption" color="text.secondary">
                                        {activity.created_at
                                            ? new Date(activity.created_at).toLocaleString("en-IN")
                                            : "-"}
                                    </Typography>
                                </Stack>
                            ))}
                        </Stack>
                    )}
                </Paper>
            ) : null}

            <EmployeeRecordDialog
                open={Boolean(dialogType)}
                type={dialogType}
                employee={employee}
                events={events}
                assignments={dashboard.assignments}
                saving={saving}
                onClose={() => setDialogType(null)}
                onSave={saveRecord}
            />

            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() => setAlert({ open: false, title: "", message: "" })}
            />
        </Box>
    );
};

export default EmployeeDetailsView;
