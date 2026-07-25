import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Box,
    Divider,
    Grid,
    MenuItem,
    Paper,
    TextField,
    Typography
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";

import CommonAlert from "../../components/CommonAlert/CommonAlert";
import CommonButton from "../../components/CommonButton/CommonButton";
import Loader from "../../components/Loader/Loader";
import Title from "../../components/Title/Title";
import {
    createVendor,
    getVendorById,
    getVendorCategories,
    updateVendor
} from "../../services/vendorService";

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
const PHONE_PATTERN = /^[0-9]{10}$/;
const STATUS_OPTIONS = ["Active", "Preferred", "Inactive", "Blacklisted"];

const EMPTY_VENDOR = {
    vendor_name: "",
    contact_person: "",
    mobile: "",
    alternate_mobile: "",
    whatsapp_number: "",
    email: "",
    website: "",
    category_id: "",
    gst_number: "",
    pan_number: "",
    bank_account_name: "",
    bank_account_number: "",
    bank_ifsc: "",
    bank_name: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    country: "",
    postal_code: "",
    status: "Active",
    blacklist_reason: "",
    notes: ""
};

const normalizeVendor = (vendor = {}) =>
    Object.fromEntries(
        Object.keys(EMPTY_VENDOR).map((key) => [
            key,
            vendor[key] ?? EMPTY_VENDOR[key]
        ])
    );

const AddVendor = ({
    editMode = false,
    vendorId = null
}) => {
    const navigate = useNavigate();

    const [initialLoading, setInitialLoading] = useState(editMode);
    const [saving, setSaving] = useState(false);
    const [categories, setCategories] = useState([]);
    const [vendor, setVendor] = useState(() => ({ ...EMPTY_VENDOR }));
    const [alert, setAlert] = useState({
        open: false,
        title: "",
        message: ""
    });

    useEffect(() => {
        let active = true;

        const loadFormData = async () => {
            try {
                setInitialLoading(true);

                const [categoryData, vendorData] = await Promise.all([
                    getVendorCategories(),
                    editMode && vendorId
                        ? getVendorById(vendorId)
                        : Promise.resolve(null)
                ]);

                if (!active) return;

                setCategories(categoryData);

                if (vendorData) {
                    setVendor(normalizeVendor(vendorData));
                }
            } catch (error) {
                if (!active) return;

                setAlert({
                    open: true,
                    title: "Error",
                    message: error.message
                });
            } finally {
                if (active) setInitialLoading(false);
            }
        };

        loadFormData();

        return () => {
            active = false;
        };
    }, [editMode, vendorId]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setVendor((currentVendor) => ({
            ...currentVendor,
            [name]: value,
            ...(name === "status" && value !== "Blacklisted"
                ? { blacklist_reason: "" }
                : {})
        }));
    };

    const validate = () => {
        if (!vendor.vendor_name.trim()) return "Vendor Name is required.";
        if (!vendor.category_id) return "Vendor Category is required.";
        if (!vendor.mobile) return "Phone Number is required.";
        if (!PHONE_PATTERN.test(vendor.mobile)) return "Phone number must be 10 digits.";

        if (vendor.alternate_mobile && !PHONE_PATTERN.test(vendor.alternate_mobile)) {
            return "Alternate phone number must be 10 digits.";
        }

        if (vendor.whatsapp_number && !PHONE_PATTERN.test(vendor.whatsapp_number)) {
            return "WhatsApp number must be 10 digits.";
        }

        if (vendor.email && !EMAIL_PATTERN.test(vendor.email)) {
            return "Invalid Email Address.";
        }

        if (vendor.status === "Blacklisted" && !vendor.blacklist_reason.trim()) {
            return "A blacklist reason is required.";
        }

        return null;
    };

    const handleSave = async () => {
        const validation = validate();

        if (validation) {
            setAlert({
                open: true,
                title: "Validation",
                message: validation
            });
            return;
        }

        try {
            setSaving(true);

            if (editMode) {
                await updateVendor(vendorId, vendor);
            } else {
                await createVendor(vendor);
            }

            setAlert({
                open: true,
                title: "Success",
                message: editMode
                    ? "Vendor updated successfully."
                    : "Vendor created successfully."
            });
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message
            });
        } finally {
            setSaving(false);
        }
    };

    const handleCloseAlert = () => {
        if (alert.title === "Success") {
            navigate("/Vendor");
        }

        setAlert({ open: false, title: "", message: "" });
    };

    if (initialLoading) return <Loader />;

    return (
        <Box>
            <Title>{editMode ? "Edit Vendor" : "Add Vendor"}</Title>

            <Paper sx={{ p: 4 }}>
                <Typography variant="h6" gutterBottom>
                    Vendor Information
                </Typography>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            required
                            label="Vendor Name"
                            name="vendor_name"
                            value={vendor.vendor_name}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            select
                            fullWidth
                            required
                            label="Vendor Category"
                            name="category_id"
                            value={vendor.category_id}
                            onChange={handleChange}
                        >
                            {categories.map((category) => (
                                <MenuItem key={category.id} value={category.id}>
                                    {category.category_name}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Contact Person"
                            name="contact_person"
                            value={vendor.contact_person}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            required
                            label="Phone"
                            name="mobile"
                            value={vendor.mobile}
                            onChange={handleChange}
                            slotProps={{ htmlInput: { inputMode: "numeric", maxLength: 10 } }}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Alternate Phone"
                            name="alternate_mobile"
                            value={vendor.alternate_mobile}
                            onChange={handleChange}
                            slotProps={{ htmlInput: { inputMode: "numeric", maxLength: 10 } }}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="WhatsApp Number"
                            name="whatsapp_number"
                            value={vendor.whatsapp_number}
                            onChange={handleChange}
                            slotProps={{ htmlInput: { inputMode: "numeric", maxLength: 10 } }}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Email"
                            name="email"
                            value={vendor.email}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Website"
                            name="website"
                            value={vendor.website}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            select
                            fullWidth
                            label="Status"
                            name="status"
                            value={vendor.status}
                            onChange={handleChange}
                        >
                            {STATUS_OPTIONS.map((status) => (
                                <MenuItem key={status} value={status}>
                                    {status}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    {vendor.status === "Blacklisted" && (
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                required
                                label="Blacklist Reason"
                                name="blacklist_reason"
                                value={vendor.blacklist_reason}
                                onChange={handleChange}
                            />
                        </Grid>
                    )}
                </Grid>

                <Typography variant="h6" sx={{ mt: 5 }} gutterBottom>
                    Business Information
                </Typography>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="GST Number"
                            name="gst_number"
                            value={vendor.gst_number}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="PAN Number"
                            name="pan_number"
                            value={vendor.pan_number}
                            onChange={handleChange}
                        />
                    </Grid>
                </Grid>

                <Typography variant="h6" sx={{ mt: 5 }} gutterBottom>
                    Address
                </Typography>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={3}>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Address"
                            name="address_line1"
                            value={vendor.address_line1}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Address Line 2"
                            name="address_line2"
                            value={vendor.address_line2}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <TextField fullWidth label="City" name="city" value={vendor.city} onChange={handleChange} />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <TextField fullWidth label="State" name="state" value={vendor.state} onChange={handleChange} />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <TextField fullWidth label="Country" name="country" value={vendor.country} onChange={handleChange} />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <TextField fullWidth label="Pincode" name="postal_code" value={vendor.postal_code} onChange={handleChange} />
                    </Grid>
                </Grid>

                <Typography variant="h6" sx={{ mt: 5 }} gutterBottom>
                    Bank Details
                </Typography>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Account Name"
                            name="bank_account_name"
                            value={vendor.bank_account_name}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Bank Name"
                            name="bank_name"
                            value={vendor.bank_name}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Account Number"
                            name="bank_account_number"
                            value={vendor.bank_account_number}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="IFSC Code"
                            name="bank_ifsc"
                            value={vendor.bank_ifsc}
                            onChange={handleChange}
                        />
                    </Grid>
                </Grid>

                <Typography variant="h6" sx={{ mt: 5 }} gutterBottom>
                    Notes
                </Typography>
                <Divider sx={{ mb: 3 }} />

                <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Notes"
                    name="notes"
                    value={vendor.notes}
                    onChange={handleChange}
                />

                <Box sx={{ display: "flex", justifyContent: "space-between", mt: 5 }}>
                    <CommonButton
                        variant="outlined"
                        startIcon={<ArrowBackIcon />}
                        onClick={() => navigate(-1)}
                        disabled={saving}
                    >
                        Cancel
                    </CommonButton>

                    <CommonButton
                        loading={saving}
                        startIcon={<SaveIcon />}
                        onClick={handleSave}
                    >
                        {editMode ? "Update Vendor" : "Save Vendor"}
                    </CommonButton>
                </Box>
            </Paper>

            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={handleCloseAlert}
            />
        </Box>
    );
};

export default AddVendor;
