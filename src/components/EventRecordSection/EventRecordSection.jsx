import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";

import CommonButton from "../CommonButton/CommonButton";

const EventRecordSection = ({
    title,
    description,
    rows = [],
    fields = [],
    columns = [],
    defaults = {},
    addLabel = "Add Record",
    emptyMessage = "No records yet.",
    loading = false,
    error = "",
    readOnly = false,
    allowEdit = true,
    onSave
}) => {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(defaults);
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    useEffect(() => {
        if (!open) {
            setFormErrors({});
            setSubmitError("");
        }
    }, [open]);

    const openAdd = () => {
        setEditing(null);
        setForm({ ...defaults });
        setOpen(true);
    };

    const openEdit = (row) => {
        setEditing(row);
        setForm(fields.reduce((values, field) => ({
            ...values,
            [field.name]: row[field.name] ?? field.defaultValue ?? ""
        }), {}));
        setOpen(true);
    };

    const handleChange = (field, value) => {
        setForm((current) => ({ ...current, [field.name]: value }));
        setFormErrors((current) => ({ ...current, [field.name]: "" }));
    };

    const handleSubmit = async () => {
        const nextErrors = fields.reduce((errors, field) => {
            const value = form[field.name];
            if (field.required && (value === "" || value === null || value === undefined)) {
                errors[field.name] = `${field.label} is required.`;
            }
            return errors;
        }, {});

        setFormErrors(nextErrors);
        if (Object.keys(nextErrors).length) return;

        try {
            setSubmitting(true);
            setSubmitError("");
            await onSave(form, editing?.id || null);
            setOpen(false);
        } catch (saveError) {
            setSubmitError(saveError.message || "Unable to save this record.");
        } finally {
            setSubmitting(false);
        }
    };

    const gridColumns = useMemo(() => {
        if (readOnly || !allowEdit) return columns;

        return [
            ...columns,
            {
                field: "actions",
                headerName: "Actions",
                width: 110,
                sortable: false,
                renderCell: (params) => (
                    <CommonButton
                        size="small"
                        variant="text"
                        startIcon={<EditIcon fontSize="small" />}
                        sx={{ minWidth: 0 }}
                        onClick={() => openEdit(params.row)}
                    >
                        Edit
                    </CommonButton>
                )
            }
        ];
    }, [allowEdit, columns, readOnly]);

    return (
        <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={2}
                sx={{ mb: 2.5 }}
            >
                <Box>
                    <Typography variant="h6" fontWeight={700}>{title}</Typography>
                    {description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {description}
                        </Typography>
                    )}
                </Box>
                {!readOnly && (
                    <CommonButton
                        startIcon={<AddIcon />}
                        onClick={openAdd}
                        sx={{ ml: "auto" }}
                    >
                        {addLabel}
                    </CommonButton>
                )}
            </Stack>

            {(error || submitError) && (
                <Alert severity="error" sx={{ mb: 2 }}>{error || submitError}</Alert>
            )}

            <DataGrid
                autoHeight
                loading={loading}
                rows={rows}
                columns={gridColumns}
                getRowId={(row) => row.id}
                disableRowSelectionOnClick
                pageSizeOptions={[5, 10, 25]}
                initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                localeText={{ noRowsLabel: emptyMessage }}
                sx={{
                    borderRadius: 2,
                    "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" }
                }}
            />

            <Dialog open={open} onClose={submitting ? undefined : () => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editing ? `Edit ${title}` : addLabel}</DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={2.25} sx={{ pt: 0.5 }}>
                        {submitError && <Alert severity="error">{submitError}</Alert>}
                        {fields.map((field) => {
                            if (field.type === "boolean") {
                                return (
                                    <FormControlLabel
                                        key={field.name}
                                        control={(
                                            <Checkbox
                                                checked={Boolean(form[field.name])}
                                                onChange={(event) => handleChange(field, event.target.checked)}
                                            />
                                        )}
                                        label={field.label}
                                    />
                                );
                            }

                            return (
                                <TextField
                                    key={field.name}
                                    fullWidth
                                    select={field.type === "select"}
                                    type={field.type === "select" || field.type === "multiline" ? "text" : field.type || "text"}
                                    multiline={field.type === "multiline"}
                                    minRows={field.type === "multiline" ? 3 : undefined}
                                    label={field.label}
                                    value={form[field.name] ?? ""}
                                    onChange={(event) => handleChange(field, event.target.value)}
                                    required={field.required}
                                    error={Boolean(formErrors[field.name])}
                                    helperText={formErrors[field.name] || field.helperText || ""}
                                    slotProps={field.type === "date" || field.type === "datetime-local"
                                        ? { inputLabel: { shrink: true }, htmlInput: field.inputProps }
                                        : { htmlInput: field.inputProps }}
                                >
                                    {field.type === "select" && (field.options || []).map((option) => {
                                        const value = typeof option === "string" ? option : option.value;
                                        const label = typeof option === "string" ? option : option.label;
                                        return <MenuItem key={value} value={value}>{label}</MenuItem>;
                                    })}
                                </TextField>
                            );
                        })}
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <CommonButton variant="outlined" onClick={() => setOpen(false)} disabled={submitting}>
                        Cancel
                    </CommonButton>
                    <CommonButton onClick={handleSubmit} loading={submitting}>
                        {editing ? "Update" : "Save"}
                    </CommonButton>
                </DialogActions>
            </Dialog>
        </Paper>
    );
};

export default EventRecordSection;
