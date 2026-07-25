import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Paper,
    Grid,
    Typography,
    Divider,
    TextField,
    MenuItem,
    Stack,
    Chip
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import CommonButton from "../../components/CommonButton/CommonButton";
import CommonAlert from "../../components/CommonAlert/CommonAlert";
import { createStaff, getStaffRoles } from "../../services/staffService";
import { generateStaffCode } from "../../utils/staffCode";
import { formatCurrency } from "../../utils/format";

const EMPLOYMENT_TYPES = ["Freelance", "Full-Time", "Part-Time", "Contract"];
const STATUS_OPTIONS = ["Active", "Inactive"];

const defaultStaff = {
    full_name: "",
    mobile: "",
    alternate_mobile: "",
    email: "",
    staff_role_id: "",
    employment_type: "Freelance",
    date_of_joining: new Date().toISOString().split("T")[0],
    address_line1: "",
    city: "",
    state: "",
    bank_account_name: "",
    bank_account_number: "",
    bank_ifsc: "",
    status: "Active",
    notes: ""
};

/**
 * Shared Add / Edit Employee form. In Add mode, an optional Starting
 * Salary section writes through staff_salary_history (never a direct
 * column edit). In Edit mode, salary isn't touched here at all — use
 * "Revise Salary" on the Employee Details page instead, so every
 * change is auditable.
 */
const AddStaff = ({ editMode = false, staff: staffData = null, onSave = null }) => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [roles, setRoles] = useState([]);
    const [errors, setErrors] = useState({});
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });
    const [staff, setStaff] = useState(staffData || defaultStaff);
    const [startingSalary, setStartingSalary] = useState("");

    useEffect(() => {
        if (staffData) setStaff(staffData);
    }, [staffData]);

    useEffect(() => {
        getStaffRoles().then(setRoles).catch(() => setRoles([]));
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setStaff((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const validate = () => {
        const validationErrors = {};

        if (!staff.full_name?.trim()) validationErrors.full_name = "Name is required.";

        if (!staff.mobile?.trim()) {
            validationErrors.mobile = "Mobile Number is required.";
        } else if (!/^\d{10}$/.test(staff.mobile.trim())) {
            validationErrors.mobile = "Enter a valid 10-digit mobile number.";
        }

        if (staff.alternate_mobile && !/^\d{10}$/.test(staff.alternate_mobile.trim())) {
            validationErrors.alternate_mobile = "Enter a valid 10-digit mobile number.";
        }

        if (staff.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(staff.email.trim())) {
            validationErrors.email = "Enter a valid email address.";
        }

        if (!editMode && startingSalary !== "" &&
            (Number.isNaN(Number(startingSalary)) || Number(startingSalary) < 0)) {
            validationErrors.startingSalary = "Salary must be a positive number.";
        }

        setErrors(validationErrors);
        return Object.keys(validationErrors).length === 0;
    };

    const handleSave = async () => {
        if (loading) return; // Prevent duplicate submissions
        if (!validate()) return;

        try {
            setLoading(true);

            if (editMode) {
                await onSave(staff);
            } else {
                await createStaff(
                    { ...staff, staff_code: generateStaffCode() },
                    { new_salary: startingSalary, effective_date: staff.date_of_joining, reason: "Starting Salary" }
                );
                navigate("/Employee");
            }
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message || "Unable to save the employee." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ background: "#FFF8F6", minHeight: "100vh", p: 3 }}>
            <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
                <Typography variant="h4" fontWeight="bold" color="#FF2F6D">
                    {editMode ? "Edit Employee" : "Add Employee"}
                </Typography>
                <Typography color="text.secondary" mb={4}>
                    {editMode ? "Update employee information." : "Onboard a new team member."}
                </Typography>

                {editMode && (
                    <Stack direction="row" spacing={1.5} mb={3}>
                        <Chip label={`Current Salary: ${formatCurrency(staff.current_salary)}`} color="success" />
                        <Chip label={`Employment: ${staff.employment_type}`} />
                    </Stack>
                )}

                <Divider sx={{ mb: 4 }} />

                <Typography variant="h6" mb={3} color="#241B2F">Personal Information</Typography>
                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth required label="Full Name" name="full_name"
                            value={staff.full_name} onChange={handleChange}
                            error={!!errors.full_name} helperText={errors.full_name}
                        />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField
                            select fullWidth label="Status" name="status"
                            value={staff.status} onChange={handleChange}
                        >
                            {STATUS_OPTIONS.map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth required label="Mobile Number" name="mobile"
                            value={staff.mobile} onChange={handleChange}
                            error={!!errors.mobile} helperText={errors.mobile}
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth label="Alternate Mobile" name="alternate_mobile"
                            value={staff.alternate_mobile} onChange={handleChange}
                            error={!!errors.alternate_mobile} helperText={errors.alternate_mobile}
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth type="email" label="Email Address" name="email"
                            value={staff.email} onChange={handleChange}
                            error={!!errors.email} helperText={errors.email}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth label="Address" name="address_line1"
                            value={staff.address_line1} onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField fullWidth label="City" name="city" value={staff.city} onChange={handleChange} />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField fullWidth label="State" name="state" value={staff.state} onChange={handleChange} />
                    </Grid>
                </Grid>

                <Divider sx={{ my: 5 }} />

                <Typography variant="h6" mb={3} color="#241B2F">Employment Details</Typography>
                <Grid container spacing={3}>
                    <Grid item xs={12} md={4}>
                        <TextField
                            select fullWidth label="Role" name="staff_role_id"
                            value={staff.staff_role_id || ""} onChange={handleChange}
                            helperText={roles.length === 0 ? "No roles configured yet — optional." : ""}
                        >
                            <MenuItem value="">Unassigned</MenuItem>
                            {roles.map((role) => (
                                <MenuItem key={role.id} value={role.id}>{role.role_name}</MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField
                            select fullWidth label="Employment Type" name="employment_type"
                            value={staff.employment_type} onChange={handleChange}
                        >
                            {EMPLOYMENT_TYPES.map((type) => (
                                <MenuItem key={type} value={type}>{type}</MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth type="date" label="Date of Joining" name="date_of_joining"
                            value={staff.date_of_joining || ""} onChange={handleChange}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    </Grid>
                </Grid>

                {!editMode && (
                    <>
                        <Divider sx={{ my: 5 }} />
                        <Typography variant="h6" mb={3} color="#241B2F">Starting Salary (optional)</Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth type="number" label="Starting Salary"
                                    value={startingSalary}
                                    onChange={(e) => { setStartingSalary(e.target.value); if (errors.startingSalary) setErrors((p) => ({ ...p, startingSalary: undefined })); }}
                                    error={!!errors.startingSalary}
                                    helperText={errors.startingSalary || "Leave blank if not decided yet."}
                                    slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                                />
                            </Grid>
                        </Grid>
                    </>
                )}

                <Divider sx={{ my: 5 }} />

                <Typography variant="h6" mb={3} color="#241B2F">Bank Details</Typography>
                <Grid container spacing={3}>
                    <Grid item xs={12} md={4}>
                        <TextField fullWidth label="Account Holder Name" name="bank_account_name" value={staff.bank_account_name} onChange={handleChange} />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField fullWidth label="Account Number" name="bank_account_number" value={staff.bank_account_number} onChange={handleChange} />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField fullWidth label="IFSC Code" name="bank_ifsc" value={staff.bank_ifsc} onChange={handleChange} />
                    </Grid>
                </Grid>

                <Divider sx={{ my: 5 }} />

                <Typography variant="h6" mb={3} color="#241B2F">Notes</Typography>
                <Grid container spacing={3}>
                    <Grid item xs={12}>
                        <TextField fullWidth multiline rows={4} label="Notes" name="notes" value={staff.notes} onChange={handleChange} />
                    </Grid>
                </Grid>

                <Divider sx={{ my: 5 }} />

                <Stack direction="row" justifyContent="flex-end" spacing={2}>
                    <CommonButton variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate("/Employee")} disabled={loading}>
                        Cancel
                    </CommonButton>
                    <CommonButton variant="contained" startIcon={<SaveIcon />} onClick={handleSave} loading={loading}>
                        {editMode ? "Update Employee" : "Save Employee"}
                    </CommonButton>
                </Stack>
            </Paper>

            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() => setAlert({ open: false, title: "", message: "" })}
            />
        </Box>
    );
};

export default AddStaff;
