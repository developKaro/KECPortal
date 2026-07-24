import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    Box,
    Grid,
    Paper,
    Typography,
    Avatar,
    CircularProgress,
    Stack,
    TextField,
    MenuItem,
    Autocomplete
} from "@mui/material";

import EventIcon from "@mui/icons-material/Event";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import HandshakeIcon from "@mui/icons-material/Handshake";

import Title from "../../components/Title/Title";
import CommonButton from "../../components/CommonButton/CommonButton";
import CommonAlert from "../../components/CommonAlert/CommonAlert";

import { getEventById } from "../../services/eventService";
import {
    getVendors,
    assignVendorToEvent,
    getVendorCategories
} from "../../services/vendorService";

const AddAssignVendor = () => {

    const navigate = useNavigate();
    const { eventId } = useParams();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [event, setEvent] = useState(null);
    const [vendors, setVendors] = useState([]);
    const [categories, setCategories] = useState([]);

    const [alert, setAlert] = useState({
        open: false,
        title: "",
        message: ""
    });

   const [formData, setFormData] = useState({
    vendor_id: "",
    vendor_name: "",
    service_category: "",
    agreed_amount: 0,
    advance_paid: 0,
    final_amount: 0,
    payment_status: "Pending",
    assignment_status: "Assigned",
    assigned_date: new Date().toISOString().split("T")[0],
    remarks: ""
});

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {

        try {

            setLoading(true);

            const [
                eventData,
                vendorData,
                categoryData
            ] = await Promise.all([
                getEventById(eventId),
                getVendors(),
                getVendorCategories()
            ]);

            setEvent(eventData);
            setVendors(vendorData);
            setCategories(categoryData);

        } catch (error) {

            setAlert({
                open: true,
                title: "Error",
                message: error.message
            });

        } finally {

            setLoading(false);

        }

    };

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => {

            const updated = {
                ...prev,
                [name]: value
            };

            updated.balance_amount =
                Number(updated.agreed_amount || 0) -
                Number(updated.advance_paid || 0);

            return updated;

        });

    };
    const validateForm = () => {

    if (!formData.vendor_id) {

        setAlert({
            open: true,
            title: "Validation",
            message: "Please select a vendor."
        });

        return false;

    }

    if (!formData.service_category_id) {

        setAlert({
            open: true,
            title: "Validation",
            message: "Please select a service category."
        });

        return false;

    }

    if (
        !formData.agreed_amount ||
        Number(formData.agreed_amount) <= 0
    ) {

        setAlert({
            open: true,
            title: "Validation",
            message: "Please enter a valid agreed amount."
        });

        return false;

    }

    if (
        Number(formData.advance_paid || 0) >
        Number(formData.agreed_amount || 0)
    ) {

        setAlert({
            open: true,
            title: "Validation",
            message: "Advance amount cannot exceed agreed amount."
        });

        return false;

    }

    return true;

};

const handleSave = async () => {

    if (!validateForm()) return;

    try {

        setSaving(true);

const payload = {
    event_id: eventId,
    vendor_id: formData.vendor_id,
    vendor_name: formData.vendor_name,
    service_category: formData.service_category,
    agreed_amount: Number(formData.agreed_amount),
    advance_paid: Number(formData.advance_paid),
    final_amount: Number(formData.final_amount),
    payment_status: formData.payment_status,
    assignment_status: formData.assignment_status,
    assigned_date: formData.assigned_date,
    remarks: formData.remarks
};

        await assignVendorToEvent(payload);

        setAlert({
            open: true,
            title: "Success",
            message: "Vendor assigned successfully."
        });

        setTimeout(() => {

            navigate(`/EventDetails/${eventId}`, {
                replace: true,
                state: {
                    activeTab: 1,
                    successMessage:
                        "Vendor assigned successfully."
                }
            });

        }, 800);

    }
    catch (error) {

        setAlert({
            open: true,
            title: "Error",
            message: error.message
        });

    }
    finally {

        setSaving(false);

    }

};

    if (loading) {

        return (

            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                height="70vh"
            >
                <CircularProgress />
            </Box>

        );

    }

    return (

        <Box>

            <Title>
                Assign Vendor
            </Title>

            <Paper
                elevation={0}
                sx={{
                    mb: 3,
                    borderRadius: 4,
                    p: 4,
                    color: "#fff",
                    background:
                        "linear-gradient(135deg,#FF2F6D,#FF8A5B)"
                }}
            >

                <Grid
                    container
                    spacing={3}
                    alignItems="center"
                >

                    <Grid item>

                        <Avatar
                            sx={{
                                width: 72,
                                height: 72,
                                bgcolor: "rgba(255,255,255,.2)"
                            }}
                        >
                            <HandshakeIcon fontSize="large" />
                        </Avatar>

                    </Grid>

                    <Grid item xs>

                        <Typography
                            variant="h4"
                            fontWeight={700}
                        >
                            {event.event_name}
                        </Typography>

                        <Typography sx={{ opacity: .9 }}>
                            {event.event_code}
                        </Typography>

                        <Stack
                            direction="row"
                            spacing={3}
                            mt={2}
                        >

                            <Box
                                display="flex"
                                alignItems="center"
                                gap={1}
                            >
                                <CalendarMonthIcon />
                                <Typography>
                                    {event.event_date}
                                </Typography>
                            </Box>

                            <Box
                                display="flex"
                                alignItems="center"
                                gap={1}
                            >
                                <LocationOnIcon />
                                <Typography>
                                    {event.city || "-"}
                                </Typography>
                            </Box>

                        </Stack>

                    </Grid>

                </Grid>

            </Paper>
                        <Paper
                sx={{
                    p: 4,
                    borderRadius: 4
                }}
            >

                <Typography
                    variant="h6"
                    fontWeight={700}
                    mb={3}
                >
                    Vendor Assignment Details
                </Typography>

                <Grid container spacing={3}>

                    {/* Vendor */}

                    <Grid item xs={12} md={6}>

                        <Autocomplete
                            options={vendors}
                            value={
                                vendors.find(
                                    x => x.id === formData.vendor_id
                                ) || null
                            }
                            getOptionLabel={(option) =>
                                option.vendor_name || ""
                            }
                            onChange={(e, value) =>

                                setFormData(prev => ({
                                    ...prev,
                                    vendor_id: value?.id || ""
                                }))

                            }
                            renderInput={(params) => (

                                <TextField
                                    {...params}
                                    required
                                    label="Vendor"
                                    placeholder="Search Vendor"
                                />

                            )}
                        />

                    </Grid>

                    {/* Service Category */}

                    <Grid item xs={12} md={6}>

                        <TextField
                            select
                            fullWidth
                            required
                            label="Service Category"
                            name="service_category_id"
                            value={formData.service_category_id}
                            onChange={handleChange}
                        >

                            {categories.map(category => (

                                <MenuItem
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.category_name}
                                </MenuItem>

                            ))}

                        </TextField>

                    </Grid>

                    {/* Vendor Details */}

                    {formData.vendor_id && (() => {

                        const vendor = vendors.find(
                            x => x.id === formData.vendor_id
                        );

                        if (!vendor) return null;

                        return (

                            <Grid item xs={12}>

                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 3,
                                        borderRadius: 3,
                                        bgcolor: "#fafafa"
                                    }}
                                >

                                    <Typography
                                        variant="subtitle1"
                                        fontWeight={700}
                                        mb={2}
                                    >
                                        Vendor Information
                                    </Typography>

                                    <Grid container spacing={3}>

                                        <Grid item xs={12} md={3}>
                                            <Typography color="text.secondary">
                                                Vendor Code
                                            </Typography>

                                            <Typography fontWeight={600}>
                                                {vendor.vendor_code}
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={12} md={3}>
                                            <Typography color="text.secondary">
                                                Vendor Name
                                            </Typography>

                                            <Typography fontWeight={600}>
                                                {vendor.vendor_name}
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={12} md={3}>
                                            <Typography color="text.secondary">
                                                Category
                                            </Typography>

                                            <Typography fontWeight={600}>
                                                {vendor.vendor_categories
                                                    ?.category_name || "-"}
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={12} md={3}>
                                            <Typography color="text.secondary">
                                                Status
                                            </Typography>

                                            <Typography fontWeight={600}>
                                                {vendor.is_active
                                                    ? "Active"
                                                    : "Inactive"}
                                            </Typography>
                                        </Grid>

                                    </Grid>

                                </Paper>

                            </Grid>

                        );

                    })()}

                    {/* Agreed Amount */}

                    <Grid item xs={12} md={4}>

                        <TextField
                            fullWidth
                            required
                            type="number"
                            label="Agreed Amount"
                            name="agreed_amount"
                            value={formData.agreed_amount}
                            onChange={handleChange}
                        />

                    </Grid>

                    {/* Advance */}

                    <Grid item xs={12} md={4}>

                        <TextField
                            fullWidth
                            type="number"
                            label="Advance Paid"
                            name="advance_paid"
                            value={formData.advance_paid}
                            onChange={handleChange}
                        />

                    </Grid>

                    {/* Balance */}

                    <Grid item xs={12} md={4}>

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                height: "100%",
                                borderRadius: 2,
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center"
                            }}
                        >

                            <Typography color="text.secondary">
                                Balance Amount
                            </Typography>

                            <Typography
                                variant="h6"
                                fontWeight={700}
                                color="primary"
                            >
                                ₹{" "}
                                {Number(
                                    formData.balance_amount || 0
                                ).toLocaleString()}
                            </Typography>

                        </Paper>

                    </Grid>

                    {/* Expected Date */}

                    <Grid item xs={12} md={6}>

                        <TextField
                            fullWidth
                            type="date"
                            label="Expected Completion"
                            name="expected_date"
                            value={formData.expected_date}
                            onChange={handleChange}
                            InputLabelProps={{
                                shrink: true
                            }}
                        />

                    </Grid>

                    {/* Status */}

                    <Grid item xs={12} md={6}>

                        <TextField
                            select
                            fullWidth
                            label="Status"
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                        >

                            <MenuItem value="Assigned">
                                Assigned
                            </MenuItem>

                            <MenuItem value="In Progress">
                                In Progress
                            </MenuItem>

                            <MenuItem value="Completed">
                                Completed
                            </MenuItem>

                            <MenuItem value="Cancelled">
                                Cancelled
                            </MenuItem>

                        </TextField>

                    </Grid>

                    {/* Notes */}

                    <Grid item xs={12}>

                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Notes"
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                        />

                    </Grid>

                </Grid>

            </Paper>

            <Box
                mt={4}
                display="flex"
                justifyContent="flex-end"
                gap={2}
            >

                <CommonButton
                    variant="outlined"
                    onClick={() => navigate(-1)}
                >
                    Cancel
                </CommonButton>

                <CommonButton
                    loading={saving}
                    onClick={handleSave}
                >
                    Assign Vendor
                </CommonButton>

            </Box>
                        {/* ==========================
                    COMMON ALERT
            ========================== */}

            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() =>
                    setAlert({
                        open: false,
                        title: "",
                        message: ""
                    })
                }
            />

        </Box>

    );

};

export default AddAssignVendor;