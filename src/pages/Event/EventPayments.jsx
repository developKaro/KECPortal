import { useEffect, useMemo, useState, useCallback } from "react";

import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Stack,
    TextField,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Divider,
    IconButton,
    Tooltip,
    Chip
} from "@mui/material";

import { DataGrid, GridToolbar } from "@mui/x-data-grid";

import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import Loader from "../../components/Loader/Loader";
import CommonAlert from "../../components/CommonAlert/CommonAlert";
import CommonButton from "../../components/CommonButton/CommonButton";
import { primaryButtonStyle } from "../../style/buttonStyles";

import {
    getEventPayments,
    createPayment,
    updatePayment,
    deletePayment,
    getVendorsLookup
} from "../../services/paymentService";

import { generatePaymentCode } from "../../utils/paymentCode";
import { formatCurrency, formatDate } from "../../utils/format";

const PAYMENT_TYPES = ["Income", "Expense"];

const PAYMENT_CATEGORIES = [
    "Advance",
    "Partial",
    "Balance",
    "Full",
    "Refund",
    "Other"
];

const PAYMENT_MODES = [
    "Cash",
    "UPI",
    "Bank Transfer",
    "Credit Card",
    "Debit Card",
    "Cheque",
    "Online",
    "Other"
];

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

/**
 * Add / Edit / View Payment Dialog
 * Only fields that map to real `event_payments` columns are submitted.
 * "Event" and "Customer" are shown as read-only context, not stored on
 * the payment row itself (event is implied by the current Event Details page).
 */
const PaymentFormDialog = ({
    open,
    mode, // "add" | "edit" | "view"
    payment,
    vendors,
    eventName,
    customerName,
    submitting,
    onChange,
    onClose,
    onSave
}) => {

    const [errors, setErrors] = useState({});

    const isViewMode = mode === "view";

    const validate = () => {

        const validationErrors = {};

        if (!payment.payment_type) {
            validationErrors.payment_type = "Payment Type is required.";
        }

        if (!payment.payment_category) {
            validationErrors.payment_category = "Payment Category is required.";
        }

        if (!payment.payment_date) {
            validationErrors.payment_date = "Payment Date is required.";
        } else if (Number.isNaN(new Date(payment.payment_date).getTime())) {
            validationErrors.payment_date = "Enter a valid date.";
        }

        if (payment.amount === "" || payment.amount === null || payment.amount === undefined) {
            validationErrors.amount = "Amount is required.";
        } else if (Number.isNaN(Number(payment.amount)) || Number(payment.amount) <= 0) {
            validationErrors.amount = "Amount must be a positive number.";
        }

        if (!payment.payment_mode) {
            validationErrors.payment_mode = "Payment Method is required.";
        }

        if (payment.payment_type === "Expense" && !payment.vendor_id) {
            validationErrors.vendor_id = "Vendor is required for expense payments.";
        }

        setErrors(validationErrors);

        return Object.keys(validationErrors).length === 0;

    };

    const handleFieldChange = (event) => {

        const { name, value } = event.target;

        onChange({
            ...payment,
            [name]: value,
            // Clear vendor when switching away from Expense
            ...(name === "payment_type" && value !== "Expense"
                ? { vendor_id: "" }
                : {})
        });

    };

    const handleSubmit = () => {

        if (!validate()) {
            return;
        }

        onSave();

    };

    return (

        <Dialog
            open={open}
            onClose={submitting ? undefined : onClose}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle>
                {mode === "add" && "Add Payment"}
                {mode === "edit" && "Edit Payment"}
                {mode === "view" && "Payment Details"}
            </DialogTitle>

            <DialogContent dividers>

                <Grid container spacing={2.5} sx={{ mt: 0.5 }}>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Payment ID"
                            value={payment.payment_code || ""}
                            InputProps={{ readOnly: true }}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Event"
                            value={eventName || ""}
                            InputProps={{ readOnly: true }}
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Customer"
                            value={customerName || "-"}
                            InputProps={{ readOnly: true }}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            select
                            fullWidth
                            required
                            label="Payment Type"
                            name="payment_type"
                            value={payment.payment_type}
                            onChange={handleFieldChange}
                            error={!!errors.payment_type}
                            helperText={errors.payment_type}
                            InputProps={{ readOnly: isViewMode }}
                            disabled={isViewMode}
                        >
                            {PAYMENT_TYPES.map((type) => (
                                <MenuItem key={type} value={type}>
                                    {type}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            select
                            fullWidth
                            required
                            label="Payment Category"
                            name="payment_category"
                            value={payment.payment_category}
                            onChange={handleFieldChange}
                            error={!!errors.payment_category}
                            helperText={errors.payment_category}
                            disabled={isViewMode}
                        >
                            {PAYMENT_CATEGORIES.map((category) => (
                                <MenuItem key={category} value={category}>
                                    {category}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    {payment.payment_type === "Expense" && (
                        <Grid item xs={12}>
                            <TextField
                                select
                                fullWidth
                                required
                                label="Vendor"
                                name="vendor_id"
                                value={payment.vendor_id || ""}
                                onChange={handleFieldChange}
                                error={!!errors.vendor_id}
                                helperText={errors.vendor_id}
                                disabled={isViewMode}
                            >
                                {vendors.map((vendor) => (
                                    <MenuItem key={vendor.id} value={vendor.id}>
                                        {vendor.vendor_name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                    )}

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            required
                            type="date"
                            label="Payment Date"
                            name="payment_date"
                            value={payment.payment_date || ""}
                            onChange={handleFieldChange}
                            error={!!errors.payment_date}
                            helperText={errors.payment_date}
                            disabled={isViewMode}
                            slotProps={{
                                inputLabel: { shrink: true }
                            }}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            required
                            type="number"
                            label="Amount"
                            name="amount"
                            value={payment.amount}
                            onChange={handleFieldChange}
                            error={!!errors.amount}
                            helperText={errors.amount}
                            disabled={isViewMode}
                            slotProps={{
                                htmlInput: { min: 0, step: "0.01" }
                            }}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            select
                            fullWidth
                            required
                            label="Payment Method"
                            name="payment_mode"
                            value={payment.payment_mode}
                            onChange={handleFieldChange}
                            error={!!errors.payment_mode}
                            helperText={errors.payment_mode}
                            disabled={isViewMode}
                        >
                            {PAYMENT_MODES.map((modeOption) => (
                                <MenuItem key={modeOption} value={modeOption}>
                                    {modeOption}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Transaction Reference"
                            name="reference_number"
                            value={payment.reference_number || ""}
                            onChange={handleFieldChange}
                            disabled={isViewMode}
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Notes"
                            name="remarks"
                            value={payment.remarks || ""}
                            onChange={handleFieldChange}
                            disabled={isViewMode}
                        />
                    </Grid>

                </Grid>

            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>

                <CommonButton
                    variant="outlined"
                    onClick={onClose}
                    disabled={submitting}
                >
                    {isViewMode ? "Close" : "Cancel"}
                </CommonButton>

                {!isViewMode && (
                    <CommonButton
                        variant="contained"
                        sx={primaryButtonStyle}
                        onClick={handleSubmit}
                        loading={submitting}
                    >
                        {mode === "edit" ? "Update Payment" : "Save Payment"}
                    </CommonButton>
                )}

            </DialogActions>

        </Dialog>

    );

};

const statusChipColor = (type) => (type === "Income" ? "success" : "error");

const EventPayments = ({ eventId, event }) => {

    const [payments, setPayments] = useState([]);

    const [vendors, setVendors] = useState([]);

    const [loading, setLoading] = useState(true);

    const [submitting, setSubmitting] = useState(false);

    const [dialogOpen, setDialogOpen] = useState(false);

    const [dialogMode, setDialogMode] = useState("add");

    const [activePayment, setActivePayment] = useState(emptyPayment(eventId));

    const [activePaymentId, setActivePaymentId] = useState(null);

    const [alert, setAlert] = useState({
        open: false,
        title: "",
        message: ""
    });

    const loadPayments = useCallback(async () => {

        try {

            setLoading(true);

            const data = await getEventPayments(eventId);

            setPayments(data || []);

        } catch (error) {

            setAlert({
                open: true,
                title: "Error",
                message: error.message
            });

        } finally {

            setLoading(false);

        }

    }, [eventId]);

    const loadVendors = useCallback(async () => {

        try {

            const data = await getVendorsLookup();

            setVendors(data || []);

        } catch (error) {

            // Non-blocking: vendor dropdown simply stays empty on failure
            console.error("Failed to load vendors:", error.message);

        }

    }, []);

    useEffect(() => {

        loadPayments();
        loadVendors();

    }, [loadPayments, loadVendors]);

    const summary = useMemo(() => {

        const totalIncome = payments
            .filter((p) => p.payment_type === "Income")
            .reduce((sum, p) => sum + Number(p.amount || 0), 0);

        const totalExpense = payments
            .filter((p) => p.payment_type === "Expense")
            .reduce((sum, p) => sum + Number(p.amount || 0), 0);

        const expectedRevenue = Number(event?.estimated_revenue || 0);

        const balanceDue = expectedRevenue - totalIncome;

        return { totalIncome, totalExpense, balanceDue };

    }, [payments, event]);

    const openAddDialog = () => {

        setDialogMode("add");
        setActivePayment(emptyPayment(eventId));
        setActivePaymentId(null);
        setDialogOpen(true);

    };

    const openEditDialog = (row) => {

        setDialogMode("edit");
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
        setDialogOpen(true);

    };

    const openViewDialog = (row) => {

        setDialogMode("view");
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
        setDialogOpen(true);

    };

    const closeDialog = () => {

        if (submitting) {
            return;
        }

        setDialogOpen(false);

    };

    const handleSave = async () => {

        if (submitting) {
            return; // Prevent duplicate submissions
        }

        try {

            setSubmitting(true);

            if (dialogMode === "edit" && activePaymentId) {

                await updatePayment(activePaymentId, activePayment);

                setAlert({
                    open: true,
                    title: "Success",
                    message: "Payment updated successfully."
                });

            } else {

                await createPayment(activePayment);

                setAlert({
                    open: true,
                    title: "Success",
                    message: "Payment saved successfully."
                });

            }

            setDialogOpen(false);

            loadPayments();

        } catch (error) {

            setAlert({
                open: true,
                title: "Error",
                message: error.message
            });

        } finally {

            setSubmitting(false);

        }

    };

    const handleDelete = async (row) => {

        const confirmDelete = window.confirm(
            `Are you sure you want to delete payment ${row.payment_code || ""}?`
        );

        if (!confirmDelete) {
            return;
        }

        try {

            setLoading(true);

            await deletePayment(row.id);

            setAlert({
                open: true,
                title: "Success",
                message: "Payment deleted successfully."
            });

            loadPayments();

        } catch (error) {

            setAlert({
                open: true,
                title: "Error",
                message: error.message
            });

            setLoading(false);

        }

    };

    const columns = [
        {
            field: "payment_code",
            headerName: "Payment ID",
            width: 160
        },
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
                    color={statusChipColor(params.value)}
                    variant="outlined"
                />
            )
        },
        {
            field: "payment_category",
            headerName: "Category",
            width: 130
        },
        {
            field: "amount",
            headerName: "Amount",
            width: 150,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "payment_mode",
            headerName: "Method",
            width: 140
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
            width: 150,
            sortable: false,
            renderCell: (params) => (
                <>
                    <Tooltip title="View">
                        <IconButton
                            color="primary"
                            onClick={() => openViewDialog(params.row)}
                        >
                            <VisibilityIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Edit">
                        <IconButton
                            color="warning"
                            onClick={() => openEditDialog(params.row)}
                        >
                            <EditIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Delete">
                        <IconButton
                            color="error"
                            onClick={() => handleDelete(params.row)}
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </>
            )
        }
    ];

    return (

        <Box>

            <Grid container spacing={2.5} mb={3}>

                <Grid item xs={12} md={4}>
                    <Card variant="outlined">
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">
                                Total Received
                            </Typography>
                            <Typography variant="h6" fontWeight={700} color="success.main">
                                {formatCurrency(summary.totalIncome)}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card variant="outlined">
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">
                                Total Paid Out
                            </Typography>
                            <Typography variant="h6" fontWeight={700} color="error.main">
                                {formatCurrency(summary.totalExpense)}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card variant="outlined">
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">
                                Balance Due (vs Estimated Revenue)
                            </Typography>
                            <Typography variant="h6" fontWeight={700}>
                                {formatCurrency(summary.balanceDue)}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

            </Grid>

            <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
            >

                <Typography variant="h6">
                    Payments
                </Typography>

                <Stack direction="row" spacing={1.5}>

                    <CommonButton
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={loadPayments}
                        disabled={loading}
                    >
                        Refresh
                    </CommonButton>

                    <CommonButton
                        variant="contained"
                        startIcon={<AddIcon />}
                        sx={primaryButtonStyle}
                        onClick={openAddDialog}
                        disabled={loading}
                    >
                        Add Payment
                    </CommonButton>

                </Stack>

            </Stack>

            <Divider sx={{ mb: 2 }} />

            {loading ? (

                <Loader />

            ) : (

                <DataGrid
                    rows={payments}
                    columns={columns}
                    getRowId={(row) => row.id}
                    autoHeight
                    pageSizeOptions={[10, 20, 50]}
                    initialState={{
                        pagination: {
                            paginationModel: { pageSize: 10 }
                        }
                    }}
                    slots={{ toolbar: GridToolbar }}
                    sx={{
                        borderRadius: 3,
                        "& .MuiDataGrid-columnHeaders": {
                            background: "#241B2F",
                            fontWeight: "bold"
                        },
                        "& .MuiDataGrid-row:hover": {
                            background: "#FFF3F5"
                        }
                    }}
                />

            )}

            <PaymentFormDialog
                open={dialogOpen}
                mode={dialogMode}
                payment={activePayment}
                vendors={vendors}
                eventName={event?.event_name}
                customerName={event?.customer?.display_name}
                submitting={submitting}
                onChange={setActivePayment}
                onClose={closeDialog}
                onSave={handleSave}
            />

            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() =>
                    setAlert({ open: false, title: "", message: "" })
                }
            />

        </Box>

    );

};

export default EventPayments;
