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
import { MAX_INTEREST_RATE, MIN_INTEREST_RATE } from "../../services/investorService";

const SETTLEMENT_STATUSES = ["Pending", "Partial", "Partially Settled", "Settled", "Completed", "Cancelled"];

const emptyAssignment = {
    investor_id: "",
    investment_amount: "",
    interest_rate: "",
    repayment_due_date: "",
    remarks: "",
    settlement_status: "Pending"
};

export const validateInvestorAssignment = ({ form, isEdit, selectedInvestor }) => {
    const validationErrors = {};

    if (!isEdit && !form.investor_id) {
        validationErrors.investor_id = "Select an investor.";
    }

    if (!isEdit) {
        const amount = Number(form.investment_amount);

        if (!Number.isFinite(amount) || amount <= 0) {
            validationErrors.investment_amount = "Enter a positive investment amount.";
        } else if (selectedInvestor && amount > Number(selectedInvestor.available_balance || 0)) {
            validationErrors.investment_amount = `Exceeds available balance (${formatCurrency(selectedInvestor.available_balance)}).`;
        }
    }

    const rate = Number(form.interest_rate);

    if (!Number.isFinite(rate) || rate < MIN_INTEREST_RATE || rate > MAX_INTEREST_RATE) {
        validationErrors.interest_rate = "Interest rate must be between 1% and 5%.";
    }

    return validationErrors;
};

/**
 * Assign Investor / Edit Assignment dialog, used from the Event
 * Details "Investors" tab. In edit mode the investor and amount are
 * locked (amount changes must go through Return Principal instead, to
 * keep balances consistent) — only terms (rate, due date, status,
 * remarks) are editable.
 */
const AssignInvestorDialog = ({
    open,
    mode, // "assign" | "edit"
    assignment: assignmentData,
    investors,
    submitting,
    onClose,
    onSave
}) => {
    const [form, setForm] = useState(emptyAssignment);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (open) {
            setForm({ ...emptyAssignment, ...(assignmentData || {}) });
            setErrors({});
        }
    }, [open, assignmentData]);

    const isEdit = mode === "edit";

    const selectedInvestor = investors.find((inv) => inv.id === form.investor_id);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const validate = () => {
        const validationErrors = validateInvestorAssignment({ form, isEdit, selectedInvestor });

        setErrors(validationErrors);
        return Object.keys(validationErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;
        onSave(form);
    };

    return (
        <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth>
            <DialogTitle>{isEdit ? "Edit Investor Assignment" : "Assign Investor"}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
                    <Grid item xs={12}>
                        <TextField
                            select
                            fullWidth
                            required
                            label="Investor"
                            name="investor_id"
                            value={form.investor_id}
                            onChange={handleChange}
                            error={!!errors.investor_id}
                            helperText={errors.investor_id}
                            disabled={isEdit}
                        >
                            {investors.map((investor) => (
                                <MenuItem key={investor.id} value={investor.id}>
                                    {investor.investor_name} — Available: {formatCurrency(investor.available_balance)}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            required
                            type="number"
                            label="Investment Amount"
                            name="investment_amount"
                            value={form.investment_amount}
                            onChange={handleChange}
                            error={!!errors.investment_amount}
                            helperText={errors.investment_amount}
                            disabled={isEdit}
                            slotProps={{ htmlInput: { min: 0.01, step: "0.01" } }}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            required
                            type="number"
                            label="Interest Percentage"
                            name="interest_rate"
                            value={form.interest_rate}
                            onChange={handleChange}
                            error={!!errors.interest_rate}
                            helperText={errors.interest_rate}
                            slotProps={{ htmlInput: { min: MIN_INTEREST_RATE, max: MAX_INTEREST_RATE, step: "0.01" } }}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            type="date"
                            label="Expected Return Date"
                            name="repayment_due_date"
                            value={form.repayment_due_date || ""}
                            onChange={handleChange}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    </Grid>

                    {isEdit && (
                        <Grid item xs={12} md={6}>
                            <TextField
                                select
                                fullWidth
                                label="Status"
                                name="settlement_status"
                                value={form.settlement_status}
                                disabled
                            >
                                {SETTLEMENT_STATUSES.map((status) => (
                                    <MenuItem key={status} value={status}>{status}</MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                    )}

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            multiline
                            rows={2}
                            label="Notes"
                            name="remarks"
                            value={form.remarks || ""}
                            onChange={handleChange}
                        />
                    </Grid>

                    {isEdit && (
                        <Grid item xs={12}>
                            <Typography variant="caption" color="text.secondary">
                                Assignment status is derived from principal returns and cancellation actions.
                                Update only the interest rate, expected return date, or notes here.
                            </Typography>
                        </Grid>
                    )}
                </Grid>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <CommonButton variant="outlined" onClick={onClose} disabled={submitting}>
                    Cancel
                </CommonButton>
                <CommonButton variant="contained" onClick={handleSubmit} loading={submitting}>
                    {isEdit ? "Update Assignment" : "Assign Investor"}
                </CommonButton>
            </DialogActions>
        </Dialog>
    );
};

export default AssignInvestorDialog;
