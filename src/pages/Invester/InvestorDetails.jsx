import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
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

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import PersonIcon from "@mui/icons-material/Person";

import Loader from "../../components/Loader/Loader";
import CommonAlert from "../../components/CommonAlert/CommonAlert";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import CommonButton from "../../components/CommonButton/CommonButton";
import InvestorTransactionDialog from "../../components/InvestorTransactionDialog/InvestorTransactionDialog";
import AddIcon from "@mui/icons-material/Add";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutlined";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import {
    getInvestorById,
    getInvestorInvestments,
    getInvestorEventAssignments,
    getInvestorInterestRecords,
    getInvestorPayments,
    getInvestorWithdrawals,
    addInvestment,
    withdrawPrincipal,
    withdrawInterest
} from "../../services/investorService";
import {
    calculateInvestorSummary,
    buildInvestorLedger
} from "../../utils/investorCalculations";
import { formatCurrency, formatDate } from "../../utils/format";

const getStatusColor = (status) => {
    const colors = {
        Active: "success",
        Inactive: "default",
        Blocked: "error",
        Completed: "primary",
        Closed: "default",
        Pending: "warning",
        Paid: "success",
        Requested: "warning",
        Approved: "info",
        Rejected: "error"
    };

    return colors[status] || "default";
};

const InfoItem = ({ label, value }) => (
    <Box>
        <Typography variant="caption" color="text.secondary">
            {label}
        </Typography>
        <Typography variant="body1" fontWeight={500}>
            {value === null || value === undefined || value === "" ? "-" : value}
        </Typography>
    </Box>
);

/**
 * Phase 2 dashboard + Phase 3 write actions: Additional Investment,
 * Principal Withdrawal, Interest Withdrawal (investor-level actions).
 * Assign Investor / Record Interest / Return Principal live on the
 * Event Details Investors tab instead, since they're event-scoped.
 */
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
    const [tabValue, setTabValue] = useState(0);
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });

    // Transaction dialog state
    const [transactionMode, setTransactionMode] = useState(null); // "investment" | "withdraw_principal" | "withdraw_interest"
    const [submittingTransaction, setSubmittingTransaction] = useState(false);

    const loadInvestor = useCallback(async () => {
        try {
            setLoading(true);

            const [
                investorData,
                investmentData,
                assignmentData,
                interestData,
                paymentData,
                withdrawalData
            ] = await Promise.all([
                getInvestorById(id),
                getInvestorInvestments(id),
                getInvestorEventAssignments(id),
                getInvestorInterestRecords(id),
                getInvestorPayments(id),
                getInvestorWithdrawals(id)
            ]);

            setInvestor(investorData);
            setInvestments(investmentData || []);
            setAssignments(assignmentData || []);
            setInterestRecords(interestData || []);
            setPayments(paymentData || []);
            setWithdrawals(withdrawalData || []);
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
        () => calculateInvestorSummary({ investor, assignments, interestRecords, payments, withdrawals }),
        [investor, assignments, interestRecords, payments, withdrawals]
    );

    const handleSaveTransaction = async (formValues) => {
        if (submittingTransaction) return; // Prevent duplicate submissions

        try {
            setSubmittingTransaction(true);

            if (transactionMode === "investment") {
                await addInvestment(id, formValues);
                setAlert({ open: true, title: "Success", message: "Investment recorded successfully." });
            } else if (transactionMode === "withdraw_principal") {
                await withdrawPrincipal(id, formValues);
                setAlert({ open: true, title: "Success", message: "Principal withdrawal processed successfully." });
            } else if (transactionMode === "withdraw_interest") {
                await withdrawInterest(id, formValues, summary.pendingInterest);
                setAlert({ open: true, title: "Success", message: "Interest withdrawal processed successfully." });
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

    const ledger = useMemo(
        () => buildInvestorLedger({
            investments,
            assignments,
            events: assignments.map((a) => a.event).filter(Boolean),
            interestRecords,
            payments,
            withdrawals
        }),
        [investments, assignments, interestRecords, payments, withdrawals]
    );

    if (loading) {
        return <Loader />;
    }

    if (!investor) {
        return (
            <Box sx={{ minHeight: "100vh", p: 3, bgcolor: "#FFF8F6" }}>
                <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
                    <Typography variant="h6" fontWeight={700}>
                        Investor not found
                    </Typography>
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
        { label: "Total Assigned", value: formatCurrency(summary.totalAssigned), color: "orange", icon: <PersonIcon /> },
        { label: "Available Balance", value: formatCurrency(summary.availableBalance), color: "green", icon: <PersonIcon /> },
        { label: "Outstanding Principal", value: formatCurrency(summary.outstandingPrincipal), color: "purple", icon: <PersonIcon /> },
        { label: "Total Interest Earned", value: formatCurrency(summary.totalInterestEarned), color: "green", icon: <PersonIcon /> },
        { label: "Total Interest Paid", value: formatCurrency(summary.totalInterestPaid), color: "blue", icon: <PersonIcon /> },
        { label: "Pending Interest", value: formatCurrency(summary.pendingInterest), color: "orange", icon: <PersonIcon /> },
        { label: "Principal Withdrawn", value: formatCurrency(summary.totalPrincipalWithdrawn), color: "red", icon: <PersonIcon /> },
        { label: "Active Investments", value: summary.activeInvestments, color: "blue", icon: <PersonIcon /> },
        { label: "Completed Investments", value: summary.completedInvestments, color: "purple", icon: <PersonIcon /> }
    ];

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
            field: "event_date",
            headerName: "Event Date",
            width: 130,
            valueGetter: (_, row) => row.event?.event_date,
            valueFormatter: (value) => formatDate(value)
        },
        {
            field: "investment_amount",
            headerName: "Investment",
            width: 140,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "interest_rate",
            headerName: "Interest %",
            width: 110,
            valueFormatter: (value) => (value === null || value === undefined ? "-" : `${value}%`)
        },
        {
            field: "created_at",
            headerName: "Assignment Date",
            width: 150,
            valueFormatter: (value) => formatDate(value?.split("T")[0])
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
            headerName: "Status",
            width: 130,
            renderCell: (params) => (
                <Chip size="small" label={params.value || "Pending"} color={getStatusColor(params.value)} />
            )
        }
    ];

    const ledgerColumns = [
        { field: "date", headerName: "Date", width: 120, valueFormatter: (value) => formatDate(value) },
        { field: "type", headerName: "Transaction Type", width: 190 },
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
        { field: "notes", headerName: "Notes", flex: 1, minWidth: 200 }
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
                            <Typography variant="h4" fontWeight={700}>
                                {investor.investor_name}
                            </Typography>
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
                            sx={{ minWidth: { xs: "100%", sm: 170 } }}
                        >
                            Add Investment
                        </CommonButton>
                        <CommonButton
                            variant="outlined"
                            startIcon={<RemoveCircleOutlineIcon />}
                            onClick={() => setTransactionMode("withdraw_principal")}
                            disabled={summary.availableBalance <= 0}
                            sx={{ minWidth: { xs: "100%", sm: 170 } }}
                        >
                            Withdraw Principal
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
                </Tabs>
            </Paper>

            <Stack spacing={3}>
                <SummaryCard metrics={dashboardMetrics} />

                {tabValue === 0 && (
                    <Paper sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700}>
                            Investor Information
                        </Typography>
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
                    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>
                            Event Assignments
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                            Every event this investor's funds have been assigned to.
                        </Typography>
                        <DataGrid
                            autoHeight
                            rows={assignments}
                            columns={eventColumns}
                            getRowId={(row) => row.id}
                            disableRowSelectionOnClick
                            pageSizeOptions={[10, 25, 50]}
                            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                            sx={{ borderRadius: 2, "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" } }}
                        />
                    </Paper>
                )}

                {tabValue === 2 && (
                    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>
                            Transaction Ledger
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                            Complete passbook-style history: investments, event assignments, interest, and withdrawals.
                        </Typography>
                        <DataGrid
                            autoHeight
                            rows={ledger}
                            columns={ledgerColumns}
                            getRowId={(row) => row.id}
                            disableRowSelectionOnClick
                            pageSizeOptions={[10, 25, 50]}
                            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                            sx={{ borderRadius: 2, "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" } }}
                        />
                    </Paper>
                )}
            </Stack>

            <InvestorTransactionDialog
                open={!!transactionMode}
                mode={transactionMode}
                limit={transactionMode === "withdraw_principal" ? summary.availableBalance : transactionMode === "withdraw_interest" ? summary.pendingInterest : undefined}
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
