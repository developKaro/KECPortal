import { useEffect, useState } from "react";
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Grid, TextField, Typography
} from "@mui/material";
import CommonButton from "../CommonButton/CommonButton";

const todayStr = () => new Date().toISOString().split("T")[0];

/**
 * Exit workflow: marks the employee Inactive and captures exit
 * details. No historical records (payroll, payments, performance,
 * documents) are touched or removed.
 */
const ExitStaffDialog = ({ open, pendingSalary, pendingIncentives, submitting, onClose, onSave }) => {
    const [form, setForm] = useState({ exit_date: todayStr(), exit_reason: "", final_settlement_amount: "" });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (open) {
            setForm({ exit_date: todayStr(), exit_reason: "", final_settlement_amount: "" });
            setErrors({});
        }
    }, [open]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const handleSubmit = () => {
        const validationErrors = {};
        if (!form.exit_date) validationErrors.exit_date = "Required.";
        if (form.final_settlement_amount !== "" &&
            (Number.isNaN(Number(form.final_settlement_amount)) || Number(form.final_settlement_amount) < 0)) {
            validationErrors.final_settlement_amount = "Enter a valid amount.";
        }
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) return;
        onSave(form);
    };

    return (
        <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
            <DialogTitle>Process Exit</DialogTitle>
            <DialogContent dividers>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                    This marks the employee Inactive. Pending salary and incentives remain visible in their history — nothing is deleted.
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth required type="date" label="Exit Date" name="exit_date"
                            value={form.exit_date} onChange={handleChange}
                            error={!!errors.exit_date} helperText={errors.exit_date}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth multiline rows={2} label="Exit Reason" name="exit_reason"
                            value={form.exit_reason} onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth type="number" label="Final Settlement Amount" name="final_settlement_amount"
                            value={form.final_settlement_amount} onChange={handleChange}
                            error={!!errors.final_settlement_amount} helperText={errors.final_settlement_amount}
                            slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <CommonButton variant="outlined" onClick={onClose} disabled={submitting}>Cancel</CommonButton>
                <CommonButton variant="contained" color="error" onClick={handleSubmit} loading={submitting}>Confirm Exit</CommonButton>
            </DialogActions>
        </Dialog>
    );
};

export default ExitStaffDialog;
