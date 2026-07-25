import { useEffect, useState } from "react";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Grid,
    TextField,
    MenuItem
} from "@mui/material";

import CommonButton from "../CommonButton/CommonButton";

const PAYMENT_TYPES = ["Income", "Expense"];

const INCOME_CATEGORIES = [
    "Advance",
    "Partial",
    "Balance",
    "Full",
    "Other"
];

const EXPENSE_CATEGORIES = [
    "Vendor",
    "Petrol",
    "Labour",
    "Food",
    "Accommodation",
    "Transport",
    "Porter",
    "Refund",
    "Miscellaneous",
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

/**
 * Add / Edit / View dialog for an event payment.
 * Only fields that map to real `event_payments` columns are submitted:
 * payment_type, payment_category, payment_date, amount, payment_mode,
 * reference_number, vendor_id, remarks.
 * "Event" and "Customer" are shown read-only for context only.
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

    useEffect(() => {
        if (open) setErrors({});
    }, [open, mode]);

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

        if (
            payment.payment_type === "Expense" &&
            payment.payment_category === "Vendor" &&
            !payment.vendor_id
        ) {
            validationErrors.vendor_id = "Vendor is required for vendor payments.";
        }

        setErrors(validationErrors);

        return Object.keys(validationErrors).length === 0;

    };

    const handleFieldChange = (event) => {

        const { name, value } = event.target;

        const nextPayment = {
            ...payment,
            [name]: value,
            ...(name === "payment_type" && value !== "Expense"
                ? { vendor_id: "", payment_category: "Advance" }
                : {}),
            ...(name === "payment_type" && value === "Expense"
                ? { payment_category: "Vendor" }
                : {}),
            ...(name === "payment_category" && value === "Refund"
                ? { payment_type: "Expense", vendor_id: "" }
                : {})
        };

        onChange(nextPayment);

    };

    const handleSubmit = () => {

        if (!validate()) {
            return;
        }

        onSave();

    };

    const availableCategories = payment.payment_type === "Expense"
        ? EXPENSE_CATEGORIES
        : INCOME_CATEGORIES;
    const displayedCategories = payment.payment_category && !availableCategories.includes(payment.payment_category)
        ? [...availableCategories, payment.payment_category]
        : availableCategories;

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
                            value={payment.payment_code || "(auto-generated)"}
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
                            {displayedCategories.map((category) => (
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
                                required={payment.payment_category === "Vendor"}
                                label={payment.payment_category === "Vendor" ? "Vendor" : "Vendor (optional)"}
                                name="vendor_id"
                                value={payment.vendor_id || ""}
                                onChange={handleFieldChange}
                                error={!!errors.vendor_id}
                                helperText={errors.vendor_id}
                                disabled={isViewMode}
                            >
                                <MenuItem value="">No vendor</MenuItem>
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

export default PaymentFormDialog;
