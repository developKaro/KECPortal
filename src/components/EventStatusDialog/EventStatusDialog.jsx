import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Stack,
    TextField,
    Typography
} from "@mui/material";

import CommonButton from "../CommonButton/CommonButton";

const NEXT_STATUSES = {
    Draft: ["Planning", "Cancelled"],
    Planning: ["Cancelled"],
    "Quotation Shared": ["Planning", "Cancelled"],
    Confirmed: ["In Progress", "Cancelled"],
    "In Progress": ["Completed", "Cancelled"],
    Completed: ["Closed"],
    Cancelled: ["Closed"],
    Closed: []
};

const EventStatusDialog = ({ open, currentStatus, submitting, onClose, onSave }) => {
    const options = useMemo(() => NEXT_STATUSES[currentStatus] || [], [currentStatus]);
    const [status, setStatus] = useState("");
    const [reason, setReason] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (open) {
            setStatus(options[0] || "");
            setReason("");
            setError("");
        }
    }, [open, options]);

    const handleSave = async () => {
        if (!status) {
            setError("No lifecycle action is available for this event.");
            return;
        }
        if (status === "Cancelled" && !reason.trim()) {
            setError("A cancellation reason is required.");
            return;
        }

        try {
            setError("");
            await onSave(status, reason.trim());
        } catch (saveError) {
            setError(saveError.message || "Unable to update the event status.");
        }
    };

    return (
        <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Update event lifecycle</DialogTitle>
            <DialogContent dividers>
                <Stack spacing={2.25}>
                    {error && <Alert severity="error">{error}</Alert>}
                    <Typography color="text.secondary">
                        Current status: <strong>{currentStatus}</strong>. Confirmation remains automatic after quotation approval and the minimum advance.
                    </Typography>
                    <TextField
                        select
                        fullWidth
                        label="Next status"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        disabled={!options.length}
                    >
                        {options.map((option) => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        required={status === "Cancelled"}
                        label={status === "Cancelled" ? "Cancellation reason" : "Change reason / notes"}
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                    />
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <CommonButton variant="outlined" onClick={onClose} disabled={submitting}>Cancel</CommonButton>
                <CommonButton onClick={handleSave} loading={submitting} disabled={!options.length}>Update Status</CommonButton>
            </DialogActions>
        </Dialog>
    );
};

export default EventStatusDialog;
