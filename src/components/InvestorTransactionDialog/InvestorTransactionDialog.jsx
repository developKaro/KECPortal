import { useEffect, useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Grid,
    TextField,
    MenuItem,
    Typography
} from "@mui/material";

import CommonButton from "../CommonButton/CommonButton";
import { formatCurrency } from "../../utils/format";
import {
    CASH_INVESTMENT_TYPES,
    MIN_INVESTMENT_AMOUNT,
    WITHDRAWAL_TYPES
} from "../../services/investorService";

const todayString = () => new Date().toISOString().split("T")[0];

const CONFIG = {
    investment: {
        title: "Additional Investment",
        confirmLabel: "Save Investment"
    },
    withdraw_principal: {
        title: "Request Principal Withdrawal",
        confirmLabel: "Submit Request"
    },
    withdraw_interest: {
        title: "Withdraw Interest",
        confirmLabel: "Confirm Withdrawal"
    },
    inventory: {
        title: "Add Inventory Investment",
        confirmLabel: "Save Inventory"
    }
};

const initialForm = () => ({
    amount: "",
    investment_type: "Cash",
    investment_date: todayString(),
    withdrawal_type: "Partial",
    notice_period_days: "30",
    reference_number: "",
    item_name: "",
    item_description: "",
    quantity: "1",
    estimated_value: "",
    agreed_return_value: "",
    remarks: ""
});

export const validateInvestorTransaction = ({ mode, form, limit }) => {
    const errors = {};

    if (mode === "inventory") {
        const quantity = Number(form.quantity);
        const estimatedValue = Number(form.estimated_value);
        const agreedReturn = form.agreed_return_value === "" ? 0 : Number(form.agreed_return_value);

        if (!form.item_name?.trim()) errors.item_name = "Item name is required.";
        if (!Number.isFinite(quantity) || quantity <= 0) errors.quantity = "Enter a positive quantity.";
        if (!Number.isFinite(estimatedValue) || estimatedValue < MIN_INVESTMENT_AMOUNT) {
            errors.estimated_value = "Minimum investment value is ₹1,00,000.";
        }
        if (!Number.isFinite(agreedReturn) || agreedReturn < 0) {
            errors.agreed_return_value = "Enter zero or a positive value.";
        }

        return errors;
    }

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        errors.amount = "Enter a positive amount.";
    } else if (mode === "investment" && amount < MIN_INVESTMENT_AMOUNT) {
        errors.amount = "Minimum investment amount is ₹1,00,000.";
    } else if (mode !== "investment" && limit !== undefined && amount > Number(limit)) {
        errors.amount = `Cannot exceed ${formatCurrency(limit)}.`;
    }

    if (mode === "investment" && !CASH_INVESTMENT_TYPES.includes(form.investment_type)) {
        errors.investment_type = "Select a valid investment type.";
    }

    if (mode === "withdraw_principal") {
        if (!WITHDRAWAL_TYPES.includes(form.withdrawal_type)) {
            errors.withdrawal_type = "Select a valid withdrawal type.";
        }
        if (form.withdrawal_type === "Full" && amount !== Number(limit)) {
            errors.amount = "A full request must equal the available balance.";
        }
        if (form.withdrawal_type !== "Emergency" && !["30", "45"].includes(String(form.notice_period_days))) {
            errors.notice_period_days = "Select a 30 or 45 day planning period.";
        }
    }

    return errors;
};

const InvestorTransactionDialog = ({ open, mode, limit, submitting, onClose, onSave }) => {
    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (open) {
            setForm(initialForm());
            setErrors({});
        }
    }, [open, mode]);

    if (!mode) return null;

    const config = CONFIG[mode];

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => {
            const next = { ...previous, [name]: value };

            if (name === "withdrawal_type") {
                if (value === "Full" && limit !== undefined) next.amount = String(limit);
                next.notice_period_days = value === "Emergency" ? "0" : "30";
            }

            return next;
        });
        if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }));
    };

    const handleSubmit = () => {
        const validationErrors = validateInvestorTransaction({ mode, form, limit });
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length) return;

        if (mode === "investment") {
            onSave({
                amount: Number(form.amount),
                investment_type: form.investment_type,
                investment_date: form.investment_date,
                remarks: form.remarks
            });
        } else if (mode === "withdraw_principal") {
            onSave({
                amount: Number(form.amount),
                withdrawal_type: form.withdrawal_type,
                notice_period_days: Number(form.notice_period_days),
                reason: form.remarks
            });
        } else if (mode === "withdraw_interest") {
            onSave({
                amount: Number(form.amount),
                reference_number: form.reference_number,
                remarks: form.remarks
            });
        } else {
            onSave({
                item_name: form.item_name,
                item_description: form.item_description,
                quantity: Number(form.quantity),
                estimated_value: Number(form.estimated_value),
                agreed_return_value: form.agreed_return_value === "" ? 0 : Number(form.agreed_return_value),
                remarks: form.remarks
            });
        }
    };

    return (
        <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
            <DialogTitle>{config.title}</DialogTitle>
            <DialogContent dividers>
                {mode !== "investment" && mode !== "inventory" && limit !== undefined && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                        Available for withdrawal: <strong>{formatCurrency(limit)}</strong>
                    </Typography>
                )}

                <Grid container spacing={2}>
                    {mode !== "inventory" && (
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                required
                                type="number"
                                label={mode === "investment" ? "Investment Amount" : "Withdrawal Amount"}
                                name="amount"
                                value={form.amount}
                                onChange={handleChange}
                                error={!!errors.amount}
                                helperText={errors.amount || (mode === "investment" ? "Minimum ₹1,00,000." : undefined)}
                                slotProps={{ htmlInput: { min: mode === "investment" ? MIN_INVESTMENT_AMOUNT : 0, step: "0.01" } }}
                            />
                        </Grid>
                    )}

                    {mode === "investment" && (
                        <>
                            <Grid item xs={12}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Investment Type"
                                    name="investment_type"
                                    value={form.investment_type}
                                    onChange={handleChange}
                                    error={!!errors.investment_type}
                                    helperText={errors.investment_type}
                                >
                                    {CASH_INVESTMENT_TYPES.map((type) => (
                                        <MenuItem key={type} value={type}>{type}</MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    required
                                    type="date"
                                    label="Investment Date"
                                    name="investment_date"
                                    value={form.investment_date}
                                    onChange={handleChange}
                                    slotProps={{ inputLabel: { shrink: true } }}
                                />
                            </Grid>
                        </>
                    )}

                    {mode === "withdraw_principal" && (
                        <>
                            <Grid item xs={12}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Withdrawal Type"
                                    name="withdrawal_type"
                                    value={form.withdrawal_type}
                                    onChange={handleChange}
                                    error={!!errors.withdrawal_type}
                                    helperText={errors.withdrawal_type}
                                >
                                    {WITHDRAWAL_TYPES.map((type) => (
                                        <MenuItem key={type} value={type}>{type}</MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            {form.withdrawal_type !== "Emergency" && (
                                <Grid item xs={12}>
                                    <TextField
                                        select
                                        fullWidth
                                        label="Planning Period"
                                        name="notice_period_days"
                                        value={form.notice_period_days}
                                        onChange={handleChange}
                                        error={!!errors.notice_period_days}
                                        helperText={errors.notice_period_days}
                                    >
                                        <MenuItem value="30">Standard — 30 days</MenuItem>
                                        <MenuItem value="45">Preferred — 45 days</MenuItem>
                                    </TextField>
                                </Grid>
                            )}
                        </>
                    )}

                    {mode === "withdraw_interest" && (
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Reference Number"
                                name="reference_number"
                                value={form.reference_number}
                                onChange={handleChange}
                            />
                        </Grid>
                    )}

                    {mode === "inventory" && (
                        <>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    required
                                    label="Item Name"
                                    name="item_name"
                                    value={form.item_name}
                                    onChange={handleChange}
                                    error={!!errors.item_name}
                                    helperText={errors.item_name}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={2}
                                    label="Item Description"
                                    name="item_description"
                                    value={form.item_description}
                                    onChange={handleChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    required
                                    type="number"
                                    label="Quantity"
                                    name="quantity"
                                    value={form.quantity}
                                    onChange={handleChange}
                                    error={!!errors.quantity}
                                    helperText={errors.quantity}
                                    slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={8}>
                                <TextField
                                    fullWidth
                                    required
                                    type="number"
                                    label="Estimated Value"
                                    name="estimated_value"
                                    value={form.estimated_value}
                                    onChange={handleChange}
                                    error={!!errors.estimated_value}
                                    helperText={errors.estimated_value || "Minimum ₹1,00,000."}
                                    slotProps={{ htmlInput: { min: MIN_INVESTMENT_AMOUNT, step: "0.01" } }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Agreed Return Value"
                                    name="agreed_return_value"
                                    value={form.agreed_return_value}
                                    onChange={handleChange}
                                    error={!!errors.agreed_return_value}
                                    helperText={errors.agreed_return_value}
                                    slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                                />
                            </Grid>
                        </>
                    )}

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            multiline
                            rows={2}
                            label="Notes"
                            name="remarks"
                            value={form.remarks}
                            onChange={handleChange}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <CommonButton variant="outlined" onClick={onClose} disabled={submitting}>Cancel</CommonButton>
                <CommonButton variant="contained" onClick={handleSubmit} loading={submitting}>{config.confirmLabel}</CommonButton>
            </DialogActions>
        </Dialog>
    );
};

export default InvestorTransactionDialog;
