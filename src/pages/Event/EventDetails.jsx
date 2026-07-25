import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import {
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    IconButton,
    LinearProgress,
    Paper,
    Stack,
    Tab,
    Tabs,
    Tooltip,
    Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArchiveIcon from "@mui/icons-material/Archive";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import DeleteIcon from "@mui/icons-material/Delete";
import DownloadIcon from "@mui/icons-material/Download";
import EditIcon from "@mui/icons-material/Edit";
import EventIcon from "@mui/icons-material/Event";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import PaymentsIcon from "@mui/icons-material/Payments";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PercentIcon from "@mui/icons-material/Percent";

import CommonAlert from "../../components/CommonAlert/CommonAlert";
import CommonButton from "../../components/CommonButton/CommonButton";
import Loader from "../../components/Loader/Loader";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import PaymentFormDialog from "../../components/PaymentFormDialog/PaymentFormDialog";
import AssignInvestorDialog from "../../components/AssignInvestorDialog/AssignInvestorDialog";
import ReturnPrincipalDialog from "../../components/ReturnPrincipalDialog/ReturnPrincipalDialog";
import RecordInterestDialog from "../../components/RecordInterestDialog/RecordInterestDialog";
import EventStatusDialog from "../../components/EventStatusDialog/EventStatusDialog";
import EventQuotations from "./EventQuotations";
import EventOperationsWorkspace from "./EventOperationsWorkspace";
import {
    deleteEvent,
    getEventById,
    updateEventStatus
} from "../../services/eventService";
import { getEventWorkspace } from "../../services/eventWorkspaceService";
import {
    getEventVendors,
    removeVendorFromEvent
} from "../../services/vendorService";
import {
    getEventPayments,
    createPayment,
    updatePayment,
    deletePayment,
    getVendorsLookup
} from "../../services/paymentService";
import {
    getEventInvestorAssignments,
    getInvestorsLookup,
    assignInvestorToEvent,
    updateEventInvestorAssignment,
    removeEventInvestorAssignment,
    returnPrincipal,
    recordInterest
} from "../../services/investorService";
import { generatePaymentCode } from "../../utils/paymentCode";
import { formatCurrency, formatDate } from "../../utils/format";
import {
    calculateEventPaymentSummary,
    canEditEvent
} from "../../utils/eventLifecycle";

const formatTime = (value) => {
    if (!value) return "-";

    const [hour, minute] = value.split(":").map(Number);

    if (Number.isNaN(hour) || Number.isNaN(minute)) return value;

    return new Date(1970, 0, 1, hour, minute).toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit"
    });
};

const getStatusColor = (status) => {
    const colors = {
        Completed: "success",
        Confirmed: "primary",
        Cancelled: "error",
        Planning: "warning",
        "In Progress": "info"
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

const EmptyTab = ({ title, message }) => (
    <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700}>
            {title}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
            {message}
        </Typography>
    </Paper>
);

const emptyPayment = (eventId) => ({
    payment_code: generatePaymentCode(),
    event_id: eventId,
    payment_type: "Income",
    payment_category: "Advance",
    payment_date: new Date().toISOString().split("T")[0],
    amount: "",
    payment_mode: "",
    reference_number: "",
    vendor_id: "",
    remarks: ""
});

const emptyWorkspace = {
    errors: {},
    quotations: [],
    tasks: [],
    checklists: [],
    milestones: [],
    changes: [],
    services: [],
    documents: [],
    notes: [],
    staff: [],
    managers: [],
    feedback: [],
    customers: [],
    statusHistory: [],
    budgets: [],
    expenses: [],
    customerOptions: [],
    expenseCategories: [],
    userOptions: []
};

const EventDetails = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [event, setEvent] = useState(null);
    const [eventVendors, setEventVendors] = useState([]);
    const [payments, setPayments] = useState([]);
    const [vendorsLookup, setVendorsLookup] = useState([]);
    const [investorAssignments, setInvestorAssignments] = useState([]);
    const [investorsLookup, setInvestorsLookup] = useState([]);
    const [workspace, setWorkspace] = useState(emptyWorkspace);
    const [workspaceLoading, setWorkspaceLoading] = useState(false);
    const [tabValue, setTabValue] = useState(location.state?.activeTab || 0);
    const [alert, setAlert] = useState({
        open: Boolean(location.state?.successMessage),
        title: location.state?.successMessage ? "Success" : "",
        message: location.state?.successMessage || ""
    });

    // Payment dialog state
    const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
    const [paymentDialogMode, setPaymentDialogMode] = useState("add");
    const [activePayment, setActivePayment] = useState(emptyPayment(id));
    const [activePaymentId, setActivePaymentId] = useState(null);
    const [submittingPayment, setSubmittingPayment] = useState(false);

    // Investor dialog state
    const [assignDialogOpen, setAssignDialogOpen] = useState(false);
    const [assignDialogMode, setAssignDialogMode] = useState("assign");
    const [activeAssignment, setActiveAssignment] = useState(null);
    const [returnPrincipalTarget, setReturnPrincipalTarget] = useState(null);
    const [recordInterestTarget, setRecordInterestTarget] = useState(null);
    const [submittingInvestor, setSubmittingInvestor] = useState(false);
    const [statusDialogOpen, setStatusDialogOpen] = useState(false);
    const [submittingStatus, setSubmittingStatus] = useState(false);

    const refreshEvent = useCallback(async () => {
        const eventData = await getEventById(id);
        setEvent(eventData);
        return eventData;
    }, [id]);

    const refreshWorkspace = useCallback(async () => {
        try {
            setWorkspaceLoading(true);
            const nextWorkspace = await getEventWorkspace(id);
            setWorkspace({ ...emptyWorkspace, ...nextWorkspace });
            return nextWorkspace;
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to refresh the event workspace."
            });
            return null;
        } finally {
            setWorkspaceLoading(false);
        }
    }, [id]);

    useEffect(() => {
        let active = true;

        const loadEvent = async () => {
            try {
                setLoading(true);
                const eventData = await getEventById(id);
                if (!active) return;
                setEvent(eventData);

                const results = await Promise.allSettled([
                    getEventVendors(id),
                    getEventPayments(id),
                    getVendorsLookup(id),
                    getEventInvestorAssignments(id),
                    getInvestorsLookup(),
                    getEventWorkspace(id)
                ]);
                if (!active) return;

                const setters = [
                    (value) => setEventVendors(value || []),
                    (value) => setPayments(value || []),
                    (value) => setVendorsLookup(value || []),
                    (value) => setInvestorAssignments(value || []),
                    (value) => setInvestorsLookup(value || []),
                    (value) => setWorkspace({ ...emptyWorkspace, ...value })
                ];
                results.forEach((result, index) => {
                    if (result.status === "fulfilled") setters[index](result.value);
                });

                const failedSections = results.filter((result) => result.status === "rejected");
                if (failedSections.length) {
                    setAlert({
                        open: true,
                        title: "Some sections could not load",
                        message: failedSections.map((result) => result.reason?.message).filter(Boolean).join(" ") || "Refresh the event to try again."
                    });
                }
            } catch (error) {
                if (!active) return;
                setAlert({
                    open: true,
                    title: "Error",
                    message: error.message || "Unable to load the event details."
                });
            } finally {
                if (active) setLoading(false);
            }
        };

        loadEvent();
        return () => {
            active = false;
        };
    }, [id]);

    // Reusable refetch, called after a payment is created/updated/deleted
    const refreshPayments = useCallback(async () => {
        try {
            const [eventPayments, eventData] = await Promise.all([
                getEventPayments(id),
                getEventById(id)
            ]);
            setPayments(eventPayments || []);
            setEvent(eventData);
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to refresh payments."
            });
        }
    }, [id]);

    // Reusable refetch, called after any investor assignment change.
    // Also refreshes the investor lookup, since balances shift too.
    const refreshInvestorAssignments = useCallback(async () => {
        try {
            const [assignments, investorOptions] = await Promise.all([
                getEventInvestorAssignments(id),
                getInvestorsLookup()
            ]);
            setInvestorAssignments(assignments || []);
            setInvestorsLookup(investorOptions || []);
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to refresh investors."
            });
        }
    }, [id]);

    const handleRemoveVendor = async (assignmentId) => {
        if (!window.confirm("Remove this vendor from the event?")) return;

        try {
            await removeVendorFromEvent(assignmentId);
            setEventVendors((vendors) =>
                vendors.filter((vendor) => vendor.id !== assignmentId)
            );
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to remove the vendor."
            });
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Archive this event? Its history and financial records will be preserved.")) return;

        try {
            await deleteEvent(id);
            navigate("/Event");
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to archive the event."
            });
        }
    };

    const handleStatusUpdate = async (status, reason) => {
        try {
            setSubmittingStatus(true);
            const updatedEvent = await updateEventStatus(id, status, reason);
            setEvent(updatedEvent);
            setStatusDialogOpen(false);
            await refreshWorkspace();
            setAlert({
                open: true,
                title: "Success",
                message: `Event moved to ${status}.`
            });
        } finally {
            setSubmittingStatus(false);
        }
    };

    const handleExportSummary = () => {
        const report = {
            generated_at: new Date().toISOString(),
            event: {
                id: event.id,
                code: event.event_code,
                name: event.event_name,
                type: event.event_type,
                status: event.status,
                date: event.event_date,
                venue: event.venue_name,
                expected_guests: event.expected_guests,
                progress_percent: event.progress_percent
            },
            primary_customer: event.customer,
            financial_summary: {
                estimated_budget: event.estimated_budget,
                estimated_revenue: event.estimated_revenue,
                revenue_received: paymentsSummary.netReceived,
                refunds: paymentsSummary.refundTotal,
                total_expenses: paymentsSummary.totalExpense,
                profit_loss: paymentsSummary.netReceived - paymentsSummary.operatingExpense,
                customer_balance_due: paymentsSummary.balanceDue
            },
            quotations: workspace.quotations,
            customer_payments: payments,
            vendors: eventVendors,
            investors: investorAssignments,
            managers: workspace.managers,
            staff: workspace.staff,
            tasks: workspace.tasks,
            checklists: workspace.checklists,
            milestones: workspace.milestones,
            change_requests: workspace.changes,
            additional_services: workspace.services,
            detailed_expenses: workspace.expenses,
            feedback: workspace.feedback,
            status_history: workspace.statusHistory
        };
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `${event.event_code || "event"}-summary.json`;
        anchor.click();
        URL.revokeObjectURL(url);
    };

    // ---- Investor assignment handlers ----

    const openAssignDialog = () => {
        setAssignDialogMode("assign");
        setActiveAssignment(null);
        setAssignDialogOpen(true);
    };

    const openEditAssignmentDialog = (row) => {
        setAssignDialogMode("edit");
        setActiveAssignment({
            id: row.id,
            investor_id: row.investor_id,
            investment_amount: row.investment_amount,
            interest_rate: row.interest_rate,
            repayment_due_date: row.repayment_due_date || "",
            remarks: row.remarks || "",
            settlement_status: row.settlement_status
        });
        setAssignDialogOpen(true);
    };

    const closeAssignDialog = () => {
        if (submittingInvestor) return;
        setAssignDialogOpen(false);
    };

    const handleSaveAssignment = async (formValues) => {
        if (submittingInvestor) return; // Prevent duplicate submissions

        try {
            setSubmittingInvestor(true);

            if (assignDialogMode === "edit") {
                await updateEventInvestorAssignment(activeAssignment.id, formValues);
                setAlert({ open: true, title: "Success", message: "Assignment updated successfully." });
            } else {
                await assignInvestorToEvent({ ...formValues, event_id: id });
                setAlert({ open: true, title: "Success", message: "Investor assigned successfully." });
            }

            setAssignDialogOpen(false);
            await refreshInvestorAssignments();
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to save this assignment."
            });
        } finally {
            setSubmittingInvestor(false);
        }
    };

    const handleRemoveAssignment = async (row) => {
        if (!window.confirm(`Remove ${row.investor?.investor_name || "this investor"} from the event?`)) return;

        try {
            await removeEventInvestorAssignment(row);
            setAlert({ open: true, title: "Success", message: "Investor removed from event." });
            await refreshInvestorAssignments();
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to remove this investor."
            });
        }
    };

    const handleReturnPrincipal = async (amount) => {
        if (submittingInvestor) return;

        try {
            setSubmittingInvestor(true);
            await returnPrincipal(returnPrincipalTarget, amount);
            setAlert({ open: true, title: "Success", message: "Principal returned successfully." });
            setReturnPrincipalTarget(null);
            await refreshInvestorAssignments();
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to return principal."
            });
        } finally {
            setSubmittingInvestor(false);
        }
    };

    const handleRecordInterest = async (formValues) => {
        if (submittingInvestor) return;

        try {
            setSubmittingInvestor(true);
            await recordInterest({
                investor_id: recordInterestTarget.investor_id,
                event_id: id,
                ...formValues
            });
            setAlert({ open: true, title: "Success", message: "Interest recorded successfully." });
            setRecordInterestTarget(null);
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to record interest."
            });
        } finally {
            setSubmittingInvestor(false);
        }
    };

    // ---- Payment CRUD handlers ----

    const openAddPaymentDialog = () => {
        setPaymentDialogMode("add");
        setActivePayment(emptyPayment(id));
        setActivePaymentId(null);
        setPaymentDialogOpen(true);
    };

    const openEditPaymentDialog = (row) => {
        setPaymentDialogMode("edit");
        setActivePayment({
            payment_code: row.payment_code,
            event_id: row.event_id,
            payment_type: row.payment_type,
            payment_category: row.payment_category,
            payment_date: row.payment_date,
            amount: row.amount,
            payment_mode: row.payment_mode,
            reference_number: row.reference_number || "",
            vendor_id: row.vendor_id || "",
            remarks: row.remarks || ""
        });
        setActivePaymentId(row.id);
        setPaymentDialogOpen(true);
    };

    const openViewPaymentDialog = (row) => {
        setPaymentDialogMode("view");
        setActivePayment({
            payment_code: row.payment_code,
            event_id: row.event_id,
            payment_type: row.payment_type,
            payment_category: row.payment_category,
            payment_date: row.payment_date,
            amount: row.amount,
            payment_mode: row.payment_mode,
            reference_number: row.reference_number || "",
            vendor_id: row.vendor_id || "",
            remarks: row.remarks || ""
        });
        setActivePaymentId(row.id);
        setPaymentDialogOpen(true);
    };

    const closePaymentDialog = () => {
        if (submittingPayment) return;
        setPaymentDialogOpen(false);
    };

    const handleSavePayment = async () => {
        if (submittingPayment) return; // Prevent duplicate submissions

        try {
            setSubmittingPayment(true);
            let result;

            if (paymentDialogMode === "edit" && activePaymentId) {
                result = await updatePayment(activePaymentId, activePayment);

                setAlert({
                    open: true,
                    title: "Success",
                    message: result?.eventConfirmation?.changed
                        ? "Payment updated and the event was automatically confirmed."
                        : "Payment updated successfully."
                });
            } else {
                result = await createPayment(activePayment);

                setAlert({
                    open: true,
                    title: "Success",
                    message: result?.eventConfirmation?.changed
                        ? "Payment saved and the event was automatically confirmed."
                        : "Payment saved successfully."
                });
            }

            setPaymentDialogOpen(false);
            await refreshPayments();
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to save the payment."
            });
        } finally {
            setSubmittingPayment(false);
        }
    };

    const handleDeletePayment = async (row) => {
        const confirmDelete = window.confirm(
            `Reverse payment ${row.payment_code || ""}? The original audit record will be preserved.`
        );

        if (!confirmDelete) return;

        try {
            await deletePayment(row.id);

            setAlert({
                open: true,
                title: "Success",
                message: "Payment reversed successfully."
            });

            await refreshPayments();
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to reverse the payment."
            });
        }
    };

    const paymentsSummary = useMemo(
        () => calculateEventPaymentSummary(payments, event?.estimated_revenue),
        [payments, event?.estimated_revenue]
    );

    if (loading) {
        return <Loader />;
    }

    if (!event) {
        return (
            <Box sx={{ minHeight: "100vh", p: 3, bgcolor: "#FFF8F6" }}>
                <EmptyTab
                    title="Event not found"
                    message="The requested event is unavailable or could not be loaded."
                />
                <CommonAlert
                    {...alert}
                    onClose={() => setAlert({ open: false, title: "", message: "" })}
                />
            </Box>
        );
    }

    const totalAgreed = eventVendors.reduce(
        (sum, vendor) => sum + Number(vendor.agreed_amount || 0),
        0
    );
    const vendorPaidById = payments.reduce((totals, payment) => {
        if (!payment.vendor_id) return totals;
        const direction = payment.payment_type === "Expense" ? 1 : -1;
        totals[payment.vendor_id] = (totals[payment.vendor_id] || 0) + (direction * Number(payment.amount || 0));
        return totals;
    }, {});
    const totalPaid = Object.values(vendorPaidById).reduce((sum, amount) => sum + amount, 0);
    const totalPending = Math.max(totalAgreed - totalPaid, 0);
    const progress = Math.min(Math.max(Number(event.progress_percent || 0), 0), 100);
    const profit = paymentsSummary.netReceived - paymentsSummary.operatingExpense;

    const summaryMetrics = [
        {
            label: "Revenue",
            value: formatCurrency(paymentsSummary.netReceived),
            color: "green",
            icon: <TrendingUpIcon />
        },
        {
            label: "Expense",
            value: formatCurrency(paymentsSummary.totalExpense),
            color: "red",
            icon: <PaymentsIcon />
        },
        {
            label: "Profit / Loss",
            value: formatCurrency(profit),
            color: "blue",
            icon: <AccountBalanceWalletIcon />
        },
        {
            label: "Progress",
            value: `${progress}%`,
            color: "orange",
            icon: <EventIcon />
        }
    ];

    const vendorColumns = [
        {
            field: "vendor_name",
            headerName: "Vendor",
            flex: 1,
            minWidth: 190,
            valueGetter: (_, row) => row.vendor_name || row.vendors?.vendor_name || "-"
        },
        {
            field: "service_category",
            headerName: "Service",
            flex: 1,
            minWidth: 160,
            valueGetter: (_, row) =>
                row.service_category || row.vendors?.vendor_categories?.category_name || "-"
        },
        {
            field: "agreed_amount",
            headerName: "Agreed",
            width: 135,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "advance_paid",
            headerName: "Paid",
            width: 130,
            valueGetter: (_, row) => vendorPaidById[row.vendor_id] || 0,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "balance",
            headerName: "Pending",
            width: 135,
            valueGetter: (_, row) =>
                Math.max(Number(row.final_amount || row.agreed_amount || 0) - Number(vendorPaidById[row.vendor_id] || 0), 0),
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "assignment_status",
            headerName: "Status",
            width: 130,
            renderCell: (params) => (
                <Chip
                    size="small"
                    label={params.value || "Assigned"}
                    color={getStatusColor(params.value)}
                />
            )
        },
        {
            field: "actions",
            headerName: "",
            width: 64,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Tooltip title="Remove vendor">
                    <IconButton
                        color="error"
                        size="small"
                        aria-label="Remove vendor"
                        onClick={() => handleRemoveVendor(params.row.id)}
                    >
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            )
        }
    ];

    // Columns verified against the real `event_payments` schema.
    // There is no `status` column on this table, so it has been
    // replaced with real fields (payment_type, vendor) plus
    // row-level Add/Edit/Delete actions.
    const paymentColumns = [
        { field: "payment_code", headerName: "Payment code", width: 150 },
        {
            field: "payment_date",
            headerName: "Date",
            width: 130,
            valueFormatter: (value) => formatDate(value)
        },
        {
            field: "payment_type",
            headerName: "Type",
            width: 110,
            renderCell: (params) => (
                <Chip
                    size="small"
                    label={params.value}
                    color={params.value === "Income" ? "success" : "error"}
                    variant="outlined"
                />
            )
        },
        {
            field: "payment_category",
            headerName: "Category",
            flex: 1,
            minWidth: 140
        },
        { field: "payment_mode", headerName: "Mode", width: 140 },
        {
            field: "amount",
            headerName: "Amount",
            width: 140,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "reference_number",
            headerName: "Reference",
            width: 150,
            valueGetter: (value) => value || "-"
        },
        {
            field: "vendor",
            headerName: "Vendor",
            width: 150,
            valueGetter: (value) => value?.vendor_name || "-"
        },
        {
            field: "actions",
            headerName: "Actions",
            width: 140,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Stack direction="row" spacing={0.5}>
                    <Tooltip title="View">
                        <IconButton
                            size="small"
                            color="primary"
                            onClick={() => openViewPaymentDialog(params.row)}
                        >
                            <VisibilityIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                        <IconButton
                            size="small"
                            color="warning"
                            onClick={() => openEditPaymentDialog(params.row)}
                        >
                            <EditIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                        <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeletePayment(params.row)}
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            )
        }
    ];

    // Columns verified against the real `event_investors` schema.
    // `return_percentage` / `return_amount` do not exist as columns —
    // replaced with real fields (interest_rate, repaid_amount,
    // settlement_status) plus row-level actions.
    const investorColumns = [
        {
            field: "investor_name",
            headerName: "Investor",
            flex: 1,
            minWidth: 180,
            valueGetter: (_, row) => row.investor?.investor_name || "-"
        },
        {
            field: "investment_amount",
            headerName: "Investment",
            width: 150,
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
                <Chip
                    size="small"
                    label={params.value || "Pending"}
                    color={getStatusColor(params.value)}
                />
            )
        },
        {
            field: "actions",
            headerName: "Actions",
            width: 190,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Stack direction="row" spacing={0.5}>
                    <Tooltip title="Edit Assignment">
                        <IconButton
                            size="small"
                            color="warning"
                            onClick={() => openEditAssignmentDialog(params.row)}
                        >
                            <EditIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Record Interest">
                        <IconButton
                            size="small"
                            color="primary"
                            onClick={() => setRecordInterestTarget(params.row)}
                        >
                            <PercentIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Return Principal">
                        <IconButton
                            size="small"
                            color="success"
                            onClick={() => setReturnPrincipalTarget(params.row)}
                            disabled={Number(params.row.investment_amount || 0) <= Number(params.row.repaid_amount || 0)}
                        >
                            <CurrencyRupeeIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Remove">
                        <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleRemoveAssignment(params.row)}
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            )
        }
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
                            <EventIcon sx={{ fontSize: 40 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="h4" fontWeight={700}>
                                {event.event_name}
                            </Typography>
                            <Typography color="text.secondary">
                                {event.event_code || "Event code unavailable"}
                            </Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 1 }}>
                                <Chip
                                    size="small"
                                    label={event.status || "Planning"}
                                    color={getStatusColor(event.status)}
                                />
                                <Chip size="small" label={event.event_type || "Event"} color="primary" />
                            </Stack>
                        </Box>
                    </Stack>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} width={{ xs: "100%", md: "auto" }}>
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate("/Event")}
                            sx={{ minWidth: { xs: "100%", sm: 120 } }}
                        >
                            Back
                        </Button>
                        <Tooltip title={canEditEvent(event.status) ? "Edit event" : "Only Draft and Planning events can be edited"}>
                            <span>
                                <Button
                                    variant="contained"
                                    color="warning"
                                    startIcon={<EditIcon />}
                                    onClick={() => navigate(`/EditEvent/${event.id}`)}
                                    disabled={!canEditEvent(event.status)}
                                    sx={{ minWidth: { xs: "100%", sm: 140 } }}
                                >
                                    Edit
                                </Button>
                            </span>
                        </Tooltip>
                        {event.status !== "Closed" && (
                            <Button
                                variant="outlined"
                                startIcon={<AutorenewIcon />}
                                onClick={() => setStatusDialogOpen(true)}
                                sx={{ minWidth: { xs: "100%", sm: 150 } }}
                            >
                                Update Status
                            </Button>
                        )}
                        <Button
                            variant="outlined"
                            startIcon={<DownloadIcon />}
                            onClick={handleExportSummary}
                            sx={{ minWidth: { xs: "100%", sm: 150 } }}
                        >
                            Export Summary
                        </Button>
                        <Button
                            variant="contained"
                            color="error"
                            startIcon={<ArchiveIcon />}
                            onClick={handleDelete}
                            sx={{ minWidth: { xs: "100%", sm: 140 } }}
                        >
                            Archive
                        </Button>
                    </Stack>
                </Stack>

                <Divider sx={{ my: 3 }} />

                <Tabs
                    value={tabValue}
                    onChange={(_, value) => setTabValue(value)}
                    variant="scrollable"
                    scrollButtons="auto"
                    aria-label="Event details sections"
                    sx={{
                        "& .MuiTab-root": {
                            textTransform: "none",
                            fontWeight: 700
                        }
                    }}
                >
                    <Tab label="Overview" />
                    <Tab label={`Vendors (${eventVendors.length})`} />
                    <Tab label={`Payments (${payments.length})`} />
                    <Tab label={`Investors (${investorAssignments.length})`} />
                    <Tab label={`Quotations (${workspace.quotations.length})`} />
                    <Tab label="Planning" />
                    <Tab label={`Changes (${workspace.changes.length})`} />
                    <Tab label="Team & Customers" />
                    <Tab label={`Documents (${workspace.documents.length})`} />
                    <Tab label={`Notes (${workspace.notes.length})`} />
                </Tabs>
            </Paper>

            {tabValue === 0 && (
                <Stack spacing={3}>
                    <SummaryCard metrics={summaryMetrics} />
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", lg: "1.4fr 1fr" },
                            gap: 3
                        }}
                    >
                        <Paper sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
                            <Typography variant="h6" fontWeight={700}>
                                Event information
                            </Typography>
                            <Divider sx={{ my: 2.5 }} />
                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                                    gap: 3
                                }}
                            >
                                <InfoItem label="Event code" value={event.event_code} />
                                <InfoItem label="Event type" value={event.event_type} />
                                <InfoItem label="Primary customer" value={event.customer?.display_name} />
                                <InfoItem label="Customer phone" value={event.customer?.phone} />
                                <InfoItem label="Event date" value={formatDate(event.event_date)} />
                                <InfoItem label="Expected guests" value={event.expected_guests} />
                                <InfoItem label="Start time" value={formatTime(event.start_time)} />
                                <InfoItem label="End time" value={formatTime(event.end_time)} />
                            </Box>
                        </Paper>
                        <Paper sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
                            <Typography variant="h6" fontWeight={700}>
                                Event progress
                            </Typography>
                            <Typography color="text.secondary" variant="body2" sx={{ mt: 0.75 }}>
                                Track completion against the event plan.
                            </Typography>
                            <Stack direction="row" justifyContent="space-between" sx={{ mt: 3, mb: 1 }}>
                                <Typography fontWeight={700}>Overall progress</Typography>
                                <Typography fontWeight={800} color="primary">{progress}%</Typography>
                            </Stack>
                            <LinearProgress
                                variant="determinate"
                                value={progress}
                                sx={{ height: 10, borderRadius: 10 }}
                            />
                            <Divider sx={{ my: 3 }} />
                            <Stack spacing={2}>
                                <InfoItem label="Estimated budget" value={formatCurrency(event.estimated_budget)} />
                                <InfoItem label="Estimated revenue" value={formatCurrency(event.estimated_revenue)} />
                                <InfoItem label="Actual expense" value={formatCurrency(paymentsSummary.totalExpense)} />
                            </Stack>
                        </Paper>
                    </Box>
                    <Paper sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700}>
                            Venue details
                        </Typography>
                        <Divider sx={{ my: 2.5 }} />
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                                gap: 3
                            }}
                        >
                            <InfoItem label="Venue" value={event.venue_name} />
                            <InfoItem label="City" value={event.city} />
                            <InfoItem label="State" value={event.state} />
                            <Box sx={{ gridColumn: { xs: "auto", sm: "1 / -1" } }}>
                                <InfoItem label="Address" value={event.venue_address} />
                            </Box>
                        </Box>
                    </Paper>
                </Stack>
            )}

            {tabValue === 1 && (
                <Stack spacing={3}>
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                            gap: 2
                        }}
                    >
                        {[
                            ["Total agreed", formatCurrency(totalAgreed)],
                            ["Amount paid", formatCurrency(totalPaid)],
                            ["Amount pending", formatCurrency(totalPending)]
                        ].map(([label, value]) => (
                            <Paper key={label} variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
                                <Typography variant="body2" color="text.secondary">{label}</Typography>
                                <Typography variant="h6" fontWeight={800} sx={{ mt: 0.75 }}>{value}</Typography>
                            </Paper>
                        ))}
                    </Box>

                    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            justifyContent="space-between"
                            alignItems={{ xs: "flex-start", sm: "center" }}
                            spacing={2}
                            sx={{ mb: 3 }}
                        >
                            <Box>
                                <Typography variant="h6" fontWeight={700}>Assigned vendors</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    Manage the vendors and payment commitments for this event.
                                </Typography>
                            </Box>
                            <CommonButton
                                startIcon={<PersonAddAlt1Icon />}
                                onClick={() => navigate(`/events/${event.id}/vendors/add`)}
                                sx={{ minWidth: 160, ml: "auto", alignSelf: { xs: "flex-end", sm: "center" } }}
                            >
                                Assign Vendor
                            </CommonButton>
                        </Stack>

                        <DataGrid
                            autoHeight
                            rows={eventVendors}
                            columns={vendorColumns}
                            getRowId={(row) => row.id}
                            disableRowSelectionOnClick
                            pageSizeOptions={[10, 25, 50]}
                            initialState={{
                                pagination: {
                                    paginationModel: { pageSize: 10 }
                                }
                            }}
                            sx={{
                                borderRadius: 2,
                                "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" }
                            }}
                        />
                    </Paper>
                </Stack>
            )}

            {tabValue === 2 && (
                <Stack spacing={3}>
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" },
                            gap: 2
                        }}
                    >
                        {[
                            ["Net received", formatCurrency(paymentsSummary.netReceived)],
                            ["Refunded", formatCurrency(paymentsSummary.refundTotal)],
                            ["Total paid out", formatCurrency(paymentsSummary.totalExpense)],
                            ["Balance due", formatCurrency(paymentsSummary.balanceDue)]
                        ].map(([label, value]) => (
                            <Paper key={label} variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
                                <Typography variant="body2" color="text.secondary">{label}</Typography>
                                <Typography variant="h6" fontWeight={800} sx={{ mt: 0.75 }}>{value}</Typography>
                            </Paper>
                        ))}
                    </Box>

                    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            justifyContent="space-between"
                            alignItems={{ xs: "flex-start", sm: "center" }}
                            spacing={2}
                            sx={{ mb: 3 }}
                        >
                            <Box>
                                <Typography variant="h6" fontWeight={700}>Event payments</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    Track advances, balances, and refunds recorded for this event.
                                </Typography>
                            </Box>
                            <CommonButton
                                startIcon={<AddIcon />}
                                onClick={openAddPaymentDialog}
                                sx={{ minWidth: 160, ml: "auto", alignSelf: { xs: "flex-end", sm: "center" } }}
                            >
                                Add Payment
                            </CommonButton>
                        </Stack>

                        <DataGrid
                            autoHeight
                            rows={payments}
                            columns={paymentColumns}
                            getRowId={(row) => row.id}
                            disableRowSelectionOnClick
                            pageSizeOptions={[10, 25, 50]}
                            initialState={{
                                pagination: {
                                    paginationModel: { pageSize: 10 }
                                }
                            }}
                            sx={{
                                borderRadius: 2,
                                "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" }
                            }}
                        />
                    </Paper>
                </Stack>
            )}

            {tabValue === 3 && (
                <Stack spacing={3}>
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                            gap: 2
                        }}
                    >
                        {[
                            ["Total assigned", formatCurrency(investorAssignments.reduce((s, r) => s + Number(r.investment_amount || 0), 0))],
                            ["Principal returned", formatCurrency(investorAssignments.reduce((s, r) => s + Number(r.repaid_amount || 0), 0))],
                            ["Outstanding", formatCurrency(investorAssignments.reduce((s, r) => s + Math.max(Number(r.investment_amount || 0) - Number(r.repaid_amount || 0), 0), 0))]
                        ].map(([label, value]) => (
                            <Paper key={label} variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
                                <Typography variant="body2" color="text.secondary">{label}</Typography>
                                <Typography variant="h6" fontWeight={800} sx={{ mt: 0.75 }}>{value}</Typography>
                            </Paper>
                        ))}
                    </Box>

                    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            justifyContent="space-between"
                            alignItems={{ xs: "flex-start", sm: "center" }}
                            spacing={2}
                            sx={{ mb: 3 }}
                        >
                            <Box>
                                <Typography variant="h6" fontWeight={700}>Event investors</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    Investor commitments and returns for this event.
                                </Typography>
                            </Box>
                            <CommonButton
                                startIcon={<PersonAddAlt1Icon />}
                                onClick={openAssignDialog}
                                sx={{ minWidth: 160, ml: "auto", alignSelf: { xs: "flex-end", sm: "center" } }}
                            >
                                Assign Investor
                            </CommonButton>
                        </Stack>

                        <DataGrid
                            autoHeight
                            rows={investorAssignments}
                            columns={investorColumns}
                            getRowId={(row) => row.id}
                            disableRowSelectionOnClick
                            pageSizeOptions={[10, 25, 50]}
                            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                            sx={{ borderRadius: 2, "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" } }}
                        />
                    </Paper>
                </Stack>
            )}
            {tabValue === 4 && (
                <EventQuotations
                    event={event}
                    quotations={workspace.quotations}
                    error={workspace.errors.quotations}
                    onRefresh={refreshWorkspace}
                    onEventRefresh={refreshEvent}
                    onNotify={(title, message) => setAlert({ open: true, title, message })}
                />
            )}
            {tabValue === 5 && (
                <EventOperationsWorkspace
                    view="planning"
                    event={event}
                    workspace={workspace}
                    vendorOptions={vendorsLookup}
                    onRefresh={refreshWorkspace}
                    onNotify={(title, message) => setAlert({ open: true, title, message })}
                />
            )}
            {tabValue === 6 && (
                <EventOperationsWorkspace
                    view="changes"
                    event={event}
                    workspace={workspace}
                    vendorOptions={vendorsLookup}
                    onRefresh={refreshWorkspace}
                    onNotify={(title, message) => setAlert({ open: true, title, message })}
                />
            )}
            {tabValue === 7 && (
                <EventOperationsWorkspace
                    view="team"
                    event={event}
                    workspace={workspace}
                    vendorOptions={vendorsLookup}
                    onRefresh={refreshWorkspace}
                    onNotify={(title, message) => setAlert({ open: true, title, message })}
                />
            )}
            {tabValue === 8 && (
                <EventOperationsWorkspace
                    view="documents"
                    event={event}
                    workspace={workspace}
                    vendorOptions={vendorsLookup}
                    onRefresh={refreshWorkspace}
                    onNotify={(title, message) => setAlert({ open: true, title, message })}
                />
            )}
            {tabValue === 9 && (
                <EventOperationsWorkspace
                    view="notes"
                    event={event}
                    workspace={workspace}
                    vendorOptions={vendorsLookup}
                    onRefresh={refreshWorkspace}
                    onNotify={(title, message) => setAlert({ open: true, title, message })}
                />
            )}

            {workspaceLoading && <LinearProgress sx={{ mt: 2, borderRadius: 2 }} />}

            <PaymentFormDialog
                open={paymentDialogOpen}
                mode={paymentDialogMode}
                payment={activePayment}
                vendors={vendorsLookup}
                eventName={event.event_name}
                customerName={event.customer?.display_name}
                submitting={submittingPayment}
                onChange={setActivePayment}
                onClose={closePaymentDialog}
                onSave={handleSavePayment}
            />

            <AssignInvestorDialog
                open={assignDialogOpen}
                mode={assignDialogMode}
                assignment={activeAssignment}
                investors={investorsLookup}
                submitting={submittingInvestor}
                onClose={closeAssignDialog}
                onSave={handleSaveAssignment}
            />

            <ReturnPrincipalDialog
                open={!!returnPrincipalTarget}
                assignment={returnPrincipalTarget}
                submitting={submittingInvestor}
                onClose={() => (submittingInvestor ? null : setReturnPrincipalTarget(null))}
                onSave={handleReturnPrincipal}
            />

            <RecordInterestDialog
                open={!!recordInterestTarget}
                assignment={recordInterestTarget}
                submitting={submittingInvestor}
                onClose={() => (submittingInvestor ? null : setRecordInterestTarget(null))}
                onSave={handleRecordInterest}
            />

            <EventStatusDialog
                open={statusDialogOpen}
                currentStatus={event.status}
                submitting={submittingStatus}
                onClose={() => (submittingStatus ? null : setStatusDialogOpen(false))}
                onSave={handleStatusUpdate}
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

export default EventDetails;
