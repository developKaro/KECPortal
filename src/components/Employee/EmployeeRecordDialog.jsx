import { useEffect, useMemo, useState } from "react";
import {
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    MenuItem,
    Stack,
    TextField,
    Typography
} from "@mui/material";

const isoDate = () => new Date().toISOString().slice(0, 10);

export const defaultEmployeeRecordForm = (type, employee) => {
    if (type === "salary") {
        return {
            previous_salary: employee?.current_salary ?? 0,
            new_salary: "",
            effective_date: isoDate(),
            reason: ""
        };
    }

    if (type === "assignment") {
        return {
            event_id: "",
            assignment_type: "Staff",
            role: "",
            assigned_date: isoDate(),
            status: "Assigned",
            hours_worked: "",
            attendance_status: "Pending",
            performance_rating: "",
            incentive_eligible: true,
            incentive_rate: "",
            incentive_amount: "",
            payment_amount: "",
            payment_status: "Pending",
            notes: ""
        };
    }

    if (type === "payment") {
        return {
            assignment_id: "",
            event_id: "",
            payment_date: isoDate(),
            pay_period_from: "",
            pay_period_to: "",
            amount: "",
            payment_type: "Salary",
            payment_method: "Bank Transfer",
            reference_number: "",
            payment_status: "Paid",
            notes: ""
        };
    }

    if (type === "incentive") {
        return {
            assignment_id: "",
            event_id: "",
            incentive_type: "Staff",
            period_month: new Date().getMonth() + 1,
            period_year: new Date().getFullYear(),
            base_amount: "",
            rate: "",
            amount: "",
            status: "Pending",
            eligible_at: isoDate(),
            notes: ""
        };
    }

    if (type === "document") {
        return {
            document_type: "Other",
            file: null
        };
    }

    return {
        exit_date: isoDate(),
        exit_reason: "",
        final_settlement_amount: "",
        pending_salary: employee?.pending_salary ?? "",
        pending_incentives: employee?.pending_incentives ?? ""
    };
};

const dialogTitle = {
    salary: "Record Salary Revision",
    assignment: "Assign Event",
    payment: "Record Employee Payment",
    incentive: "Record Incentive",
    document: "Upload Employee Document",
    exit: "Employee Exit & Final Settlement"
};

const validate = (type, form) => {
    const errors = {};

    if (type === "salary") {
        if (!(Number(form.new_salary) >= 0)) errors.new_salary = "Enter a valid salary.";
        if (!form.effective_date) errors.effective_date = "Effective date is required.";
        if (!form.reason?.trim()) errors.reason = "Revision reason is required.";
    }
    if (type === "assignment") {
        if (!form.event_id) errors.event_id = "Event is required.";
        if (!form.role?.trim()) errors.role = "Role is required.";
        if (!form.assigned_date) errors.assigned_date = "Assigned date is required.";
        if (form.performance_rating && (
            Number(form.performance_rating) < 1 ||
            Number(form.performance_rating) > 5
        )) errors.performance_rating = "Rating must be between 1 and 5.";
    }
    if (type === "payment") {
        if (!(Number(form.amount) > 0)) errors.amount = "Payment amount must be greater than zero.";
        if (!form.payment_date) errors.payment_date = "Payment date is required.";
    }
    if (type === "incentive") {
        if (!(Number(form.amount) > 0)) errors.amount = "Incentive amount must be greater than zero.";
        if (!form.eligible_at) errors.eligible_at = "Eligibility date is required.";
    }
    if (type === "document" && !form.file) errors.file = "Choose a file to upload.";
    if (type === "exit") {
        if (!form.exit_date) errors.exit_date = "Exit date is required.";
        if (!form.exit_reason?.trim()) errors.exit_reason = "Exit reason is required.";
    }

    return errors;
};

const Fields = ({ children }) => (
    <Box
        sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
            gap: 2,
            mt: 1
        }}
    >
        {children}
    </Box>
);

const EmployeeRecordDialog = ({
    open,
    type,
    employee,
    events = [],
    assignments = [],
    saving = false,
    onClose,
    onSave
}) => {
    const [form, setForm] = useState(() => defaultEmployeeRecordForm(type, employee));
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (!open) return;
        setForm(defaultEmployeeRecordForm(type, employee));
        setErrors({});
    }, [employee, open, type]);

    const update = (field) => (event) => {
        const value = event.target.type === "checkbox"
            ? event.target.checked
            : event.target.value;
        setForm((current) => ({ ...current, [field]: value }));
        setErrors((current) => ({ ...current, [field]: "" }));
    };

    const selectedAssignment = useMemo(
        () => assignments.find((assignment) => assignment.id === form.assignment_id),
        [assignments, form.assignment_id]
    );

    useEffect(() => {
        if (!selectedAssignment?.event_id) return;
        setForm((current) => (
            current.event_id === selectedAssignment.event_id
                ? current
                : { ...current, event_id: selectedAssignment.event_id }
        ));
    }, [selectedAssignment]);

    const submit = (event) => {
        event.preventDefault();
        const nextErrors = validate(type, form);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;
        onSave(form);
    };

    if (!type) return null;

    return (
        <Dialog
            open={open}
            onClose={saving ? undefined : onClose}
            maxWidth={["assignment", "payment", "incentive"].includes(type) ? "md" : "sm"}
            fullWidth
            component="form"
            onSubmit={submit}
        >
            <DialogTitle>{dialogTitle[type]}</DialogTitle>
            <DialogContent dividers>
                {type === "salary" ? (
                    <>
                        <Typography variant="body2" color="text.secondary">
                            Existing salary records are never overwritten. This creates a dated revision.
                        </Typography>
                        <Fields>
                            <TextField
                                label="Previous Salary"
                                value={form.previous_salary}
                                disabled
                            />
                            <TextField
                                required
                                autoFocus
                                label="New Salary"
                                type="number"
                                value={form.new_salary}
                                onChange={update("new_salary")}
                                error={Boolean(errors.new_salary)}
                                helperText={errors.new_salary}
                                inputProps={{ min: 0, step: "0.01" }}
                            />
                            <TextField
                                required
                                label="Effective Date"
                                type="date"
                                value={form.effective_date}
                                onChange={update("effective_date")}
                                error={Boolean(errors.effective_date)}
                                helperText={errors.effective_date}
                                InputLabelProps={{ shrink: true }}
                            />
                            <TextField
                                required
                                label="Reason"
                                value={form.reason}
                                onChange={update("reason")}
                                error={Boolean(errors.reason)}
                                helperText={errors.reason}
                                multiline
                                minRows={2}
                            />
                        </Fields>
                    </>
                ) : null}

                {type === "assignment" ? (
                    <Fields>
                        <TextField
                            required
                            select
                            label="Event"
                            value={form.event_id}
                            onChange={update("event_id")}
                            error={Boolean(errors.event_id)}
                            helperText={errors.event_id}
                        >
                            {events.map((event) => (
                                <MenuItem key={event.id} value={event.id}>
                                    {event.event_name || event.event_code} · {event.event_date}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Assignment Type"
                            value={form.assignment_type}
                            onChange={update("assignment_type")}
                        >
                            <MenuItem value="Manager">Event Manager</MenuItem>
                            <MenuItem value="Staff">Supporting Staff</MenuItem>
                        </TextField>
                        <TextField
                            required
                            label="Event Role"
                            value={form.role}
                            onChange={update("role")}
                            error={Boolean(errors.role)}
                            helperText={errors.role}
                        />
                        <TextField
                            required
                            label="Assigned Date"
                            type="date"
                            value={form.assigned_date}
                            onChange={update("assigned_date")}
                            error={Boolean(errors.assigned_date)}
                            helperText={errors.assigned_date}
                            InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                            select
                            label="Assignment Status"
                            value={form.status}
                            onChange={update("status")}
                        >
                            {["Assigned", "In Progress", "Completed", "Relieved", "Cancelled"].map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Hours Worked"
                            type="number"
                            value={form.hours_worked}
                            onChange={update("hours_worked")}
                            inputProps={{ min: 0, step: "0.5" }}
                        />
                        <TextField
                            select
                            label="Attendance"
                            value={form.attendance_status}
                            onChange={update("attendance_status")}
                        >
                            {["Pending", "Present", "Absent", "Partial"].map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Performance Rating"
                            type="number"
                            value={form.performance_rating}
                            onChange={update("performance_rating")}
                            error={Boolean(errors.performance_rating)}
                            helperText={errors.performance_rating}
                            inputProps={{ min: 1, max: 5, step: "0.1" }}
                        />
                        <FormControlLabel
                            control={(
                                <Checkbox
                                    checked={Boolean(form.incentive_eligible)}
                                    onChange={update("incentive_eligible")}
                                />
                            )}
                            label="Eligible for incentive"
                        />
                        <TextField
                            label="Incentive Rate (%)"
                            type="number"
                            value={form.incentive_rate}
                            onChange={update("incentive_rate")}
                            disabled={!form.incentive_eligible}
                            inputProps={{ min: 0, step: "0.01" }}
                        />
                        <TextField
                            label="Incentive Amount"
                            type="number"
                            value={form.incentive_amount}
                            onChange={update("incentive_amount")}
                            disabled={!form.incentive_eligible}
                            inputProps={{ min: 0, step: "0.01" }}
                        />
                        <TextField
                            label="Agreed Payment"
                            type="number"
                            value={form.payment_amount}
                            onChange={update("payment_amount")}
                            inputProps={{ min: 0, step: "0.01" }}
                        />
                        <TextField
                            select
                            label="Payment Status"
                            value={form.payment_status}
                            onChange={update("payment_status")}
                        >
                            {["Pending", "Partially Paid", "Paid"].map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Notes"
                            value={form.notes}
                            onChange={update("notes")}
                            multiline
                            minRows={2}
                            sx={{ gridColumn: { sm: "1 / -1" } }}
                        />
                    </Fields>
                ) : null}

                {type === "payment" ? (
                    <Fields>
                        <TextField
                            select
                            label="Related Assignment"
                            value={form.assignment_id}
                            onChange={update("assignment_id")}
                        >
                            <MenuItem value="">No assignment</MenuItem>
                            {assignments.map((assignment) => (
                                <MenuItem key={assignment.id} value={assignment.id}>
                                    {assignment.event?.event_name || "Event"} · {assignment.role}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Related Event"
                            value={form.event_id}
                            onChange={update("event_id")}
                        >
                            <MenuItem value="">No event</MenuItem>
                            {events.map((event) => (
                                <MenuItem key={event.id} value={event.id}>
                                    {event.event_name || event.event_code}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            required
                            label="Payment Date"
                            type="date"
                            value={form.payment_date}
                            onChange={update("payment_date")}
                            error={Boolean(errors.payment_date)}
                            helperText={errors.payment_date}
                            InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                            required
                            label="Amount"
                            type="number"
                            value={form.amount}
                            onChange={update("amount")}
                            error={Boolean(errors.amount)}
                            helperText={errors.amount}
                            inputProps={{ min: 0.01, step: "0.01" }}
                        />
                        <TextField
                            select
                            label="Payment Type"
                            value={form.payment_type}
                            onChange={update("payment_type")}
                        >
                            {["Salary", "Incentive", "Event Payment", "Settlement", "Reimbursement"].map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Payment Method"
                            value={form.payment_method}
                            onChange={update("payment_method")}
                        >
                            {["Bank Transfer", "UPI", "Cash", "Cheque", "Card"].map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Pay Period From"
                            type="date"
                            value={form.pay_period_from}
                            onChange={update("pay_period_from")}
                            InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                            label="Pay Period To"
                            type="date"
                            value={form.pay_period_to}
                            onChange={update("pay_period_to")}
                            InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                            label="Reference Number"
                            value={form.reference_number}
                            onChange={update("reference_number")}
                        />
                        <TextField
                            select
                            label="Payment Status"
                            value={form.payment_status}
                            onChange={update("payment_status")}
                        >
                            {["Pending", "Processing", "Paid", "Failed", "Cancelled"].map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Notes"
                            value={form.notes}
                            onChange={update("notes")}
                            multiline
                            minRows={2}
                            sx={{ gridColumn: { sm: "1 / -1" } }}
                        />
                    </Fields>
                ) : null}

                {type === "incentive" ? (
                    <Fields>
                        <TextField
                            select
                            label="Related Assignment"
                            value={form.assignment_id}
                            onChange={update("assignment_id")}
                        >
                            <MenuItem value="">No assignment</MenuItem>
                            {assignments.map((assignment) => (
                                <MenuItem key={assignment.id} value={assignment.id}>
                                    {assignment.event?.event_name || "Event"} · {assignment.role}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Related Event"
                            value={form.event_id}
                            onChange={update("event_id")}
                        >
                            <MenuItem value="">No event</MenuItem>
                            {events.map((event) => (
                                <MenuItem key={event.id} value={event.id}>
                                    {event.event_name || event.event_code}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Incentive Type"
                            value={form.incentive_type}
                            onChange={update("incentive_type")}
                        >
                            {["Manager", "Staff", "Monthly", "Yearly"].map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <Stack direction="row" spacing={1}>
                            <TextField
                                label="Month"
                                type="number"
                                fullWidth
                                value={form.period_month}
                                onChange={update("period_month")}
                                inputProps={{ min: 1, max: 12 }}
                            />
                            <TextField
                                label="Year"
                                type="number"
                                fullWidth
                                value={form.period_year}
                                onChange={update("period_year")}
                            />
                        </Stack>
                        <TextField
                            label="Base Amount"
                            type="number"
                            value={form.base_amount}
                            onChange={update("base_amount")}
                            inputProps={{ min: 0, step: "0.01" }}
                        />
                        <TextField
                            label="Rate (%)"
                            type="number"
                            value={form.rate}
                            onChange={update("rate")}
                            inputProps={{ min: 0, step: "0.01" }}
                        />
                        <TextField
                            required
                            label="Incentive Amount"
                            type="number"
                            value={form.amount}
                            onChange={update("amount")}
                            error={Boolean(errors.amount)}
                            helperText={errors.amount}
                            inputProps={{ min: 0.01, step: "0.01" }}
                        />
                        <TextField
                            select
                            label="Status"
                            value={form.status}
                            onChange={update("status")}
                        >
                            {["Pending", "Approved", "Paid", "Rejected"].map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            required
                            label="Eligible Date"
                            type="date"
                            value={form.eligible_at}
                            onChange={update("eligible_at")}
                            error={Boolean(errors.eligible_at)}
                            helperText={errors.eligible_at}
                            InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                            label="Notes"
                            value={form.notes}
                            onChange={update("notes")}
                            multiline
                            minRows={2}
                            sx={{ gridColumn: { sm: "1 / -1" } }}
                        />
                    </Fields>
                ) : null}

                {type === "document" ? (
                    <Fields>
                        <TextField
                            select
                            label="Document Type"
                            value={form.document_type}
                            onChange={update("document_type")}
                        >
                            {["Photo", "Aadhaar", "PAN", "Resume", "Offer Letter", "Bank Proof", "Other"].map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <Button
                            variant="outlined"
                            component="label"
                            sx={{ minHeight: 56, justifyContent: "flex-start" }}
                            color={errors.file ? "error" : "primary"}
                        >
                            {form.file?.name || "Choose Private File"}
                            <input
                                hidden
                                type="file"
                                accept=".pdf,.doc,.docx,image/*"
                                onChange={(event) => {
                                    const file = event.target.files?.[0] || null;
                                    setForm((current) => ({ ...current, file }));
                                    setErrors((current) => ({ ...current, file: "" }));
                                }}
                            />
                        </Button>
                        {errors.file ? (
                            <Typography variant="caption" color="error" sx={{ gridColumn: { sm: "1 / -1" } }}>
                                {errors.file}
                            </Typography>
                        ) : null}
                    </Fields>
                ) : null}

                {type === "exit" ? (
                    <>
                        <Typography variant="body2" color="text.secondary">
                            This preserves the complete employee, assignment, payroll, incentive, and document history.
                        </Typography>
                        <Fields>
                            <TextField
                                required
                                label="Exit Date"
                                type="date"
                                value={form.exit_date}
                                onChange={update("exit_date")}
                                error={Boolean(errors.exit_date)}
                                helperText={errors.exit_date}
                                InputLabelProps={{ shrink: true }}
                            />
                            <TextField
                                required
                                label="Exit Reason"
                                value={form.exit_reason}
                                onChange={update("exit_reason")}
                                error={Boolean(errors.exit_reason)}
                                helperText={errors.exit_reason}
                            />
                            <TextField
                                label="Final Settlement Amount"
                                type="number"
                                value={form.final_settlement_amount}
                                onChange={update("final_settlement_amount")}
                                inputProps={{ min: 0, step: "0.01" }}
                            />
                            <TextField
                                label="Pending Salary"
                                type="number"
                                value={form.pending_salary}
                                onChange={update("pending_salary")}
                                inputProps={{ min: 0, step: "0.01" }}
                            />
                            <TextField
                                label="Pending Incentives"
                                type="number"
                                value={form.pending_incentives}
                                onChange={update("pending_incentives")}
                                inputProps={{ min: 0, step: "0.01" }}
                            />
                        </Fields>
                    </>
                ) : null}
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose} disabled={saving}>Cancel</Button>
                <Button type="submit" variant="contained" disabled={saving} color={type === "exit" ? "warning" : "primary"}>
                    {saving ? "Saving..." : type === "document" ? "Upload" : "Save"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EmployeeRecordDialog;
