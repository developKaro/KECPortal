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

const SETTLEMENT_STATUSES = ["Active", "Completed", "Closed"];

const emptyAssignment = {
    investor_id: "",
    investment_amount: "",
    interest_rate: "",
    repayment_due_date: "",
    remarks: "",
    settlement_status: "Active"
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
            setForm(assignmentData || emptyAssignment);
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
        const validationErrors = {};

        if (!isEdit && !form.investor_id) {
            validationErrors.investor_id = "Select an investor.";
        }

        if (!isEdit) {
            if (form.investment_amount === "" || Number.isNaN(Number(form.investment_amount)) || Number(form.investment_amount) <= 0) {
                validationErrors.investment_amount = "Enter a valid investment amount.";
            } else if (selectedInvestor && Number(form.investment_amount) > Number(selectedInvestor.available_balance || 0)) {
                validationErrors.investment_amount = `Exceeds available balance (${formatCurrency(selectedInvestor.available_balance)}).`;
            }
        }

        if (form.interest_rate !== "" && (Number.isNaN(Number(form.interest_rate)) || Number(form.interest_rate) < 0)) {
            validationErrors.interest_rate = "Enter a valid interest rate.";
        }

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
                            slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Interest Percentage"
                            name="interest_rate"
                            value={form.interest_rate}
                            onChange={handleChange}
                            error={!!errors.interest_rate}
                            helperText={errors.interest_rate}
                            slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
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
                                onChange={handleChange}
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
                                To change the invested amount, use "Return Principal" on this assignment instead —
                                it keeps the investor's balances accurate.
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
