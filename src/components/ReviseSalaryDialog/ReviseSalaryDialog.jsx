import { useEffect, useState } from "react";
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Grid, TextField, Typography
} from "@mui/material";
import CommonButton from "../CommonButton/CommonButton";
import { formatCurrency } from "../../utils/format";

const todayStr = () => new Date().toISOString().split("T")[0];

const ReviseSalaryDialog = ({ open, currentSalary, submitting, onClose, onSave }) => {
    const [form, setForm] = useState({ new_salary: "", effective_date: todayStr(), reason: "" });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (open) {
            setForm({ new_salary: "", effective_date: todayStr(), reason: "" });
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
        if (form.new_salary === "" || Number.isNaN(Number(form.new_salary)) || Number(form.new_salary) <= 0) {
            validationErrors.new_salary = "Enter a valid salary amount.";
        }
        if (!form.effective_date) validationErrors.effective_date = "Required.";
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) return;
        onSave(form);
    };

    return (
        <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
            <DialogTitle>Revise Salary</DialogTitle>
            <DialogContent dividers>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                    Current salary: <strong>{formatCurrency(currentSalary)}</strong>. This creates a new history entry — the previous salary is never overwritten.
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth required type="number" label="New Salary" name="new_salary"
                            value={form.new_salary} onChange={handleChange}
                            error={!!errors.new_salary} helperText={errors.new_salary}
                            slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth required type="date" label="Effective Date" name="effective_date"
                            value={form.effective_date} onChange={handleChange}
                            error={!!errors.effective_date} helperText={errors.effective_date}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth multiline rows={2} label="Reason for Revision" name="reason"
                            value={form.reason} onChange={handleChange}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <CommonButton variant="outlined" onClick={onClose} disabled={submitting}>Cancel</CommonButton>
                <CommonButton variant="contained" onClick={handleSubmit} loading={submitting}>Save Revision</CommonButton>
            </DialogActions>
        </Dialog>
    );
};

export default ReviseSalaryDialog;
