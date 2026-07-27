import { useEffect, useState } from "react";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    MenuItem,
    Stack,
    TextField,
    Typography
} from "@mui/material";

const today = () => new Date().toISOString().slice(0, 10);

export const EMPTY_EMPLOYEE = {
    employee_code: "",
    full_name: "",
    date_of_birth: "",
    gender: "",
    phone: "",
    alternate_phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    department: "",
    designation: "",
    employment_type: "Full Time",
    join_date: today(),
    reporting_manager_id: "",
    current_salary: "",
    salary_frequency: "Monthly",
    bank_account_name: "",
    bank_account_number: "",
    bank_name: "",
    bank_ifsc: "",
    upi_id: "",
    aadhaar_number: "",
    pan_number: "",
    status: "Active",
    notes: ""
};

const DOCUMENT_TYPES = ["Photo", "Aadhaar", "PAN", "Resume", "Offer Letter"];

export const validateEmployeeForm = (form, mode = "add") => {
    const errors = {};

    if (!form.full_name?.trim()) errors.full_name = "Employee name is required.";
    if (!form.phone?.trim()) errors.phone = "Phone number is required.";
    if (!form.department?.trim()) errors.department = "Department is required.";
    if (!form.designation?.trim()) errors.designation = "Designation is required.";
    if (!form.join_date) errors.join_date = "Joining date is required.";
    if (mode === "add" && Number(form.current_salary) < 0) {
        errors.current_salary = "Salary cannot be negative.";
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        errors.email = "Enter a valid email address.";
    }

    return errors;
};

const FormGrid = ({ children }) => (
    <Box
        sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
            gap: 2
        }}
    >
        {children}
    </Box>
);

const SectionHeading = ({ children, subtitle }) => (
    <Box sx={{ mt: 1, mb: 2 }}>
        <Typography variant="subtitle1" fontWeight={700}>{children}</Typography>
        {subtitle ? (
            <Typography variant="body2" color="text.secondary">{subtitle}</Typography>
        ) : null}
    </Box>
);

const EmployeeFormDialog = ({
    open,
    mode = "add",
    employee,
    employees = [],
    saving = false,
    onClose,
    onSave
}) => {
    const [form, setForm] = useState(() => ({ ...EMPTY_EMPLOYEE }));
    const [documents, setDocuments] = useState({});
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (!open) return;

        setForm({
            ...EMPTY_EMPLOYEE,
            ...(employee || {}),
            reporting_manager_id: employee?.reporting_manager_id || "",
            current_salary: employee?.current_salary ?? ""
        });
        setDocuments({});
        setErrors({});
    }, [employee, open]);

    const updateField = (field) => (event) => {
        const value = event.target.value;
        setForm((current) => ({ ...current, [field]: value }));
        setErrors((current) => ({ ...current, [field]: "" }));
    };

    const submit = (event) => {
        event.preventDefault();
        const nextErrors = validateEmployeeForm(form, mode);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;
        onSave(form, documents);
    };

    const managerOptions = employees.filter((option) => (
        option.id !== employee?.id &&
        option.status === "Active" &&
        !option.deleted_at
    ));

    return (
        <Dialog
            open={open}
            onClose={saving ? undefined : onClose}
            maxWidth="md"
            fullWidth
            component="form"
            onSubmit={submit}
        >
            <DialogTitle>
                {mode === "edit" ? "Edit Employee" : "Add Employee"}
            </DialogTitle>
            <DialogContent dividers>
                <SectionHeading subtitle="Identity, contact details, and address.">
                    Personal Details
                </SectionHeading>
                <FormGrid>
                    <TextField
                        label="Employee ID"
                        value={form.employee_code}
                        onChange={updateField("employee_code")}
                        helperText={mode === "add" ? "Leave blank to generate automatically." : ""}
                        disabled={mode === "edit"}
                    />
                    <TextField
                        required
                        label="Full Name"
                        value={form.full_name}
                        onChange={updateField("full_name")}
                        error={Boolean(errors.full_name)}
                        helperText={errors.full_name}
                    />
                    <TextField
                        label="Date of Birth"
                        type="date"
                        value={form.date_of_birth || ""}
                        onChange={updateField("date_of_birth")}
                        InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                        select
                        label="Gender"
                        value={form.gender || ""}
                        onChange={updateField("gender")}
                    >
                        <MenuItem value="">Not specified</MenuItem>
                        {["Female", "Male", "Non-binary", "Prefer not to say"].map((option) => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        required
                        label="Phone"
                        value={form.phone}
                        onChange={updateField("phone")}
                        error={Boolean(errors.phone)}
                        helperText={errors.phone}
                    />
                    <TextField
                        label="Alternate Phone"
                        value={form.alternate_phone || ""}
                        onChange={updateField("alternate_phone")}
                    />
                    <TextField
                        label="Email"
                        type="email"
                        value={form.email || ""}
                        onChange={updateField("email")}
                        error={Boolean(errors.email)}
                        helperText={errors.email}
                    />
                    <TextField
                        label="Address"
                        value={form.address || ""}
                        onChange={updateField("address")}
                        multiline
                        minRows={2}
                    />
                    <TextField label="City" value={form.city || ""} onChange={updateField("city")} />
                    <TextField label="State" value={form.state || ""} onChange={updateField("state")} />
                    <TextField label="Pincode" value={form.pincode || ""} onChange={updateField("pincode")} />
                </FormGrid>

                <Divider sx={{ my: 3 }} />
                <SectionHeading subtitle="Role, reporting line, joining date, and employment status.">
                    Employment Details
                </SectionHeading>
                <FormGrid>
                    <TextField
                        required
                        label="Department"
                        value={form.department}
                        onChange={updateField("department")}
                        error={Boolean(errors.department)}
                        helperText={errors.department}
                    />
                    <TextField
                        required
                        label="Designation"
                        value={form.designation}
                        onChange={updateField("designation")}
                        error={Boolean(errors.designation)}
                        helperText={errors.designation}
                    />
                    <TextField
                        select
                        label="Employment Type"
                        value={form.employment_type}
                        onChange={updateField("employment_type")}
                    >
                        {["Permanent", "Part Time", "Contract", "Freelance", "Intern"].map((option) => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        required
                        label="Joining Date"
                        type="date"
                        value={form.join_date || ""}
                        onChange={updateField("join_date")}
                        error={Boolean(errors.join_date)}
                        helperText={errors.join_date}
                        InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                        select
                        label="Reporting Manager"
                        value={form.reporting_manager_id || ""}
                        onChange={updateField("reporting_manager_id")}
                    >
                        <MenuItem value="">None</MenuItem>
                        {managerOptions.map((manager) => (
                            <MenuItem key={manager.id} value={manager.id}>
                                {manager.full_name} ({manager.employee_code})
                            </MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        select
                        label="Status"
                        value={form.status}
                        onChange={updateField("status")}
                    >
                        {["Active", "On Leave", "Inactive"].map((option) => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        label="Current Salary"
                        type="number"
                        value={form.current_salary}
                        onChange={updateField("current_salary")}
                        disabled={mode === "edit"}
                        error={Boolean(errors.current_salary)}
                        helperText={mode === "edit"
                            ? "Use Salary History to record a revision."
                            : errors.current_salary}
                        inputProps={{ min: 0, step: "0.01" }}
                    />
                    <TextField
                        select
                        label="Salary Frequency"
                        value={form.salary_frequency}
                        onChange={updateField("salary_frequency")}
                    >
                        {["Monthly", "Weekly", "Daily", "Per Event"].map((option) => (
                            <MenuItem key={option} value={option}>{option}</MenuItem>
                        ))}
                    </TextField>
                </FormGrid>

                <Divider sx={{ my: 3 }} />
                <SectionHeading subtitle="Banking and statutory identification data.">
                    Banking & Identification
                </SectionHeading>
                <FormGrid>
                    <TextField
                        label="Account Holder"
                        value={form.bank_account_name || ""}
                        onChange={updateField("bank_account_name")}
                    />
                    <TextField
                        label="Account Number"
                        value={form.bank_account_number || ""}
                        onChange={updateField("bank_account_number")}
                    />
                    <TextField
                        label="Bank Name"
                        value={form.bank_name || ""}
                        onChange={updateField("bank_name")}
                    />
                    <TextField
                        label="IFSC"
                        value={form.bank_ifsc || ""}
                        onChange={updateField("bank_ifsc")}
                    />
                    <TextField
                        label="UPI ID"
                        value={form.upi_id || ""}
                        onChange={updateField("upi_id")}
                    />
                    <TextField
                        label="Aadhaar Number"
                        value={form.aadhaar_number || ""}
                        onChange={updateField("aadhaar_number")}
                    />
                    <TextField
                        label="PAN Number"
                        value={form.pan_number || ""}
                        onChange={updateField("pan_number")}
                    />
                    <TextField
                        label="Notes"
                        value={form.notes || ""}
                        onChange={updateField("notes")}
                        multiline
                        minRows={2}
                    />
                </FormGrid>

                {mode === "add" ? (
                    <>
                        <Divider sx={{ my: 3 }} />
                        <SectionHeading subtitle="Files are uploaded to private employee storage after the record is created.">
                            Documents
                        </SectionHeading>
                        <FormGrid>
                            {DOCUMENT_TYPES.map((documentType) => (
                                <Button
                                    key={documentType}
                                    variant="outlined"
                                    component="label"
                                    sx={{ minHeight: 56, justifyContent: "flex-start" }}
                                >
                                    {documents[documentType]?.name || `Upload ${documentType}`}
                                    <input
                                        hidden
                                        type="file"
                                        accept={documentType === "Photo"
                                            ? "image/*"
                                            : ".pdf,.doc,.docx,image/*"}
                                        onChange={(event) => {
                                            const file = event.target.files?.[0];
                                            if (!file) return;
                                            setDocuments((current) => ({
                                                ...current,
                                                [documentType]: file
                                            }));
                                        }}
                                    />
                                </Button>
                            ))}
                        </FormGrid>
                    </>
                ) : null}
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose} disabled={saving}>Cancel</Button>
                <Button type="submit" variant="contained" disabled={saving}>
                    {saving ? "Saving..." : mode === "edit" ? "Save Changes" : "Create Employee"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EmployeeFormDialog;
