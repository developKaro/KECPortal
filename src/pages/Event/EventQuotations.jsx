import { useMemo, useState } from "react";
import {
    Alert,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Stack,
    TextField,
    Typography
} from "@mui/material";

import CommonButton from "../../components/CommonButton/CommonButton";
import EventRecordSection from "../../components/EventRecordSection/EventRecordSection";
import {
    addQuotationItem,
    createQuotation,
    reviseQuotation,
    setQuotationStatus
} from "../../services/eventWorkspaceService";
import { formatCurrency, formatDate } from "../../utils/format";

const quoteFields = [
    { name: "subtotal", label: "Subtotal", type: "number", required: true, inputProps: { min: 0, step: "0.01" } },
    { name: "discount_amount", label: "Discount", type: "number", inputProps: { min: 0, step: "0.01" } },
    { name: "tax_amount", label: "Tax", type: "number", inputProps: { min: 0, step: "0.01" } },
    {
        name: "advance_required",
        label: "Advance Required",
        type: "number",
        helperText: "The system enforces a minimum of 20% of the quotation total.",
        inputProps: { min: 0, step: "0.01" }
    },
    { name: "valid_until", label: "Valid Until", type: "date" },
    { name: "revision_notes", label: "Revision Notes", type: "multiline" },
    { name: "notes", label: "Customer Notes", type: "multiline" }
];

const defaultQuote = {
    subtotal: "",
    discount_amount: 0,
    tax_amount: 0,
    advance_required: 0,
    valid_until: "",
    revision_notes: "",
    notes: ""
};

const itemDefaults = {
    service_name: "",
    category: "",
    quantity: 1,
    unit_price: 0,
    discount: 0,
    tax_percentage: 0,
    remarks: ""
};

const EventQuotations = ({ event, quotations, error, onRefresh, onEventRefresh, onNotify }) => {
    const [decision, setDecision] = useState(null);
    const [comments, setComments] = useState("");
    const [itemTarget, setItemTarget] = useState(null);
    const [itemForm, setItemForm] = useState(itemDefaults);
    const [submitting, setSubmitting] = useState(false);
    const [dialogError, setDialogError] = useState("");

    const runStatusChange = async (quotation, status, decisionComments = "") => {
        try {
            setSubmitting(true);
            setDialogError("");
            const result = await setQuotationStatus({
                quotation: { ...quotation, event_status: event.status },
                status,
                comments: decisionComments
            });
            await onRefresh();
            await onEventRefresh();
            onNotify("Success", `Quotation ${status.toLowerCase()} successfully.${result.statusWarning ? ` ${result.statusWarning}` : ""}`);
            setDecision(null);
            setComments("");
        } catch (statusError) {
            setDialogError(statusError.message);
        } finally {
            setSubmitting(false);
        }
    };

    const columns = useMemo(() => [
        { field: "quotation_number", headerName: "Quotation", minWidth: 190, flex: 1 },
        { field: "version_no", headerName: "Version", width: 90 },
        {
            field: "total_amount",
            headerName: "Total",
            width: 150,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "advance_required",
            headerName: "Advance",
            width: 150,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "valid_until",
            headerName: "Valid Until",
            width: 130,
            valueFormatter: (value) => formatDate(value)
        },
        {
            field: "status",
            headerName: "Status",
            width: 120,
            renderCell: (params) => (
                <Chip
                    size="small"
                    label={params.value}
                    color={params.value === "Approved" ? "success" : params.value === "Rejected" ? "error" : "default"}
                />
            )
        },
        {
            field: "items",
            headerName: "Items",
            width: 120,
            valueGetter: (value, row) => row.items?.length || 0,
            renderCell: (params) => (
                <CommonButton
                    size="small"
                    variant="text"
                    sx={{ minWidth: 0 }}
                    onClick={() => {
                        setItemTarget(params.row);
                        setItemForm(itemDefaults);
                        setDialogError("");
                    }}
                >
                    {params.row.items?.length || 0} / Add
                </CommonButton>
            )
        },
        {
            field: "workflow",
            headerName: "Customer Decision",
            width: 270,
            sortable: false,
            renderCell: (params) => (
                <Stack direction="row" spacing={0.5}>
                    {params.row.status === "Draft" && (
                        <CommonButton size="small" variant="text" sx={{ minWidth: 0 }} onClick={() => runStatusChange(params.row, "Sent")}>
                            Send
                        </CommonButton>
                    )}
                    {params.row.status === "Sent" && (
                        <>
                            <CommonButton size="small" variant="text" color="success" sx={{ minWidth: 0 }} onClick={() => setDecision({ quotation: params.row, status: "Approved" })}>
                                Approve
                            </CommonButton>
                            <CommonButton size="small" variant="text" color="error" sx={{ minWidth: 0 }} onClick={() => setDecision({ quotation: params.row, status: "Rejected" })}>
                                Reject
                            </CommonButton>
                        </>
                    )}
                    {["Approved", "Rejected", "Cancelled"].includes(params.row.status) && (
                        <Typography variant="caption" color="text.secondary">Finalized</Typography>
                    )}
                </Stack>
            )
        }
    ], [event.status]);

    const handleSaveQuotation = async (values, id) => {
        if (id) {
            const quotation = quotations.find((row) => row.id === id);
            await reviseQuotation(quotation, values);
        } else {
            await createQuotation({ event, values });
        }
        await onRefresh();
        onNotify("Success", id ? "Quotation revision saved." : "Quotation created in Draft status.");
    };

    const handleAddItem = async () => {
        try {
            setSubmitting(true);
            setDialogError("");
            await addQuotationItem(itemTarget.id, itemForm);
            await onRefresh();
            setItemTarget(null);
            onNotify("Success", "Quotation item added.");
        } catch (itemError) {
            setDialogError(itemError.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <EventRecordSection
                title="Quotations"
                description="Maintain versions and record the customer's approval or rejection. Approved quotations still require the minimum advance before confirmation."
                rows={quotations}
                fields={quoteFields}
                columns={columns}
                defaults={defaultQuote}
                addLabel="Create Quotation"
                emptyMessage="No quotations have been created for this event."
                error={error}
                onSave={handleSaveQuotation}
            />

            <Dialog open={Boolean(decision)} onClose={submitting ? undefined : () => setDecision(null)} maxWidth="sm" fullWidth>
                <DialogTitle>{decision?.status} quotation</DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={2}>
                        {dialogError && <Alert severity="error">{dialogError}</Alert>}
                        <Typography color="text.secondary">
                            Record the customer's decision and comments for the approval history.
                        </Typography>
                        <TextField
                            multiline
                            minRows={3}
                            label="Customer comments"
                            value={comments}
                            onChange={(eventObject) => setComments(eventObject.target.value)}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <CommonButton variant="outlined" onClick={() => setDecision(null)} disabled={submitting}>Cancel</CommonButton>
                    <CommonButton
                        color={decision?.status === "Approved" ? "success" : "error"}
                        onClick={() => runStatusChange(decision.quotation, decision.status, comments)}
                        loading={submitting}
                    >
                        Confirm {decision?.status}
                    </CommonButton>
                </DialogActions>
            </Dialog>

            <Dialog open={Boolean(itemTarget)} onClose={submitting ? undefined : () => setItemTarget(null)} maxWidth="sm" fullWidth>
                <DialogTitle>Add quotation item</DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={2}>
                        {dialogError && <Alert severity="error">{dialogError}</Alert>}
                        <TextField required label="Service Name" value={itemForm.service_name} onChange={(e) => setItemForm({ ...itemForm, service_name: e.target.value })} />
                        <TextField label="Category" value={itemForm.category} onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })} />
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <TextField fullWidth type="number" label="Quantity" value={itemForm.quantity} onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })} />
                            <TextField fullWidth type="number" label="Unit Price" value={itemForm.unit_price} onChange={(e) => setItemForm({ ...itemForm, unit_price: e.target.value })} />
                        </Stack>
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <TextField fullWidth type="number" label="Discount" value={itemForm.discount} onChange={(e) => setItemForm({ ...itemForm, discount: e.target.value })} />
                            <TextField fullWidth select label="Tax" value={itemForm.tax_percentage} onChange={(e) => setItemForm({ ...itemForm, tax_percentage: e.target.value })}>
                                {[0, 5, 12, 18, 28].map((tax) => <MenuItem key={tax} value={tax}>{tax}%</MenuItem>)}
                            </TextField>
                        </Stack>
                        <TextField multiline minRows={2} label="Remarks" value={itemForm.remarks} onChange={(e) => setItemForm({ ...itemForm, remarks: e.target.value })} />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <CommonButton variant="outlined" onClick={() => setItemTarget(null)} disabled={submitting}>Cancel</CommonButton>
                    <CommonButton onClick={handleAddItem} loading={submitting}>Add Item</CommonButton>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default EventQuotations;
