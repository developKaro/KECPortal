import { useEffect, useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Grid,
    TextField,
    Typography
} from "@mui/material";

import CommonButton from "../CommonButton/CommonButton";

const todayStr = () => new Date().toISOString().split("T")[0];

const daysBetween = (from, to) => {
    if (!from || !to) return 0;
    const ms = new Date(to) - new Date(from);
    return Math.max(Math.round(ms / (1000 * 60 * 60 * 24)), 0);
};

/**
 * Records an accrued-interest entry for an event assignment.
 * Suggests a simple-interest amount (principal * rate% * days/365),
 * always editable before saving.
 */
const RecordInterestDialog = ({ open, assignment, submitting, onClose, onSave }) => {
    const [form, setForm] = useState({
        interest_period_from: "",
        interest_period_to: todayStr(),
        interest_amount: "",
        remarks: ""
    });
    const [errors, setErrors] = useState({});
    const [amountTouched, setAmountTouched] = useState(false);

    useEffect(() => {
        if (open && assignment) {
            const from = assignment.created_at?.split("T")[0] || todayStr();
            const to = todayStr();
            const days = daysBetween(from, to);
            const suggested = (
                Number(assignment.investment_amount || 0) *
                (Number(assignment.interest_rate || 0) / 100) *
                (days / 365)
            ).toFixed(2);

            setForm({
                interest_period_from: from,
                interest_period_to: to,
                interest_amount: suggested,
                remarks: ""
            });
            setAmountTouched(false);
            setErrors({});
        }
    }, [open, assignment]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        if (name === "interest_amount") setAmountTouched(true);

        setForm((prev) => {
            const next = { ...prev, [name]: value };

            // Auto-recalculate the suggested amount when the period changes,
            // unless the user has already typed a custom amount.
            if ((name === "interest_period_from" || name === "interest_period_to") && !amountTouched && assignment) {
                const days = daysBetween(next.interest_period_from, next.interest_period_to);
                next.interest_amount = (
                    Number(assignment.investment_amount || 0) *
                    (Number(assignment.interest_rate || 0) / 100) *
                    (days / 365)
                ).toFixed(2);
            }

            return next;
        });

        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const validate = () => {
        const validationErrors = {};

        if (!form.interest_period_from) validationErrors.interest_period_from = "Required.";
        if (!form.interest_period_to) validationErrors.interest_period_to = "Required.";

        if (form.interest_period_from && form.interest_period_to &&
            new Date(form.interest_period_from) > new Date(form.interest_period_to)) {
            validationErrors.interest_period_to = "Must be on/after the start date.";
        }

        if (form.interest_amount === "" || Number.isNaN(Number(form.interest_amount)) || Number(form.interest_amount) <= 0) {
            validationErrors.interest_amount = "Enter a valid interest amount.";
        }

        setErrors(validationErrors);
        return Object.keys(validationErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;
        onSave(form);
    };

    return (
        <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
            <DialogTitle>Record Interest</DialogTitle>
            <DialogContent dividers>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                    Suggested amount uses simple interest ({assignment?.interest_rate || 0}% p.a.) for the selected period — edit if needed.
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            required
                            type="date"
                            label="Period From"
                            name="interest_period_from"
                            value={form.interest_period_from}
                            onChange={handleChange}
                            error={!!errors.interest_period_from}
                            helperText={errors.interest_period_from}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            required
                            type="date"
                            label="Period To"
                            name="interest_period_to"
                            value={form.interest_period_to}
                            onChange={handleChange}
                            error={!!errors.interest_period_to}
                            helperText={errors.interest_period_to}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            required
                            type="number"
                            label="Interest Amount"
                            name="interest_amount"
                            value={form.interest_amount}
                            onChange={handleChange}
                            error={!!errors.interest_amount}
                            helperText={errors.interest_amount}
                            slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                        />
                    </Grid>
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
                <CommonButton variant="contained" onClick={handleSubmit} loading={submitting}>Save Interest</CommonButton>
            </DialogActions>
        </Dialog>
    );
};

export default RecordInterestDialog;
