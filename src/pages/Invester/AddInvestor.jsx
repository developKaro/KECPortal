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
import {
    createInvestor,
    CASH_INVESTMENT_TYPES,
    INVESTOR_STATUSES,
    MIN_INVESTMENT_AMOUNT
} from "../../services/investorService";
import { generateInvestorCode } from "../../utils/investorCode";
import { formatCurrency } from "../../utils/format";

const defaultInvestor = {
    investor_name: "",
    mobile: "",
    alternate_mobile: "",
    email: "",
    pan_number: "",
    aadhar_number: "",
    bank_account_name: "",
    bank_account_number: "",
    bank_ifsc: "",
    bank_name: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    country: "India",
    postal_code: "",
    status: "Active",
    investment_start_date: new Date().toISOString().split("T")[0],
    agreement_document_url: "",
    notes: ""
};

const defaultInitialInvestment = {
    amount: "",
    investment_type: "Cash"
};

/**
 * Shared Add / Edit Investor form.
 * In "add" mode, an optional Initial Investment section is shown —
 * this maps to `investor_investments` (not the investor profile) and
 * seeds the investor's total_investment / available_balance.
 * In "edit" mode, only profile fields are editable; balances are
 * shown read-only for context.
 */
const AddInvestor = ({
    editMode = false,
    investor: investorData = null,
    onSave = null
}) => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });
    const [investor, setInvestor] = useState(investorData || defaultInvestor);
    const [initialInvestment, setInitialInvestment] = useState(defaultInitialInvestment);

    useEffect(() => {
        if (investorData) {
            setInvestor(investorData);
        }
    }, [investorData]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setInvestor((prev) => ({ ...prev, [name]: value }));

        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const handleInvestmentChange = (event) => {
        const { name, value } = event.target;

        setInitialInvestment((prev) => ({ ...prev, [name]: value }));

        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const validate = () => {
        const validationErrors = {};

        if (!investor.investor_name?.trim()) {
            validationErrors.investor_name = "Investor Name is required.";
        }

        if (!investor.mobile?.trim()) {
            validationErrors.mobile = "Mobile Number is required.";
        } else if (!/^\d{10}$/.test(investor.mobile.trim())) {
            validationErrors.mobile = "Enter a valid 10-digit mobile number.";
        }

        if (investor.alternate_mobile && !/^\d{10}$/.test(investor.alternate_mobile.trim())) {
            validationErrors.alternate_mobile = "Enter a valid 10-digit mobile number.";
        }

        if (investor.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(investor.email.trim())) {
            validationErrors.email = "Enter a valid email address.";
        }

        if (investor.pan_number && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(investor.pan_number.trim().toUpperCase())) {
            validationErrors.pan_number = "Enter a valid PAN (e.g. ABCDE1234F).";
        }

        if (investor.aadhar_number && !/^\d{12}$/.test(investor.aadhar_number.trim())) {
            validationErrors.aadhar_number = "Enter a valid 12-digit Aadhaar number.";
        }

        if (!editMode && initialInvestment.amount !== "") {
            const amount = Number(initialInvestment.amount);

            if (!Number.isFinite(amount) || amount < MIN_INVESTMENT_AMOUNT) {
                validationErrors.amount = "Minimum investment amount is ₹1,00,000.";
            }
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
                await onSave(investor);
            } else {
                await createInvestor(
                    { ...investor, investor_code: generateInvestorCode() },
                    {
                        amount: initialInvestment.amount,
                        investment_type: initialInvestment.investment_type,
                        investment_date: investor.investment_start_date
                    }
                );

                navigate("/Investor");
            }
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to save the investor."
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ background: "#FFF8F6", minHeight: "100vh", p: 3 }}>
            <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
                <Typography variant="h4" fontWeight="bold" color="#FF2F6D">
                    {editMode ? "Edit Investor" : "Add Investor"}
                </Typography>

                <Typography color="text.secondary" mb={4}>
                    {editMode
                        ? "Update investor information."
                        : "Onboard a new investor for Khushi Event Creations."}
                </Typography>

                {editMode && (
                    <Stack direction="row" spacing={1.5} mb={3}>
                        <Chip label={`Total Investment: ${formatCurrency(investor.total_investment)}`} />
                        <Chip label={`Available Balance: ${formatCurrency(investor.available_balance)}`} color="success" />
                        <Chip label={`Allocated: ${formatCurrency(investor.allocated_balance)}`} color="warning" />
                    </Stack>
                )}

                <Divider sx={{ mb: 4 }} />

                <Typography variant="h6" mb={3} color="#241B2F">
                    Investor Information
                </Typography>

                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            required
                            label="Investor Name"
                            name="investor_name"
                            value={investor.investor_name}
                            onChange={handleChange}
                            error={!!errors.investor_name}
                            helperText={errors.investor_name}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            select
                            fullWidth
                            label="Status"
                            name="status"
                            value={investor.status}
                            onChange={handleChange}
                        >
                            {INVESTOR_STATUSES.map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            required
                            label="Mobile Number"
                            name="mobile"
                            value={investor.mobile}
                            onChange={handleChange}
                            error={!!errors.mobile}
                            helperText={errors.mobile}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Alternate Mobile"
                            name="alternate_mobile"
                            value={investor.alternate_mobile}
                            onChange={handleChange}
                            error={!!errors.alternate_mobile}
                            helperText={errors.alternate_mobile}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            type="email"
                            label="Email Address"
                            name="email"
                            value={investor.email}
                            onChange={handleChange}
                            error={!!errors.email}
                            helperText={errors.email}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="PAN Number"
                            name="pan_number"
                            value={investor.pan_number}
                            onChange={handleChange}
                            error={!!errors.pan_number}
                            helperText={errors.pan_number}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Aadhaar Number"
                            name="aadhar_number"
                            value={investor.aadhar_number}
                            onChange={handleChange}
                            error={!!errors.aadhar_number}
                            helperText={errors.aadhar_number}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            type="date"
                            label="Investment Start Date"
                            name="investment_start_date"
                            value={investor.investment_start_date || ""}
                            onChange={handleChange}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    </Grid>
                </Grid>

                <Divider sx={{ my: 5 }} />

                <Typography variant="h6" mb={3} color="#241B2F">
                    Bank Details
                </Typography>

                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Account Holder Name"
                            name="bank_account_name"
                            value={investor.bank_account_name}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Bank Name"
                            name="bank_name"
                            value={investor.bank_name}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Account Number"
                            name="bank_account_number"
                            value={investor.bank_account_number}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="IFSC Code"
                            name="bank_ifsc"
                            value={investor.bank_ifsc}
                            onChange={handleChange}
                        />
                    </Grid>
                </Grid>

                <Divider sx={{ my: 5 }} />

                <Typography variant="h6" mb={3} color="#241B2F">
                    Address Information
                </Typography>

                <Grid container spacing={3}>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Address Line 1"
                            name="address_line1"
                            value={investor.address_line1}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Address Line 2"
                            name="address_line2"
                            value={investor.address_line2}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="City"
                            name="city"
                            value={investor.city}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="State"
                            name="state"
                            value={investor.state}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Postal Code"
                            name="postal_code"
                            value={investor.postal_code}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Country"
                            name="country"
                            value={investor.country}
                            onChange={handleChange}
                        />
                    </Grid>
                </Grid>

                <Divider sx={{ my: 5 }} />

                <Typography variant="h6" mb={3} color="#241B2F">
                    Agreement
                </Typography>

                <Grid container spacing={3}>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            type="url"
                            label="Agreement Document URL"
                            name="agreement_document_url"
                            value={investor.agreement_document_url || ""}
                            onChange={handleChange}
                            helperText="Link to the signed agreement or supporting document."
                        />
                    </Grid>
                </Grid>

                {!editMode && (
                    <>
                        <Divider sx={{ my: 5 }} />

                        <Typography variant="h6" mb={3} color="#241B2F">
                            Initial Investment (optional)
                        </Typography>

                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Initial Investment Amount"
                                    name="amount"
                                    value={initialInvestment.amount}
                                    onChange={handleInvestmentChange}
                                    error={!!errors.amount}
                                    helperText={errors.amount || "Leave blank to onboard without funds yet. Minimum ₹1,00,000 when provided."}
                                    slotProps={{ htmlInput: { min: MIN_INVESTMENT_AMOUNT, step: "0.01" } }}
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Investment Type"
                                    name="investment_type"
                                    value={initialInvestment.investment_type}
                                    onChange={handleInvestmentChange}
                                >
                                    {CASH_INVESTMENT_TYPES.map((type) => (
                                        <MenuItem key={type} value={type}>{type}</MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                        </Grid>
                    </>
                )}

                <Divider sx={{ my: 5 }} />

                <Typography variant="h6" mb={3} color="#241B2F">
                    Notes
                </Typography>

                <Grid container spacing={3}>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Notes"
                            name="notes"
                            value={investor.notes}
                            onChange={handleChange}
                        />
                    </Grid>
                </Grid>

                <Divider sx={{ my: 5 }} />

                <Stack direction="row" justifyContent="flex-end" spacing={2}>
                    <CommonButton
                        variant="outlined"
                        startIcon={<ArrowBackIcon />}
                        onClick={() => navigate("/Investor")}
                        disabled={loading}
                    >
                        Cancel
                    </CommonButton>

                    <CommonButton
                        variant="contained"
                        startIcon={<SaveIcon />}
                        onClick={handleSave}
                        loading={loading}
                    >
                        {editMode ? "Update Investor" : "Save Investor"}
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

export default AddInvestor;
