import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    Link,
    MenuItem,
    Stack,
    TextField,
    Typography
} from "@mui/material";
import AttachFileIcon from "@mui/icons-material/AttachFile";

import CommonButton from "../CommonButton/CommonButton";
import { formatCurrency } from "../../utils/format";

const PAYMENT_MODES = ["Cash", "Bank Transfer", "Cheque", "Card", "UPI", "Other"];
const PAYMENT_STATUSES = ["Pending", "Partially Paid", "Paid", "Cancelled"];
const EXPENSE_STATUSES = ["Draft", "Submitted", "Approved", "Rejected", "Paid"];
const APPROVAL_STATUSES = ["Pending", "Approved", "Rejected"];

const blankExpense = {
    event_id: "",
    customer_id: "",
    employee_id: "",
    vendor_id: "",
    investor_id: "",
    category_id: "",
    expense_date: new Date().toISOString().split("T")[0],
    description: "",
    amount: "",
    tax_amount: 0,
    paid_amount: 0,
    payment_mode: "",
    payment_status: "Pending",
    expense_status: "Draft",
    approval_status: "Pending",
    rejected_reason: "",
    remarks: ""
};

const lookupLabel = (item, codeField, nameField) => [item[codeField], item[nameField]].filter(Boolean).join(" · ");

const ExpenseFormDialog = ({
    open,
    mode = "add",
    expense,
    lookups,
    submitting = false,
    submitError = "",
    onClose,
    onSave
}) => {
    const [form, setForm] = useState(blankExpense);
    const [receipt, setReceipt] = useState(null);
    const [errors, setErrors] = useState({});
    const readOnly = mode === "view";

    useEffect(() => {
        if (!open) return;
        setForm({ ...blankExpense, ...(expense || {}) });
        setReceipt(null);
        setErrors({});
    }, [expense, open]);

    const total = useMemo(() => Number(form.amount || 0) + Number(form.tax_amount || 0), [form.amount, form.tax_amount]);

    const setField = (name, value) => {
        setForm((current) => {
            const next = { ...current, [name]: value };
            if (name === "event_id") {
                const selectedEvent = lookups.events.find((item) => item.id === value);
                if (selectedEvent?.primary_customer_id) next.customer_id = selectedEvent.primary_customer_id;
            }
            if (name === "approval_status" && value !== "Rejected") next.rejected_reason = "";
            return next;
        });
        setErrors((current) => ({ ...current, [name]: "" }));
    };

    const handleSubmit = () => {
        const nextErrors = {};
        if (!form.category_id) nextErrors.category_id = "Expense category is required.";
        if (!form.expense_date) nextErrors.expense_date = "Expense date is required.";
        if (!String(form.description || "").trim()) nextErrors.description = "Description is required.";
        if (!(Number(form.amount) > 0)) nextErrors.amount = "Enter an amount greater than zero.";
        if (Number(form.tax_amount || 0) < 0) nextErrors.tax_amount = "Tax cannot be negative.";
        if (Number(form.paid_amount || 0) < 0 || Number(form.paid_amount || 0) > total) {
            nextErrors.paid_amount = "Paid amount cannot exceed the total.";
        }
        if (Number(form.paid_amount || 0) > 0 && !form.payment_mode) {
            nextErrors.payment_mode = "Select the payment method for the paid amount.";
        }
        if (form.approval_status === "Rejected" && !String(form.rejected_reason || "").trim()) {
            nextErrors.rejected_reason = "A rejection reason is required.";
        }
        setErrors(nextErrors);
        if (!Object.keys(nextErrors).length) onSave({ values: form, receipt });
    };

    const title = mode === "add" ? "Record Expense" : mode === "edit" ? "Edit Expense" : "Expense Details";

    return (
        <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="md" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent dividers>
                <Stack spacing={2.5}>
                    {submitError && <Alert severity="error">{submitError}</Alert>}
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={4}>
                            <TextField fullWidth label="Expense ID" value={form.expense_code || "Generated on save"} InputProps={{ readOnly: true }} />
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <TextField
                                fullWidth
                                required
                                type="date"
                                label="Expense Date"
                                value={form.expense_date || ""}
                                onChange={(event) => setField("expense_date", event.target.value)}
                                disabled={readOnly}
                                error={Boolean(errors.expense_date)}
                                helperText={errors.expense_date}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <TextField
                                select
                                fullWidth
                                required
                                label="Category"
                                value={form.category_id || ""}
                                onChange={(event) => setField("category_id", event.target.value)}
                                disabled={readOnly}
                                error={Boolean(errors.category_id)}
                                helperText={errors.category_id}
                            >
                                {lookups.categories.map((item) => <MenuItem key={item.id} value={item.id}>{item.category_name}</MenuItem>)}
                            </TextField>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <TextField select fullWidth label="Event" value={form.event_id || ""} onChange={(event) => setField("event_id", event.target.value)} disabled={readOnly}>
                                <MenuItem value="">General business expense</MenuItem>
                                {lookups.events.map((item) => <MenuItem key={item.id} value={item.id}>{lookupLabel(item, "event_code", "event_name")}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField select fullWidth label="Customer" value={form.customer_id || ""} onChange={(event) => setField("customer_id", event.target.value)} disabled={readOnly}>
                                <MenuItem value="">No customer</MenuItem>
                                {lookups.customers.map((item) => <MenuItem key={item.id} value={item.id}>{lookupLabel(item, "customer_code", "display_name")}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField select fullWidth label="Vendor" value={form.vendor_id || ""} onChange={(event) => setField("vendor_id", event.target.value)} disabled={readOnly}>
                                <MenuItem value="">No vendor</MenuItem>
                                {lookups.vendors.map((item) => <MenuItem key={item.id} value={item.id}>{lookupLabel(item, "vendor_code", "vendor_name")}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField select fullWidth label="Employee" value={form.employee_id || ""} onChange={(event) => setField("employee_id", event.target.value)} disabled={readOnly}>
                                <MenuItem value="">No employee</MenuItem>
                                {lookups.employees.map((item) => <MenuItem key={item.id} value={item.id}>{lookupLabel(item, "employee_code", "full_name")}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField select fullWidth label="Investor" value={form.investor_id || ""} onChange={(event) => setField("investor_id", event.target.value)} disabled={readOnly}>
                                <MenuItem value="">No investor</MenuItem>
                                {lookups.investors.map((item) => <MenuItem key={item.id} value={item.id}>{lookupLabel(item, "investor_code", "investor_name")}</MenuItem>)}
                            </TextField>
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                required
                                multiline
                                minRows={2}
                                label="Description"
                                value={form.description || ""}
                                onChange={(event) => setField("description", event.target.value)}
                                disabled={readOnly}
                                error={Boolean(errors.description)}
                                helperText={errors.description}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField fullWidth required type="number" label="Amount" value={form.amount ?? ""} onChange={(event) => setField("amount", event.target.value)} disabled={readOnly} error={Boolean(errors.amount)} helperText={errors.amount} inputProps={{ min: 0, step: "0.01" }} />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField fullWidth type="number" label="Tax" value={form.tax_amount ?? 0} onChange={(event) => setField("tax_amount", event.target.value)} disabled={readOnly} error={Boolean(errors.tax_amount)} helperText={errors.tax_amount} inputProps={{ min: 0, step: "0.01" }} />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField fullWidth label="Total" value={formatCurrency(total)} InputProps={{ readOnly: true }} />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField fullWidth type="number" label="Paid Amount" value={form.paid_amount ?? 0} onChange={(event) => setField("paid_amount", event.target.value)} disabled={readOnly} error={Boolean(errors.paid_amount)} helperText={errors.paid_amount} inputProps={{ min: 0, step: "0.01" }} />
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <TextField select fullWidth label="Payment Method" value={form.payment_mode || ""} onChange={(event) => setField("payment_mode", event.target.value)} disabled={readOnly} error={Boolean(errors.payment_mode)} helperText={errors.payment_mode}>
                                <MenuItem value="">Not selected</MenuItem>
                                {PAYMENT_MODES.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField select fullWidth label="Payment Status" value={form.payment_status || "Pending"} onChange={(event) => setField("payment_status", event.target.value)} disabled={readOnly}>
                                {PAYMENT_STATUSES.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField select fullWidth label="Expense Status" value={form.expense_status || "Draft"} onChange={(event) => setField("expense_status", event.target.value)} disabled={readOnly}>
                                {EXPENSE_STATUSES.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField select fullWidth label="Approval Status" value={form.approval_status || "Pending"} onChange={(event) => setField("approval_status", event.target.value)} disabled={readOnly}>
                                {APPROVAL_STATUSES.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                            </TextField>
                        </Grid>
                        {form.approval_status === "Rejected" && (
                            <Grid item xs={12}>
                                <TextField fullWidth required label="Rejection Reason" value={form.rejected_reason || ""} onChange={(event) => setField("rejected_reason", event.target.value)} disabled={readOnly} error={Boolean(errors.rejected_reason)} helperText={errors.rejected_reason} />
                            </Grid>
                        )}

                        <Grid item xs={12}>
                            <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }} gap={1.5}>
                                {!readOnly && (
                                    <Button component="label" variant="outlined" startIcon={<AttachFileIcon />}>
                                        {receipt ? "Replace selected receipt" : "Attach receipt"}
                                        <input hidden type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(event) => setReceipt(event.target.files?.[0] || null)} />
                                    </Button>
                                )}
                                {receipt && <Typography variant="body2" color="text.secondary">{receipt.name}</Typography>}
                                {!receipt && form.receipt_signed_url && (
                                    <Link href={form.receipt_signed_url} target="_blank" rel="noreferrer">View current receipt</Link>
                                )}
                                {!receipt && form.receipt_name && !form.receipt_signed_url && (
                                    <Typography variant="body2" color="text.secondary">Private receipt: {form.receipt_name}</Typography>
                                )}
                            </Stack>
                            {form.receipt_access_error && <Alert severity="warning" sx={{ mt: 1 }}>{form.receipt_access_error}</Alert>}
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth multiline minRows={2} label="Remarks" value={form.remarks || ""} onChange={(event) => setField("remarks", event.target.value)} disabled={readOnly} />
                        </Grid>
                    </Grid>
                    {readOnly && (
                        <Box sx={{ p: 1.5, bgcolor: "#FFF8F6", borderRadius: 2 }}>
                            <Typography variant="body2" color="text.secondary">Created {form.created_at ? new Date(form.created_at).toLocaleString("en-IN") : "-"} · Updated {form.updated_at ? new Date(form.updated_at).toLocaleString("en-IN") : "-"}</Typography>
                        </Box>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <CommonButton variant="outlined" onClick={onClose} disabled={submitting}>{readOnly ? "Close" : "Cancel"}</CommonButton>
                {!readOnly && <CommonButton onClick={handleSubmit} loading={submitting}>{mode === "edit" ? "Update Expense" : "Save Expense"}</CommonButton>}
            </DialogActions>
        </Dialog>
    );
};

export default ExpenseFormDialog;
