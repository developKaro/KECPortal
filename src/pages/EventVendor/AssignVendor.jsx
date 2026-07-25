import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    Alert,
    Autocomplete,
    Avatar,
    Box,
    CircularProgress,
    Grid,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography
} from "@mui/material";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import HandshakeIcon from "@mui/icons-material/Handshake";
import LocationOnIcon from "@mui/icons-material/LocationOn";

import CommonAlert from "../../components/CommonAlert/CommonAlert";
import CommonButton from "../../components/CommonButton/CommonButton";
import Title from "../../components/Title/Title";
import { getEventById } from "../../services/eventService";
import {
    assignVendorToEvent,
    getAssignableVendors,
    getVendorCategories,
    getVendorSchedulingConflicts
} from "../../services/vendorService";
import { formatCurrency } from "../../utils/format";

const EMPTY_ASSIGNMENT = {
    vendor_id: "",
    vendor_name: "",
    service_category: "",
    agreed_amount: "",
    advance_paid: "",
    final_amount: "",
    assignment_status: "Assigned",
    assigned_date: new Date().toISOString().split("T")[0],
    remarks: ""
};

const ASSIGNMENT_STATUSES = [
    "Assigned",
    "In Progress",
    "Completed",
    "Cancelled"
];

const AddAssignVendor = () => {
    const navigate = useNavigate();
    const { eventId } = useParams();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [checkingConflicts, setCheckingConflicts] = useState(false);
    const [event, setEvent] = useState(null);
    const [vendors, setVendors] = useState([]);
    const [categories, setCategories] = useState([]);
    const [conflicts, setConflicts] = useState([]);
    const [formData, setFormData] = useState(() => ({ ...EMPTY_ASSIGNMENT }));
    const [alert, setAlert] = useState({
        open: false,
        title: "",
        message: ""
    });

    useEffect(() => {
        let active = true;

        const loadData = async () => {
            try {
                setLoading(true);

                const [eventData, vendorData, categoryData] = await Promise.all([
                    getEventById(eventId),
                    getAssignableVendors(),
                    getVendorCategories()
                ]);

                if (!active) return;

                setEvent(eventData);
                setVendors(vendorData);
                setCategories(categoryData);
            } catch (error) {
                if (!active) return;

                setAlert({
                    open: true,
                    title: "Error",
                    message: error.message
                });
            } finally {
                if (active) setLoading(false);
            }
        };

        loadData();

        return () => {
            active = false;
        };
    }, [eventId]);

    useEffect(() => {
        let active = true;

        if (!formData.vendor_id || !event?.event_date) {
            setConflicts([]);
            return () => {
                active = false;
            };
        }

        const loadConflicts = async () => {
            try {
                setCheckingConflicts(true);

                const data = await getVendorSchedulingConflicts({
                    vendorId: formData.vendor_id,
                    eventId,
                    eventDate: event.event_date
                });

                if (active) setConflicts(data);
            } catch (error) {
                if (!active) return;

                setConflicts([]);
                setAlert({
                    open: true,
                    title: "Availability Check",
                    message: `Vendor availability could not be checked: ${error.message}`
                });
            } finally {
                if (active) setCheckingConflicts(false);
            }
        };

        loadConflicts();

        return () => {
            active = false;
        };
    }, [event?.event_date, eventId, formData.vendor_id]);

    const selectedVendor = useMemo(
        () => vendors.find((vendor) => vendor.id === formData.vendor_id) || null,
        [formData.vendor_id, vendors]
    );

    const payableAmount = Number(formData.final_amount || 0) ||
        Number(formData.agreed_amount || 0);
    const balanceAmount = Math.max(
        payableAmount - Number(formData.advance_paid || 0),
        0
    );

    const handleChange = (changeEvent) => {
        const { name, value } = changeEvent.target;

        setFormData((currentData) => ({
            ...currentData,
            [name]: value
        }));
    };

    const handleVendorChange = (_, vendor) => {
        setFormData((currentData) => ({
            ...currentData,
            vendor_id: vendor?.id || "",
            vendor_name: vendor?.vendor_name || "",
            service_category: vendor?.vendor_categories?.category_name || ""
        }));
    };

    const validateForm = () => {
        if (!formData.vendor_id) return "Please select a vendor.";
        if (!formData.service_category) return "Please select a service category.";

        if (!formData.agreed_amount || Number(formData.agreed_amount) <= 0) {
            return "Please enter a valid agreed amount.";
        }

        if (formData.final_amount && Number(formData.final_amount) <= 0) {
            return "Final amount must be greater than zero.";
        }

        if (Number(formData.advance_paid || 0) < 0) {
            return "Advance amount cannot be negative.";
        }

        if (Number(formData.advance_paid || 0) > payableAmount) {
            return "Advance amount cannot exceed the payable amount.";
        }

        if (!formData.assigned_date) return "Assigned date is required.";

        return null;
    };

    const handleSave = async () => {
        if (saving) return;

        const validationMessage = validateForm();

        if (validationMessage) {
            setAlert({
                open: true,
                title: "Validation",
                message: validationMessage
            });
            return;
        }

        if (conflicts.length > 0) {
            const confirmed = window.confirm(
                "This vendor is already assigned to another event on the same date. Continue with the management override?"
            );

            if (!confirmed) return;
        }

        try {
            setSaving(true);

            await assignVendorToEvent({
                ...formData,
                event_id: eventId
            });

            navigate(`/EventDetails/${eventId}`, {
                replace: true,
                state: {
                    activeTab: 1,
                    successMessage: "Vendor assigned successfully."
                }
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

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="70vh">
                <CircularProgress />
            </Box>
        );
    }

    if (!event) {
        return (
            <Box>
                <Title>Assign Vendor</Title>
                <Paper sx={{ p: 4, textAlign: "center" }}>
                    <Typography variant="h6">Event unavailable</Typography>
                    <Typography color="text.secondary" sx={{ my: 2 }}>
                        The event could not be loaded. Return to the event list and try again.
                    </Typography>
                    <CommonButton onClick={() => navigate("/Event")}>Back to Events</CommonButton>
                </Paper>
                <CommonAlert
                    {...alert}
                    onClose={() => setAlert({ open: false, title: "", message: "" })}
                />
            </Box>
        );
    }

    return (
        <Box>
            <Title>Assign Vendor</Title>

            <Paper
                elevation={0}
                sx={{
                    mb: 3,
                    borderRadius: 4,
                    p: 4,
                    color: "#fff",
                    background: "linear-gradient(135deg,#FF2F6D,#FF8A5B)"
                }}
            >
                <Grid container spacing={3} alignItems="center">
                    <Grid item>
                        <Avatar sx={{ width: 72, height: 72, bgcolor: "rgba(255,255,255,.2)" }}>
                            <HandshakeIcon fontSize="large" />
                        </Avatar>
                    </Grid>
                    <Grid item xs>
                        <Typography variant="h4" fontWeight={700}>
                            {event.event_name}
                        </Typography>
                        <Typography sx={{ opacity: 0.9 }}>{event.event_code}</Typography>
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={3} mt={2}>
                            <Box display="flex" alignItems="center" gap={1}>
                                <CalendarMonthIcon />
                                <Typography>{event.event_date}</Typography>
                            </Box>
                            <Box display="flex" alignItems="center" gap={1}>
                                <LocationOnIcon />
                                <Typography>{event.city || "-"}</Typography>
                            </Box>
                        </Stack>
                    </Grid>
                </Grid>
            </Paper>

            <Paper sx={{ p: 4, borderRadius: 4 }}>
                <Typography variant="h6" fontWeight={700} mb={3}>
                    Vendor Assignment Details
                </Typography>

                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        <Autocomplete
                            options={vendors}
                            value={selectedVendor}
                            getOptionLabel={(option) => option.vendor_name || ""}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            onChange={handleVendorChange}
                            renderOption={(props, option) => (
                                <li {...props} key={option.id}>
                                    {option.vendor_name}
                                    {option.status === "Preferred" ? " • Preferred" : ""}
                                </li>
                            )}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    required
                                    label="Vendor"
                                    placeholder="Search Vendor"
                                    helperText={vendors.length === 0
                                        ? "No active or preferred vendors are available."
                                        : "Preferred and higher-rated vendors appear first."}
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            select
                            fullWidth
                            required
                            label="Service Category"
                            name="service_category"
                            value={formData.service_category}
                            onChange={handleChange}
                        >
                            {categories.map((category) => (
                                <MenuItem key={category.id} value={category.category_name}>
                                    {category.category_name}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    {selectedVendor && (
                        <Grid item xs={12}>
                            <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, bgcolor: "#fafafa" }}>
                                <Typography variant="subtitle1" fontWeight={700} mb={2}>
                                    Vendor Information
                                </Typography>
                                <Grid container spacing={3}>
                                    <Grid item xs={12} md={3}>
                                        <Typography color="text.secondary">Vendor Code</Typography>
                                        <Typography fontWeight={600}>{selectedVendor.vendor_code || "-"}</Typography>
                                    </Grid>
                                    <Grid item xs={12} md={3}>
                                        <Typography color="text.secondary">Category</Typography>
                                        <Typography fontWeight={600}>
                                            {selectedVendor.vendor_categories?.category_name || "-"}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={3}>
                                        <Typography color="text.secondary">Status</Typography>
                                        <Typography fontWeight={600}>{selectedVendor.status}</Typography>
                                    </Grid>
                                    <Grid item xs={12} md={3}>
                                        <Typography color="text.secondary">Average Rating</Typography>
                                        <Typography fontWeight={600}>
                                            {Number(selectedVendor.average_rating || 0).toFixed(1)} / 5
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Paper>
                        </Grid>
                    )}

                    {checkingConflicts && (
                        <Grid item xs={12}>
                            <Alert severity="info">Checking vendor availability…</Alert>
                        </Grid>
                    )}

                    {!checkingConflicts && conflicts.length > 0 && (
                        <Grid item xs={12}>
                            <Alert severity="warning">
                                This vendor is already assigned to {conflicts.length} other event{conflicts.length === 1 ? "" : "s"} on this date: {conflicts.map((conflict) => conflict.events?.event_name).filter(Boolean).join(", ")}. Management can review and override this warning when saving.
                            </Alert>
                        </Grid>
                    )}

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            required
                            type="number"
                            label="Agreed Amount"
                            name="agreed_amount"
                            value={formData.agreed_amount}
                            onChange={handleChange}
                            slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Final Amount"
                            name="final_amount"
                            value={formData.final_amount}
                            onChange={handleChange}
                            helperText="Defaults to agreed amount"
                            slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Advance Paid"
                            name="advance_paid"
                            value={formData.advance_paid}
                            onChange={handleChange}
                            slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <Paper
                            variant="outlined"
                            sx={{ p: 2.5, borderRadius: 2, bgcolor: "#FFF8F6" }}
                        >
                            <Typography color="text.secondary">Pending Amount</Typography>
                            <Typography variant="h6" fontWeight={700} color="primary">
                                {formatCurrency(balanceAmount)}
                            </Typography>
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            required
                            type="date"
                            label="Assigned Date"
                            name="assigned_date"
                            value={formData.assigned_date}
                            onChange={handleChange}
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            select
                            fullWidth
                            label="Status"
                            name="assignment_status"
                            value={formData.assignment_status}
                            onChange={handleChange}
                        >
                            {ASSIGNMENT_STATUSES.map((status) => (
                                <MenuItem key={status} value={status}>{status}</MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Notes"
                            name="remarks"
                            value={formData.remarks}
                            onChange={handleChange}
                        />
                    </Grid>
                </Grid>
            </Paper>

            <Box mt={4} display="flex" justifyContent="flex-end" gap={2}>
                <CommonButton
                    variant="outlined"
                    onClick={() => navigate(-1)}
                    disabled={saving}
                >
                    Cancel
                </CommonButton>
                <CommonButton loading={saving} onClick={handleSave}>
                    Assign Vendor
                </CommonButton>
            </Box>

            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() => setAlert({ open: false, title: "", message: "" })}
            />
        </Box>
    );
};

export default AddAssignVendor;
