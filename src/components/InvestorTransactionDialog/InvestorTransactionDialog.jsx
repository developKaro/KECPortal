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

const INVESTMENT_TYPES = ["Cash", "Bank Transfer", "Cheque", "UPI", "Other"];
const WITHDRAWAL_TYPES = ["Partial", "Full"];

const CONFIG = {
    investment: {
        title: "Additional Investment",
        confirmLabel: "Save Investment",
        amountLabel: "Investment Amount"
    },
    withdraw_principal: {
        title: "Withdraw Principal",
        confirmLabel: "Confirm Withdrawal",
        amountLabel: "Withdrawal Amount"
    },
    withdraw_interest: {
        title: "Withdraw Interest",
        confirmLabel: "Confirm Withdrawal",
        amountLabel: "Withdrawal Amount"
    }
};

/**
 * Single reusable dialog for the three investor-level transaction
 * types on the Investor Details page. `limit` is the max the entered
 * amount may not exceed (available balance for investment has no
 * cap; principal withdrawal caps at available_balance; interest
 * withdrawal caps at pendingInterest) — validated here so the person
 * gets the same message shown in the summary cards.
 */
const InvestorTransactionDialog = ({ open, mode, limit, submitting, onClose, onSave }) => {
    const [amount, setAmount] = useState("");
    const [secondaryField, setSecondaryField] = useState(mode === "investment" ? "Cash" : "Partial");
    const [note, setNote] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (open) {
            setAmount("");
            setSecondaryField(mode === "investment" ? "Cash" : "Partial");
            setNote("");
            setError("");
        }
    }, [open, mode]);

    if (!mode) return null;

    const config = CONFIG[mode];

    const handleSubmit = () => {
        const value = Number(amount);

        if (amount === "" || Number.isNaN(value) || value <= 0) {
            setError("Enter a valid amount.");
            return;
        }

        if (mode !== "investment" && limit !== undefined && value > Number(limit)) {
            setError(`Cannot exceed ${formatCurrency(limit)}.`);
            return;
        }

        if (mode === "investment") {
            onSave({ amount: value, investment_type: secondaryField, remarks: note });
        } else if (mode === "withdraw_principal") {
            onSave({ amount: value, withdrawal_type: secondaryField, reason: note });
        } else {
            onSave({ amount: value, remarks: note });
        }
    };

    return (
        <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
            <DialogTitle>{config.title}</DialogTitle>
            <DialogContent dividers>
                {mode !== "investment" && limit !== undefined && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                        Available for withdrawal: <strong>{formatCurrency(limit)}</strong>
                    </Typography>
                )}
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            required
                            type="number"
                            label={config.amountLabel}
                            value={amount}
                            onChange={(e) => { setAmount(e.target.value); setError(""); }}
                            error={!!error}
                            helperText={error}
                            slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                        />
                    </Grid>

                    {mode === "investment" && (
                        <Grid item xs={12}>
                            <TextField
                                select
                                fullWidth
                                label="Investment Type"
                                value={secondaryField}
                                onChange={(e) => setSecondaryField(e.target.value)}
                            >
                                {INVESTMENT_TYPES.map((type) => (
                                    <MenuItem key={type} value={type}>{type}</MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                    )}

                    {mode === "withdraw_principal" && (
                        <Grid item xs={12}>
                            <TextField
                                select
                                fullWidth
                                label="Withdrawal Type"
                                value={secondaryField}
                                onChange={(e) => setSecondaryField(e.target.value)}
                            >
                                {WITHDRAWAL_TYPES.map((type) => (
                                    <MenuItem key={type} value={type}>{type}</MenuItem>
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
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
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
