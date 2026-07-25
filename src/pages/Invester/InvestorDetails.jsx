import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    Paper,
    Stack,
    Tab,
    Tabs,
    Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import EditIcon from "@mui/icons-material/Edit";
import PersonIcon from "@mui/icons-material/Person";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutlined";

import CommonAlert from "../../components/CommonAlert/CommonAlert";
import CommonButton from "../../components/CommonButton/CommonButton";
import InvestorTransactionDialog from "../../components/InvestorTransactionDialog/InvestorTransactionDialog";
import Loader from "../../components/Loader/Loader";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import {
    addInvestment,
    addInvestorInventory,
    getActiveBonusRules,
    getInvestorBonusRecords,
    getInvestorById,
    getInvestorEventAssignments,
    getInvestorInterestRecords,
    getInvestorInventory,
    getInvestorInvestments,
    getInvestorNotifications,
    getInvestorPayments,
    getInvestorWithdrawals,
    markInvestorNotificationRead,
    reviewInvestorWithdrawal,
    withdrawInterest,
    withdrawPrincipal
} from "../../services/investorService";
import {
    buildInvestorLedger,
    calculateInvestorSummary
} from "../../utils/investorCalculations";
import { formatCurrency, formatDate } from "../../utils/format";

const TABLE_SX = {
    borderRadius: 2,
    "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" }
};

const getStatusColor = (status) => {
    const colors = {
        Active: "success",
        Available: "success",
        Completed: "primary",
        Delivered: "success",
        Eligible: "success",
        Inactive: "default",
        "In Use": "info",
        "Partially Settled": "info",
        "Pending Withdrawal": "warning",
        Pending: "warning",
        Requested: "warning",
        "Under Review": "info",
        Approved: "info",
        Paid: "success",
        Processed: "success",
        Read: "success",
        Rejected: "error",
        Reset: "warning",
        Sent: "info",
        Cancelled: "error",
        Closed: "default"
    };

    return colors[status] || "default";
};

const InfoItem = ({ label, value }) => (
    <Box>
        <Typography variant="caption" color="text.secondary">
            {label}
        </Typography>
        <Typography variant="body1" fontWeight={500} sx={{ overflowWrap: "anywhere" }}>
            {value === null || value === undefined || value === "" ? "-" : value}
        </Typography>
    </Box>
);

const InvestorTable = ({ title, description, rows, columns, action }) => (
    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
        <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={2}
            sx={{ mb: 3 }}
        >
            <Box>
                <Typography variant="h6" fontWeight={700}>{title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {description}
                </Typography>
            </Box>
            {action}
        </Stack>
        <DataGrid
            autoHeight
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            sx={TABLE_SX}
        />
    </Paper>
);

const eventColumns = [
    {
        field: "event_name",
        headerName: "Event Name",
        flex: 1,
        minWidth: 180,
        valueGetter: (_, row) => row.event?.event_name || "-"
    },
    {
        field: "event_code",
        headerName: "Event ID",
        width: 130,
        valueGetter: (_, row) => row.event?.event_code || "-"
    },
    {
        field: "event_type",
        headerName: "Event Type",
        width: 150,
        valueGetter: (_, row) => row.event?.event_type || "-"
    },
    {
        field: "event_date",
        headerName: "Event Date",
        width: 130,
        valueGetter: (_, row) => row.event?.event_date,
        valueFormatter: (value) => formatDate(value)
    },
    {
        field: "event_status",
        headerName: "Event Status",
        width: 130,
        valueGetter: (_, row) => row.event?.status || "-"
    },
    {
        field: "investment_amount",
        headerName: "Investment",
        width: 140,
        valueFormatter: (value) => formatCurrency(value)
    },
    {
        field: "allocation_percentage",
        headerName: "Allocation %",
        width: 120,
        valueFormatter: (value) => `${Number(value || 0)}%`
    },
    {
        field: "interest_rate",
        headerName: "Interest %",
        width: 110,
        valueFormatter: (value) => (value === null || value === undefined ? "-" : `${value}%`)
    },
    {
        field: "repaid_amount",
        headerName: "Principal Returned",
        width: 160,
        valueFormatter: (value) => formatCurrency(value)
    },
    {
        field: "outstanding",
        headerName: "Outstanding",
        width: 140,
        valueGetter: (_, row) => Math.max(Number(row.investment_amount || 0) - Number(row.repaid_amount || 0), 0),
        valueFormatter: (value) => formatCurrency(value)
    },
    {
        field: "settlement_status",
        headerName: "Settlement",
        width: 150,
        renderCell: (params) => (
            <Chip size="small" label={params.value || "Pending"} color={getStatusColor(params.value)} />
        )
    }
];

const ledgerColumns = [
    { field: "date", headerName: "Date", width: 120, valueFormatter: (value) => formatDate(value) },
    { field: "type", headerName: "Transaction Type", width: 210 },
    { field: "event", headerName: "Event", flex: 1, minWidth: 160 },
    {
        field: "debit",
        headerName: "Debit",
        width: 130,
        valueFormatter: (value) => (value ? formatCurrency(value) : "-")
    },
    {
        field: "credit",
        headerName: "Credit",
        width: 130,
        valueFormatter: (value) => (value ? formatCurrency(value) : "-")
    },
    {
        field: "runningBalance",
        headerName: "Running Balance",
        width: 160,
        valueFormatter: (value) => (value === null ? "-" : formatCurrency(value))
    },
    { field: "notes", headerName: "Notes", flex: 1, minWidth: 220 }
];

const createWithdrawalColumns = (onAction, processingId) => [
    { field: "request_date", headerName: "Requested", width: 130, valueFormatter: (value) => formatDate(value) },
    { field: "withdrawal_type", headerName: "Type", width: 120 },
    { field: "requested_amount", headerName: "Requested Amount", width: 170, valueFormatter: (value) => formatCurrency(value) },
    { field: "approved_amount", headerName: "Approved Amount", width: 170, valueFormatter: (value) => value === null ? "-" : formatCurrency(value) },
    { field: "notice_period_days", headerName: "Notice", width: 100, valueFormatter: (value) => `${Number(value || 0)} days` },
    { field: "eligible_date", headerName: "Eligible Date", width: 140, valueFormatter: (value) => formatDate(value) },
    {
        field: "status",
        headerName: "Status",
        width: 140,
        renderCell: (params) => <Chip size="small" label={params.value} color={getStatusColor(params.value)} />
    },
    { field: "reason", headerName: "Reason", flex: 1, minWidth: 180 },
    {
        field: "actions",
        headerName: "Actions",
        width: 210,
        sortable: false,
        filterable: false,
        renderCell: (params) => {
            const canReview = ["Requested", "Under Review"].includes(params.row.status);
            const canProcess = params.row.status === "Approved";

            if (!canReview && !canProcess) return null;

            return (
                <Stack direction="row" spacing={0.5}>
                    {canReview && (
                        <Button
                            size="small"
                            onClick={() => onAction(params.row, "approve")}
                            disabled={processingId === params.row.id}
                            sx={{ textTransform: "none" }}
                        >
                            Approve
                        </Button>
                    )}
                    {canProcess && (
                        <Button
                            size="small"
                            onClick={() => onAction(params.row, "process")}
                            disabled={processingId === params.row.id}
                            sx={{ textTransform: "none" }}
                        >
                            Process
                        </Button>
                    )}
                    <Button
                        size="small"
                        color="error"
                        onClick={() => onAction(params.row, "reject")}
                        disabled={processingId === params.row.id}
                        sx={{ textTransform: "none" }}
                    >
                        Reject
                    </Button>
                </Stack>
            );
        }
    }
];

const bonusColumns = [
    { field: "bonus_date", headerName: "Bonus Date", width: 130, valueFormatter: (value) => formatDate(value) },
    { field: "eligibility_start_date", headerName: "Eligibility Start", width: 150, valueFormatter: (value) => formatDate(value) },
    { field: "continuous_years", headerName: "Continuous Years", width: 150 },
    { field: "bonus_percentage", headerName: "Bonus %", width: 110, valueFormatter: (value) => `${Number(value || 0)}%` },
    { field: "bonus_amount", headerName: "Bonus Amount", width: 150, valueFormatter: (value) => formatCurrency(value) },
    {
        field: "status",
        headerName: "Status",
        width: 120,
        renderCell: (params) => <Chip size="small" label={params.value} color={getStatusColor(params.value)} />
    },
    { field: "reset_reason", headerName: "Reset Reason", flex: 1, minWidth: 180 }
];

const inventoryColumns = [
    { field: "item_name", headerName: "Item", flex: 1, minWidth: 180 },
    { field: "quantity", headerName: "Quantity", width: 100 },
    { field: "estimated_value", headerName: "Estimated Value", width: 160, valueFormatter: (value) => formatCurrency(value) },
    { field: "agreed_return_value", headerName: "Agreed Return", width: 160, valueFormatter: (value) => formatCurrency(value) },
    {
        field: "status",
        headerName: "Status",
        width: 120,
        renderCell: (params) => <Chip size="small" label={params.value} color={getStatusColor(params.value)} />
    },
    { field: "created_at", headerName: "Recorded", width: 130, valueFormatter: (value) => formatDate(value?.split("T")[0]) },
    { field: "remarks", headerName: "Notes", flex: 1, minWidth: 180 }
];

const createNotificationColumns = (onMarkRead) => [
    { field: "created_at", headerName: "Date", width: 150, valueFormatter: (value) => formatDate(value?.split("T")[0]) },
    { field: "notification_type", headerName: "Type", width: 180 },
    { field: "title", headerName: "Title", width: 200 },
    { field: "message", headerName: "Message", flex: 1, minWidth: 260 },
    { field: "channel", headerName: "Channel", width: 110 },
    {
        field: "status",
        headerName: "Status",
        width: 110,
        renderCell: (params) => <Chip size="small" label={params.value} color={getStatusColor(params.value)} />
    },
    {
        field: "actions",
        headerName: "Actions",
        width: 120,
        sortable: false,
        filterable: false,
        renderCell: (params) => (
            <Button
                size="small"
                onClick={() => onMarkRead(params.row)}
                disabled={params.row.status === "Read"}
                sx={{ textTransform: "none" }}
            >
                Mark read
            </Button>
        )
    }
];

const formatDuration = (days) => {
    const years = Math.floor(days / 365);
    const remainingDays = days % 365;
    return years ? `${years}y ${remainingDays}d` : `${remainingDays} days`;
};

const InvestorDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [investor, setInvestor] = useState(null);
    const [investments, setInvestments] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [interestRecords, setInterestRecords] = useState([]);
    const [payments, setPayments] = useState([]);
    const [withdrawals, setWithdrawals] = useState([]);
    const [bonusRecords, setBonusRecords] = useState([]);
    const [bonusRules, setBonusRules] = useState([]);
    const [inventoryItems, setInventoryItems] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [tabValue, setTabValue] = useState(0);
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });
    const [transactionMode, setTransactionMode] = useState(null);
    const [submittingTransaction, setSubmittingTransaction] = useState(false);
    const [processingWithdrawalId, setProcessingWithdrawalId] = useState(null);

    const loadInvestor = useCallback(async () => {
        try {
            setLoading(true);

            const [
                investorData,
                investmentData,
                assignmentData,
                interestData,
                paymentData,
                withdrawalData,
                bonusData,
                ruleData,
                inventoryData,
                notificationData
            ] = await Promise.all([
                getInvestorById(id),
                getInvestorInvestments(id),
                getInvestorEventAssignments(id),
                getInvestorInterestRecords(id),
                getInvestorPayments(id),
                getInvestorWithdrawals(id),
                getInvestorBonusRecords(id),
                getActiveBonusRules(),
                getInvestorInventory(id),
                getInvestorNotifications(id)
            ]);

            setInvestor(investorData);
            setInvestments(investmentData || []);
            setAssignments(assignmentData || []);
            setInterestRecords(interestData || []);
            setPayments(paymentData || []);
            setWithdrawals(withdrawalData || []);
            setBonusRecords(bonusData || []);
            setBonusRules(ruleData || []);
            setInventoryItems(inventoryData || []);
            setNotifications(notificationData || []);
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to load the investor."
            });
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadInvestor();
    }, [loadInvestor]);

    const summary = useMemo(
        () => calculateInvestorSummary({
            investor,
            investments,
            assignments,
            interestRecords,
            payments,
            withdrawals,
            bonusRecords,
            inventory: inventoryItems
        }),
        [investor, investments, assignments, interestRecords, payments, withdrawals, bonusRecords, inventoryItems]
    );

    const ledger = useMemo(
        () => buildInvestorLedger({
            investments,
            assignments,
            events: assignments.map((assignment) => assignment.event).filter(Boolean),
            interestRecords,
            payments,
            withdrawals
        }),
        [investments, assignments, interestRecords, payments, withdrawals]
    );

    const handleSaveTransaction = async (formValues) => {
        if (submittingTransaction) return;

        try {
            setSubmittingTransaction(true);

            if (transactionMode === "investment") {
                await addInvestment(id, formValues);
                setAlert({ open: true, title: "Success", message: "Investment recorded successfully." });
            } else if (transactionMode === "withdraw_principal") {
                await withdrawPrincipal(id, formValues);
                setAlert({ open: true, title: "Success", message: "Withdrawal request submitted for review." });
            } else if (transactionMode === "withdraw_interest") {
                await withdrawInterest(id, formValues);
                setAlert({ open: true, title: "Success", message: "Interest withdrawal recorded successfully." });
            } else if (transactionMode === "inventory") {
                await addInvestorInventory(id, formValues);
                setAlert({ open: true, title: "Success", message: "Inventory investment recorded successfully." });
            }

            setTransactionMode(null);
            await loadInvestor();
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to complete this transaction."
            });
        } finally {
            setSubmittingTransaction(false);
        }
    };

    const handleMarkNotificationRead = useCallback(async (notification) => {
        try {
            const updated = await markInvestorNotificationRead(notification.id);
            setNotifications((current) => current.map((item) => item.id === updated.id ? updated : item));
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message || "Unable to update the notification." });
        }
    }, []);

    const notificationColumns = useMemo(
        () => createNotificationColumns(handleMarkNotificationRead),
        [handleMarkNotificationRead]
    );

    const handleWithdrawalAction = useCallback(async (withdrawal, action) => {
        const verb = action === "process" ? "process and pay" : action;

        if (!window.confirm(`Are you sure you want to ${verb} this withdrawal request?`)) return;

        try {
            setProcessingWithdrawalId(withdrawal.id);
            await reviewInvestorWithdrawal(withdrawal.id, action);
            setAlert({
                open: true,
                title: "Success",
                message: `Withdrawal ${action === "process" ? "processed" : `${action}d`} successfully.`
            });
            await loadInvestor();
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message || "Unable to update the withdrawal." });
        } finally {
            setProcessingWithdrawalId(null);
        }
    }, [loadInvestor]);

    const withdrawalColumns = useMemo(
        () => createWithdrawalColumns(handleWithdrawalAction, processingWithdrawalId),
        [handleWithdrawalAction, processingWithdrawalId]
    );

    if (loading) return <Loader />;

    if (!investor) {
        return (
            <Box sx={{ minHeight: "100vh", p: 3, bgcolor: "#FFF8F6" }}>
                <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
                    <Typography variant="h6" fontWeight={700}>Investor not found</Typography>
                </Paper>
                <CommonAlert
                    {...alert}
                    onClose={() => setAlert({ open: false, title: "", message: "" })}
                />
            </Box>
        );
    }

    const dashboardMetrics = [
        { label: "Total Investment", value: formatCurrency(summary.totalInvestment), color: "blue", icon: <PersonIcon /> },
        { label: "Available Balance", value: formatCurrency(summary.availableBalance), color: "green", icon: <PersonIcon /> },
        { label: "Allocated Balance", value: formatCurrency(summary.allocatedBalance), color: "orange", icon: <PersonIcon /> },
        { label: "Active Investment", value: formatCurrency(summary.outstandingPrincipal), color: "purple", icon: <PersonIcon /> },
        { label: "Interest Earned", value: formatCurrency(summary.totalInterestEarned), color: "green", icon: <PersonIcon /> },
        { label: "Interest Paid", value: formatCurrency(summary.totalInterestPaid), color: "blue", icon: <PersonIcon /> },
        { label: "Pending Interest", value: formatCurrency(summary.pendingInterest), color: "orange", icon: <PersonIcon /> },
        { label: "Principal Withdrawn", value: formatCurrency(summary.totalPrincipalWithdrawn), color: "red", icon: <PersonIcon /> },
        { label: "Bonus Earned", value: formatCurrency(summary.totalBonusEarned), color: "green", icon: <PersonIcon /> },
        { label: "Inventory Value", value: formatCurrency(summary.inventoryValue), color: "purple", icon: <PersonIcon /> },
        { label: "Events Funded", value: summary.eventsFunded, color: "blue", icon: <PersonIcon /> },
        { label: "Upcoming Payouts", value: summary.upcomingPayouts, color: "orange", icon: <PersonIcon /> },
        { label: "Investment Duration", value: formatDuration(summary.investmentDurationDays), color: "blue", icon: <PersonIcon /> },
        { label: "Bonus Eligibility", value: summary.bonusEligibilityStatus, color: "green", icon: <PersonIcon /> }
    ];

    return (
        <Box sx={{ minHeight: "100vh", p: { xs: 2, sm: 3 }, bgcolor: "#FFF8F6" }}>
            <Paper elevation={3} sx={{ p: 3, borderRadius: 3, mb: 3 }}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", md: "center" }}
                    spacing={2.5}
                >
                    <Stack direction="row" spacing={2.5} alignItems="center">
                        <Avatar sx={{ width: 80, height: 80, bgcolor: "#FF2F6D" }}>
                            <PersonIcon sx={{ fontSize: 40 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="h4" fontWeight={700}>{investor.investor_name}</Typography>
                            <Typography color="text.secondary">
                                {investor.investor_code || "Investor code unavailable"}
                            </Typography>
                            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                <Chip size="small" label={investor.status || "Active"} color={getStatusColor(investor.status)} />
                            </Stack>
                        </Box>
                    </Stack>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} width={{ xs: "100%", md: "auto" }} flexWrap="wrap">
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate("/Investor")}
                            sx={{ minWidth: { xs: "100%", sm: 120 } }}
                        >
                            Back
                        </Button>
                        <Button
                            variant="contained"
                            color="warning"
                            startIcon={<EditIcon />}
                            onClick={() => navigate(`/EditInvestor/${investor.id}`)}
                            sx={{ minWidth: { xs: "100%", sm: 140 } }}
                        >
                            Edit
                        </Button>
                        <CommonButton
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => setTransactionMode("investment")}
                            disabled={!['Active', 'Closed'].includes(investor.status)}
                            sx={{ minWidth: { xs: "100%", sm: 170 } }}
                        >
                            Add Investment
                        </CommonButton>
                        <CommonButton
                            variant="outlined"
                            startIcon={<RemoveCircleOutlineIcon />}
                            onClick={() => setTransactionMode("withdraw_principal")}
                            disabled={summary.availableBalance <= 0 || investor.status === "Closed"}
                            sx={{ minWidth: { xs: "100%", sm: 180 } }}
                        >
                            Request Withdrawal
                        </CommonButton>
                        <CommonButton
                            variant="outlined"
                            startIcon={<CurrencyRupeeIcon />}
                            onClick={() => setTransactionMode("withdraw_interest")}
                            disabled={summary.pendingInterest <= 0}
                            sx={{ minWidth: { xs: "100%", sm: 170 } }}
                        >
                            Withdraw Interest
                        </CommonButton>
                    </Stack>
                </Stack>

                <Divider sx={{ my: 3 }} />

                <Tabs
                    value={tabValue}
                    onChange={(_, value) => setTabValue(value)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ "& .MuiTab-root": { textTransform: "none", fontWeight: 700 } }}
                >
                    <Tab label="Overview" />
                    <Tab label={`Events (${assignments.length})`} />
                    <Tab label={`Transactions (${ledger.length})`} />
                    <Tab label={`Withdrawals (${withdrawals.length})`} />
                    <Tab label={`Bonuses (${bonusRecords.length})`} />
                    <Tab label={`Inventory (${inventoryItems.length})`} />
                    <Tab label={`Notifications (${notifications.length})`} />
                </Tabs>
            </Paper>

            <Stack spacing={3}>
                <SummaryCard metrics={dashboardMetrics} />

                {!summary.isReconciled && (
                    <Alert severity="warning" sx={{ borderRadius: 2 }}>
                        Principal reconciliation differs by {formatCurrency(Math.abs(summary.reconciliationDifference))}.
                        Recorded investments, completed withdrawals, and stored balances need management review before settlement.
                    </Alert>
                )}

                {tabValue === 0 && (
                    <Paper sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700}>Investor Information</Typography>
                        <Divider sx={{ my: 2.5 }} />
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))" },
                                gap: 3
                            }}
                        >
                            <InfoItem label="Mobile" value={investor.mobile} />
                            <InfoItem label="Alternate Mobile" value={investor.alternate_mobile} />
                            <InfoItem label="Email" value={investor.email} />
                            <InfoItem label="PAN Number" value={investor.pan_number} />
                            <InfoItem label="Aadhaar Number" value={investor.aadhar_number} />
                            <InfoItem label="Investment Start Date" value={formatDate(investor.investment_start_date)} />
                            <InfoItem label="Bank Name" value={investor.bank_name} />
                            <InfoItem label="Account Number" value={investor.bank_account_number} />
                            <InfoItem label="IFSC" value={investor.bank_ifsc} />
                            <Box sx={{ gridColumn: { xs: "auto", md: "1 / -1" } }}>
                                <InfoItem label="Agreement Document" value={investor.agreement_document_url} />
                            </Box>
                            <Box sx={{ gridColumn: { xs: "auto", md: "1 / -1" } }}>
                                <InfoItem
                                    label="Address"
                                    value={[investor.address_line1, investor.address_line2, investor.city, investor.state, investor.postal_code, investor.country]
                                        .filter(Boolean)
                                        .join(", ")}
                                />
                            </Box>
                            <Box sx={{ gridColumn: { xs: "auto", md: "1 / -1" } }}>
                                <InfoItem label="Notes" value={investor.notes} />
                            </Box>
                        </Box>
                    </Paper>
                )}

                {tabValue === 1 && (
                    <InvestorTable
                        title="Event Assignments"
                        description="Every event this investor's funds have been assigned to, including retained cancellation history."
                        rows={assignments}
                        columns={eventColumns}
                    />
                )}

                {tabValue === 2 && (
                    <InvestorTable
                        title="Transaction Ledger"
                        description="Passbook-style history of investments, allocations, returns, interest, and withdrawals."
                        rows={ledger}
                        columns={ledgerColumns}
                    />
                )}

                {tabValue === 3 && (
                    <InvestorTable
                        title="Withdrawal Requests"
                        description="Requested, reviewed, approved, rejected, and processed principal withdrawals."
                        rows={withdrawals}
                        columns={withdrawalColumns}
                    />
                )}

                {tabValue === 4 && (
                    <Stack spacing={3}>
                        <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                            <Typography variant="h6" fontWeight={700}>Active Bonus Rules</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                                Current management rules used to assess annual bonus eligibility.
                            </Typography>
                            {bonusRules.length ? (
                                <Stack spacing={1.5}>
                                    {bonusRules.map((rule) => (
                                        <Paper key={rule.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                                            <Typography fontWeight={700}>{rule.rule_name}</Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {rule.min_continuous_years} continuous year(s) · {rule.bonus_percentage}% bonus
                                            </Typography>
                                        </Paper>
                                    ))}
                                </Stack>
                            ) : (
                                <Typography color="text.secondary">No active bonus rule is configured.</Typography>
                            )}
                        </Paper>
                        <InvestorTable
                            title="Bonus History"
                            description="Eligibility, awards, payments, and resets retained for this investor."
                            rows={bonusRecords}
                            columns={bonusColumns}
                        />
                    </Stack>
                )}

                {tabValue === 5 && (
                    <InvestorTable
                        title="Inventory Investments"
                        description="Non-cash items contributed by the investor and their agreed return values."
                        rows={inventoryItems}
                        columns={inventoryColumns}
                        action={(
                            <CommonButton
                                startIcon={<AddIcon />}
                                onClick={() => setTransactionMode("inventory")}
                                disabled={!['Active', 'Closed'].includes(investor.status)}
                            >
                                Add Inventory
                            </CommonButton>
                        )}
                    />
                )}

                {tabValue === 6 && (
                    <InvestorTable
                        title="Notification History"
                        description="In-app investor notices. Email, SMS, and WhatsApp delivery require provider integration."
                        rows={notifications}
                        columns={notificationColumns}
                    />
                )}
            </Stack>

            <InvestorTransactionDialog
                open={!!transactionMode}
                mode={transactionMode}
                limit={transactionMode === "withdraw_principal"
                    ? summary.availableBalance
                    : transactionMode === "withdraw_interest"
                        ? summary.pendingInterest
                        : undefined}
                submitting={submittingTransaction}
                onClose={() => (submittingTransaction ? null : setTransactionMode(null))}
                onSave={handleSaveTransaction}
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

export default InvestorDetails;
