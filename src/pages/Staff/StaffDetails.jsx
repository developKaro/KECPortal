import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    Avatar, Box, Button, Chip, Divider, Paper, Stack, Tab, Tabs, Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import BadgeIcon from "@mui/icons-material/Badge";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LogoutIcon from "@mui/icons-material/Logout";

import Loader from "../../components/Loader/Loader";
import CommonAlert from "../../components/CommonAlert/CommonAlert";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import CommonButton from "../../components/CommonButton/CommonButton";
import ReviseSalaryDialog from "../../components/ReviseSalaryDialog/ReviseSalaryDialog";
import ExitStaffDialog from "../../components/ExitStaffDialog/ExitStaffDialog";
import {
    getStaffById,
    getSalaryHistory,
    getStaffEventAssignments,
    getStaffPayments,
    getStaffDocuments,
    getStaffActivity,
    reviseSalary,
    exitStaff
} from "../../services/staffService";
import { calculateIncentiveSummary } from "../../utils/staffCalculations";
import { formatCurrency, formatDate } from "../../utils/format";

const getStatusColor = (status) => {
    const colors = {
        Active: "success", Inactive: "default", Completed: "success",
        Pending: "warning", Assigned: "info", Present: "success", Absent: "error"
    };
    return colors[status] || "default";
};

const InfoItem = ({ label, value }) => (
    <Box>
        <Typography variant="caption" color="text.secondary">{label}</Typography>
        <Typography variant="body1" fontWeight={500}>
            {value === null || value === undefined || value === "" ? "-" : value}
        </Typography>
    </Box>
);

const StaffDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [staff, setStaff] = useState(null);
    const [salaryHistory, setSalaryHistory] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [payments, setPayments] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [activity, setActivity] = useState([]);
    const [tabValue, setTabValue] = useState(0);
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });

    const [salaryDialogOpen, setSalaryDialogOpen] = useState(false);
    const [exitDialogOpen, setExitDialogOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const loadStaff = useCallback(async () => {
        try {
            setLoading(true);
            const [staffData, salaryData, assignmentData, paymentData, documentData, activityData] = await Promise.all([
                getStaffById(id),
                getSalaryHistory(id),
                getStaffEventAssignments(id),
                getStaffPayments(id),
                getStaffDocuments(id),
                getStaffActivity(id)
            ]);
            setStaff(staffData);
            setSalaryHistory(salaryData || []);
            setAssignments(assignmentData || []);
            setPayments(paymentData || []);
            setDocuments(documentData || []);
            setActivity(activityData || []);
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message || "Unable to load the employee." });
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadStaff();
    }, [loadStaff]);

    const incentives = useMemo(() => calculateIncentiveSummary(assignments, payments), [assignments, payments]);

    const handleReviseSalary = async (formValues) => {
        if (submitting) return;
        try {
            setSubmitting(true);
            await reviseSalary(id, formValues);
            setAlert({ open: true, title: "Success", message: "Salary revised successfully." });
            setSalaryDialogOpen(false);
            await loadStaff();
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message || "Unable to revise salary." });
        } finally {
            setSubmitting(false);
        }
    };

    const handleExit = async (formValues) => {
        if (submitting) return;
        try {
            setSubmitting(true);
            await exitStaff(id, formValues);
            setAlert({ open: true, title: "Success", message: "Exit processed successfully." });
            setExitDialogOpen(false);
            await loadStaff();
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message || "Unable to process exit." });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <Loader />;

    if (!staff) {
        return (
            <Box sx={{ minHeight: "100vh", p: 3, bgcolor: "#FFF8F6" }}>
                <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
                    <Typography variant="h6" fontWeight={700}>Employee not found</Typography>
                </Paper>
                <CommonAlert {...alert} onClose={() => setAlert({ open: false, title: "", message: "" })} />
            </Box>
        );
    }

    const dashboardMetrics = [
        { label: "Current Salary", value: formatCurrency(staff.current_salary), color: "blue", icon: <BadgeIcon /> },
        { label: "Lifetime Incentives", value: formatCurrency(incentives.lifetimeTotal), color: "green", icon: <TrendingUpIcon /> },
        { label: "Paid Incentives", value: formatCurrency(incentives.paidTotal), color: "purple", icon: <TrendingUpIcon /> },
        { label: "Pending Incentives", value: formatCurrency(incentives.pendingTotal), color: "orange", icon: <TrendingUpIcon /> },
        { label: "Event Assignments", value: assignments.length, color: "blue", icon: <BadgeIcon /> }
    ];

    const salaryColumns = [
        { field: "effective_date", headerName: "Effective Date", width: 150, valueFormatter: (value) => formatDate(value) },
        { field: "previous_salary", headerName: "Previous Salary", width: 150, valueFormatter: (value) => (value ? formatCurrency(value) : "-") },
        { field: "new_salary", headerName: "New Salary", width: 150, valueFormatter: (value) => formatCurrency(value) },
        { field: "reason", headerName: "Reason", flex: 1, minWidth: 200 }
    ];

    const assignmentColumns = [
        { field: "event_name", headerName: "Event", flex: 1, minWidth: 180, valueGetter: (_, row) => row.event?.event_name || "-" },
        { field: "event_date", headerName: "Event Date", width: 130, valueGetter: (_, row) => row.event?.event_date, valueFormatter: (value) => formatDate(value) },
        { field: "role", headerName: "Role", width: 130 },
        { field: "attendance_status", headerName: "Attendance", width: 130, renderCell: (params) => <Chip size="small" label={params.value} color={getStatusColor(params.value)} /> },
        { field: "payment_amount", headerName: "Payment Amount", width: 150, valueFormatter: (value) => formatCurrency(value) },
        { field: "payment_status", headerName: "Payment Status", width: 140, renderCell: (params) => <Chip size="small" label={params.value} color={getStatusColor(params.value)} /> }
    ];

    const paymentColumns = [
        { field: "payment_date", headerName: "Date", width: 130, valueFormatter: (value) => formatDate(value) },
        { field: "payment_type", headerName: "Type", width: 130 },
        { field: "amount", headerName: "Amount", width: 140, valueFormatter: (value) => formatCurrency(value) },
        { field: "payment_method", headerName: "Method", width: 140, valueGetter: (value) => value || "-" },
        { field: "reference_number", headerName: "Reference", width: 150, valueGetter: (value) => value || "-" },
        { field: "payment_status", headerName: "Status", width: 130, renderCell: (params) => <Chip size="small" label={params.value} color={getStatusColor(params.value)} /> }
    ];

    const documentColumns = [
        { field: "document_type", headerName: "Type", width: 150 },
        { field: "document_name", headerName: "Document Name", flex: 1, minWidth: 200 },
        { field: "is_verified", headerName: "Verified", width: 110, valueFormatter: (value) => (value ? "Yes" : "No") },
        { field: "created_at", headerName: "Uploaded", width: 150, valueFormatter: (value) => formatDate(value?.split("T")[0]) }
    ];

    const activityColumns = [
        { field: "created_at", headerName: "Date", width: 170, valueFormatter: (value) => (value ? new Date(value).toLocaleString("en-IN") : "-") },
        { field: "action", headerName: "Action", width: 150 },
        { field: "description", headerName: "Description", flex: 1, minWidth: 240 }
    ];

    return (
        <Box sx={{ minHeight: "100vh", p: { xs: 2, sm: 3 }, bgcolor: "#FFF8F6" }}>
            <Paper elevation={3} sx={{ p: 3, borderRadius: 3, mb: 3 }}>
                <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={2.5}>
                    <Stack direction="row" spacing={2.5} alignItems="center">
                        <Avatar sx={{ width: 80, height: 80, bgcolor: "#FF2F6D" }}>
                            <BadgeIcon sx={{ fontSize: 40 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="h4" fontWeight={700}>{staff.full_name}</Typography>
                            <Typography color="text.secondary">{staff.staff_code} — {staff.staff_role?.role_name || "Unassigned"}</Typography>
                            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                <Chip size="small" label={staff.status} color={getStatusColor(staff.status)} />
                                <Chip size="small" label={staff.employment_type} />
                            </Stack>
                        </Box>
                    </Stack>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} width={{ xs: "100%", md: "auto" }} flexWrap="wrap">
                        <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate("/Employee")} sx={{ minWidth: { xs: "100%", sm: 120 } }}>Back</Button>
                        <Button variant="contained" color="warning" startIcon={<EditIcon />} onClick={() => navigate(`/EditStaff/${staff.id}`)} sx={{ minWidth: { xs: "100%", sm: 140 } }}>Edit</Button>
                        <CommonButton variant="contained" startIcon={<TrendingUpIcon />} onClick={() => setSalaryDialogOpen(true)} sx={{ minWidth: { xs: "100%", sm: 160 } }}>Revise Salary</CommonButton>
                        <CommonButton variant="outlined" color="error" startIcon={<LogoutIcon />} onClick={() => setExitDialogOpen(true)} disabled={staff.status === "Inactive"} sx={{ minWidth: { xs: "100%", sm: 140 } }}>Process Exit</CommonButton>
                    </Stack>
                </Stack>

                <Divider sx={{ my: 3 }} />

                <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} variant="scrollable" scrollButtons="auto" sx={{ "& .MuiTab-root": { textTransform: "none", fontWeight: 700 } }}>
                    <Tab label="Overview" />
                    <Tab label={`Salary History (${salaryHistory.length})`} />
                    <Tab label={`Event Assignments (${assignments.length})`} />
                    <Tab label="Incentive Summary" />
                    <Tab label={`Payment History (${payments.length})`} />
                    <Tab label={`Documents (${documents.length})`} />
                    <Tab label="Activity Timeline" />
                </Tabs>
            </Paper>

            <Stack spacing={3}>
                <SummaryCard metrics={dashboardMetrics} />

                {tabValue === 0 && (
                    <Paper sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700}>Employee Information</Typography>
                        <Divider sx={{ my: 2.5 }} />
                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))" }, gap: 3 }}>
                            <InfoItem label="Mobile" value={staff.mobile} />
                            <InfoItem label="Alternate Mobile" value={staff.alternate_mobile} />
                            <InfoItem label="Email" value={staff.email} />
                            <InfoItem label="Role" value={staff.staff_role?.role_name} />
                            <InfoItem label="Employment Type" value={staff.employment_type} />
                            <InfoItem label="Date of Joining" value={formatDate(staff.date_of_joining)} />
                            <InfoItem label="Bank Name / Account Holder" value={staff.bank_account_name} />
                            <InfoItem label="Account Number" value={staff.bank_account_number} />
                            <InfoItem label="IFSC" value={staff.bank_ifsc} />
                            <Box sx={{ gridColumn: { xs: "auto", md: "1 / -1" } }}>
                                <InfoItem label="Address" value={[staff.address_line1, staff.city, staff.state].filter(Boolean).join(", ")} />
                            </Box>
                            {staff.status === "Inactive" && (
                                <>
                                    <InfoItem label="Exit Date" value={formatDate(staff.exit_date)} />
                                    <InfoItem label="Exit Reason" value={staff.exit_reason} />
                                    <InfoItem label="Final Settlement" value={staff.final_settlement_amount ? formatCurrency(staff.final_settlement_amount) : "-"} />
                                </>
                            )}
                            <Box sx={{ gridColumn: { xs: "auto", md: "1 / -1" } }}>
                                <InfoItem label="Notes" value={staff.notes} />
                            </Box>
                        </Box>
                    </Paper>
                )}

                {tabValue === 1 && (
                    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>Salary History</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Every revision, never overwritten.</Typography>
                        <DataGrid autoHeight rows={salaryHistory} columns={salaryColumns} getRowId={(row) => row.id} disableRowSelectionOnClick pageSizeOptions={[10, 25, 50]} initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} sx={{ borderRadius: 2, "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" } }} />
                    </Paper>
                )}

                {tabValue === 2 && (
                    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>Event Assignments</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Every event this employee has worked.</Typography>
                        <DataGrid autoHeight rows={assignments} columns={assignmentColumns} getRowId={(row) => row.id} disableRowSelectionOnClick pageSizeOptions={[10, 25, 50]} initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} sx={{ borderRadius: 2, "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" } }} />
                    </Paper>
                )}

                {tabValue === 3 && (
                    <Paper sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 2.5 }}>Incentive Summary</Typography>
                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))" }, gap: 3 }}>
                            <InfoItem label="Manager Incentives" value={formatCurrency(incentives.managerTotal)} />
                            <InfoItem label="Staff Incentives" value={formatCurrency(incentives.staffTotal)} />
                            <InfoItem label="This Month" value={formatCurrency(incentives.monthlyTotal)} />
                            <InfoItem label="This Year" value={formatCurrency(incentives.yearlyTotal)} />
                            <InfoItem label="Paid" value={formatCurrency(incentives.paidTotal)} />
                            <InfoItem label="Pending" value={formatCurrency(incentives.pendingTotal)} />
                            <InfoItem label="Lifetime Total" value={formatCurrency(incentives.lifetimeTotal)} />
                        </Box>
                    </Paper>
                )}

                {tabValue === 4 && (
                    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>Payment History</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Actual payouts recorded for this employee.</Typography>
                        <DataGrid autoHeight rows={payments} columns={paymentColumns} getRowId={(row) => row.id} disableRowSelectionOnClick pageSizeOptions={[10, 25, 50]} initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} sx={{ borderRadius: 2, "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" } }} />
                    </Paper>
                )}

                {tabValue === 5 && (
                    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>Documents</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Aadhaar, PAN, Resume, Offer Letter, and other files on record.</Typography>
                        <DataGrid autoHeight rows={documents} columns={documentColumns} getRowId={(row) => row.id} disableRowSelectionOnClick pageSizeOptions={[10, 25, 50]} initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} sx={{ borderRadius: 2, "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" } }} />
                    </Paper>
                )}

                {tabValue === 6 && (
                    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>Activity Timeline</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>System actions recorded against this employee.</Typography>
                        <DataGrid autoHeight rows={activity} columns={activityColumns} getRowId={(row) => row.id} disableRowSelectionOnClick pageSizeOptions={[10, 25, 50]} initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} sx={{ borderRadius: 2, "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" } }} />
                    </Paper>
                )}
            </Stack>

            <ReviseSalaryDialog
                open={salaryDialogOpen}
                currentSalary={staff.current_salary}
                submitting={submitting}
                onClose={() => (submitting ? null : setSalaryDialogOpen(false))}
                onSave={handleReviseSalary}
            />

            <ExitStaffDialog
                open={exitDialogOpen}
                pendingSalary={0}
                pendingIncentives={incentives.pendingTotal}
                submitting={submitting}
                onClose={() => (submitting ? null : setExitDialogOpen(false))}
                onSave={handleExit}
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

export default StaffDetails;
