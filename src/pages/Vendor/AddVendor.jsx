
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Box,
    Paper,
    Grid,
    TextField,
    MenuItem,
    Typography,
    Divider,
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";

import Title from "../../components/Title/Title";
import CommonButton from "../../components/CommonButton/CommonButton";
import CommonAlert from "../../components/CommonAlert/CommonAlert";
import {
    createVendor,
    updateVendor,
    getVendorById,
    getVendorCategories
} from "../../services/vendorService";

const AddVendor = ({
    editMode = false,
    vendorId = null
}) => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);

    const [alert, setAlert] = useState({
        open: false,
        title: "",
        message: ""
    });

    const [vendor, setVendor] = useState({
        vendor_name: "",
        contact_person: "",
        mobile: "",
        alternate_mobile: "",
        whatsapp_number: "",
        email: "",
        website: "",
        category_id: null,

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
        notes: ""
    });
    useEffect(() => {

        if (editMode && vendorId) {
            loadVendor();
        }

    }, [editMode, vendorId]);

    useEffect(() => {

        loadCategories();

        if (editMode && vendorId) {
            loadVendor();
        }

    }, []);

    const loadCategories = async () => {

        try {

            const data = await getVendorCategories();

            setCategories(data);

        } catch (error) {

            setAlert({
                open: true,
                title: "Error",
                message: error.message
            });

        }

    };

    const loadVendor = async () => {

        try {

            setLoading(true);

            const data = await getVendorById(vendorId);

            setVendor(data);

        }
        catch (error) {

            setAlert({
                open: true,
                title: "Error",
                message: error.message
            });

        }
        finally {

            setLoading(false);

        }

    };
    const handleChange = (e) => {

        const { name, value } = e.target;

        setVendor((prev) => ({
            ...prev,
            [name]: value
        }));

    };

    const validate = () => {

        if (!vendor.vendor_name.trim())
            return "Vendor Name is required.";

        if (!vendor.category_id)
            return "Vendor Type is required.";


        if (!vendor.mobile)
            return "Phone Number is required.";

        if (!/^[0-9]{10}$/.test(vendor.mobile))
            return "Phone number must be 10 digits.";

        if (
            vendor.email &&
            !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(vendor.email)
        )
            return "Invalid Email Address.";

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

            setLoading(true);
            setAlert({
                open: true,
                title: "Success",
                message: editMode
                    ? "Vendor updated successfully."
                    : "Vendor created successfully."
            });
            if (editMode) {


                await updateVendor(vendorId, vendor);

            } else {

                await createVendor(vendor);

            }




        }
        catch (error) {

            setAlert({
                open: true,
                title: "Error",
                message: error.message
            });

        }
        finally {

            setLoading(false);

        }

    };

    const handleCloseAlert = () => {

        if (alert.title === "Success") {

            navigate("/Vendor");

        }

        setAlert({
            open: false,
            title: "",
            message: ""
        });

    };

    return (

        <Box>

            <Title>
                {editMode ? "Edit Vendor" : "Add Vendor"}
            </Title>

            <Paper sx={{ p: 4 }}>

                <Typography variant="h6" gutterBottom>
                    Vendor Information
                </Typography>

                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={3}>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Vendor Name"
                            name="vendor_name"
                            value={vendor.vendor_name}
                            onChange={handleChange}
                            required
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            select
                            fullWidth
                            required
                            label="Vendor Category"
                            name="category_id"
                            value={vendor.category_id || ""}
                            onChange={handleChange}
                        >
                            {categories.map((category) => (
                                <MenuItem
                                    key={category.id}
                                    value={category.id}
                                >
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
                            label="Phone"
                            name="mobile"
                            value={vendor.mobile}
                            onChange={handleChange}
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
                    <Grid>
                        <TextField
                            fullWidth
                            label="Address Line 2"
                            name="address_line2"
                            value={vendor.address_line2}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="City"
                            name="city"
                            value={vendor.city}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="State"
                            name="state"
                            value={vendor.state}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Pincode"
                            name="postal_code"
                            value={vendor.postal_code}
                            onChange={handleChange}
                        />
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
                            name="account_name"
                            value={vendor.account_name}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Bank Name"
                            name="bank_account_name"
                            value={vendor.bank_account_name}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Account Number"
                            name="bank_account_name"
                            value={vendor.bank_account_name}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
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

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mt: 5
                    }}
                >

                    <CommonButton
                        startIcon={<ArrowBackIcon />}
                        onClick={() => navigate(-1)}
                    >
                        Cancel
                    </CommonButton>

                    <CommonButton
                        loading={loading}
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