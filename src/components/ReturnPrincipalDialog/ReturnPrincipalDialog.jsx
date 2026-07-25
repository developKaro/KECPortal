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
import { formatCurrency } from "../../utils/format";

const ReturnPrincipalDialog = ({ open, assignment, submitting, onClose, onSave }) => {
    const [amount, setAmount] = useState("");
    const [error, setError] = useState("");

    const outstanding = assignment
        ? Number(assignment.investment_amount || 0) - Number(assignment.repaid_amount || 0)
        : 0;

    useEffect(() => {
        if (open) {
            setAmount("");
            setError("");
        }
    }, [open]);

    const handleSubmit = () => {
        const value = Number(amount);

        if (amount === "" || Number.isNaN(value) || value <= 0) {
            setError("Enter a valid amount.");
            return;
        }

        if (value > outstanding) {
            setError(`Cannot exceed outstanding principal of ${formatCurrency(outstanding)}.`);
            return;
        }

        onSave(value);
    };

    return (
        <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
            <DialogTitle>Return Principal</DialogTitle>
            <DialogContent dividers>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                    Outstanding principal for this assignment: <strong>{formatCurrency(outstanding)}</strong>
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            required
                            type="number"
                            label="Amount to Return"
                            value={amount}
                            onChange={(e) => { setAmount(e.target.value); setError(""); }}
                            error={!!error}
                            helperText={error}
                            slotProps={{ htmlInput: { min: 0, max: outstanding, step: "0.01" } }}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <CommonButton variant="outlined" onClick={onClose} disabled={submitting}>Cancel</CommonButton>
                <CommonButton variant="contained" onClick={handleSubmit} loading={submitting}>Confirm Return</CommonButton>
            </DialogActions>
        </Dialog>
    );
};

export default ReturnPrincipalDialog;
