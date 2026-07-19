import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CommonAlert from "../../components/CommonAlert/CommonAlert";

import {
    Box,
    Typography,
    Paper,
    Divider,
    Grid,
    Stack,
    TextField,
    MenuItem,
    Button,
    Autocomplete
} from "@mui/material";

import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import Loader from "../../components/Loader/Loader";

import {
    createEvent,
    getCustomersLookup
} from "../../services/eventService";

import { generateEventCode } from "../../utils/eventCode";
import EditEvent from "./EditEvent";

const defaultEvent = {

    //event_code: generateEventCode(),

    event_name: "",

    event_type: "Wedding",

    primary_customer_id: null,

    event_date: "",

    start_time: "",

    end_time: "",

    venue_name: "",

    venue_address: "",

    city: "",

    state: "",

    expected_guests: 0,

    estimated_budget: 0,

    estimated_revenue: 0,

    actual_expense: 0,

    actual_revenue: 0,

    profit_loss: 0,

    progress_percent: 0,

    status: "Planning"

    //notes: ""

};

const AddEvent = ({
    editMode = false,
    event: eventData = null,
    onSave = null
}) => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const [customers, setCustomers] = useState([]);

    const [event, setEvent] = useState(eventData || defaultEvent);

    const [errors, setErrors] = useState({});

    const [alert, setAlert] = useState({
        open: false,
        title: "",
        message: ""
    });

    useEffect(() => {

        loadCustomers();

    }, []);

    useEffect(() => {

        if (eventData) {

            setEvent(eventData);

        }

    }, [eventData]);

    const loadCustomers = async () => {

        try {

            const data = await getCustomersLookup();

            setCustomers(data || []);

        }

        catch (error) {

            alert(

                error.message
            );

        }

    };

    const handleChange = (eventObj) => {

        const { name, value } = eventObj.target;

        setEvent((previous) => ({

            ...previous,

            [name]: value

        }));

        setErrors((previous) => ({

            ...previous,

            [name]: ""

        }));

    };

    const handleCustomerChange = (selectedCustomer) => {

        setEvent((previous) => ({

            ...previous,

            primary_customer_id: selectedCustomer?.id || null

        }));

    };

    const validateForm = () => {

        const validationErrors = {};

        if (!event.event_name.trim()) {

            validationErrors.event_name =
                "Event Name is required.";

        }

        if (!event.primary_customer_id) {

            validationErrors.primary_customer_id =
                "Customer is required.";

        }

        if (!event.event_date) {

            validationErrors.event_date =
                "Event Date is required.";

        }

        if (!event.event_type) {

            validationErrors.event_type =
                "Event Type is required.";

        }

        if (!event.status) {

            validationErrors.status =
                "Status is required.";

        }

        if (!event.venue_name.trim()) {

            validationErrors.venue_name =
                "Venue Name is required.";

        }

        if (Number(event.expected_guests) < 0) {

            validationErrors.expected_guests =
                "Guests cannot be negative.";

        }

        if (Number(event.estimated_budget) < 0) {

            validationErrors.estimated_budget =
                "Budget cannot be negative.";

        }

        setErrors(validationErrors);

        return Object.keys(validationErrors).length === 0;

    };

    const handleSave = async () => {

        try {

            setLoading(true);

            if (editMode) {



                await onSave(event);
                setAlert({
                    open: true,
                    title: "Success",
                    message: "Event Updated successfully."
                });


            } else {

                await createEvent(event);
                setAlert({
                    open: true,
                    title: "Success",
                    message: "Event saved successfully."
                });


            }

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

    if (loading) {

        return <Loader />;

    }

    return (

        <Box
            sx={{
                p: 3,
                background: "#FFF8F6"
            }}
        >

            <Paper
                elevation={3}
                sx={{
                    p: 4,
                    borderRadius: 3
                }}
            >
                <Typography variant="h4">
                    {editMode ? "Edit Event" : "Add Event"}
                </Typography>

                <Typography color="text.secondary">
                    {editMode
                        ? "Update event details."
                        : "Create a new event."}
                </Typography>

                <Divider sx={{ mb: 4 }} />

                {/* Event Information */}

                <Typography
                    variant="h6"
                    color="#241B2F"
                    mb={3}
                >
                    Event Information
                </Typography>

                <Grid container spacing={3}>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Event Code"
                            value={event.event_code}
                            InputProps={{
                                readOnly: editMode
                            }}
                        />
                    </Grid>

                    <Grid item xs={12} md={8}>
                        <TextField
                            fullWidth
                            required
                            label="Event Name"
                            name="event_name"
                            value={event.event_name}
                            onChange={handleChange}
                            error={!!errors.event_name}
                            helperText={errors.event_name}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            select
                            fullWidth
                            required
                            label="Event Type"
                            name="event_type"
                            value={event.event_type}
                            onChange={handleChange}
                            error={!!errors.event_type}
                            helperText={errors.event_type}
                        >
                            <MenuItem value="Wedding">Wedding</MenuItem>
                            <MenuItem value="Reception">Reception</MenuItem>
                            <MenuItem value="Birthday">Birthday</MenuItem>
                            <MenuItem value="Engagement">Engagement</MenuItem>
                            <MenuItem value="Corporate">Corporate</MenuItem>
                            <MenuItem value="Baby Shower">Baby Shower</MenuItem>
                            <MenuItem value="House Warming">House Warming</MenuItem>
                            <MenuItem value="Other">Other</MenuItem>
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={8}>
                        <Autocomplete
                            options={customers}
                            getOptionLabel={(option) =>
                                option.display_name || ""
                            }
                            value={
                                customers.find(
                                    (c) =>
                                        c.id === event.primary_customer_id
                                ) || null
                            }
                            onChange={(e, value) =>
                                handleCustomerChange(value)
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    required
                                    label="Primary Customer"
                                    error={!!errors.primary_customer_id}
                                    helperText={
                                        errors.primary_customer_id
                                    }
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            required
                            type="date"
                            label="Event Date"
                            name="event_date"
                            value={event.event_date}
                            onChange={handleChange}
                            error={!!errors.event_date}
                            helperText={errors.event_date}
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            type="time"
                            label="Start Time"
                            name="start_time"
                            value={event.start_time}
                            onChange={handleChange}
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            type="time"
                            label="End Time"
                            name="end_time"
                            value={event.end_time}
                            onChange={handleChange}
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                </Grid>

                <Divider sx={{ my: 5 }} />

                {/* Venue Information */}

                <Typography
                    variant="h6"
                    color="#241B2F"
                    mb={3}
                >
                    Venue Information
                </Typography>

                <Grid container spacing={3}>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            required
                            label="Venue Name"
                            name="venue_name"
                            value={event.venue_name}
                            onChange={handleChange}
                            error={!!errors.venue_name}
                            helperText={errors.venue_name}
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Venue Address"
                            name="venue_address"
                            value={event.venue_address}
                            onChange={handleChange}
                            multiline
                            rows={3}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="City"
                            name="city"
                            value={event.city}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="State"
                            name="state"
                            value={event.state}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Expected Guests"
                            name="expected_guests"
                            value={event.expected_guests}
                            onChange={handleChange}
                            error={!!errors.expected_guests}
                            helperText={errors.expected_guests}
                        />
                    </Grid>

                </Grid>

                <Divider sx={{ my: 5 }} />

                {/* Financial Information */}

                <Typography
                    variant="h6"
                    color="#241B2F"
                    mb={3}
                >
                    Financial Information
                </Typography>

                <Grid container spacing={3}>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Estimated Budget"
                            name="estimated_budget"
                            value={event.estimated_budget}
                            onChange={handleChange}
                            error={!!errors.estimated_budget}
                            helperText={errors.estimated_budget}
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Estimated Revenue"
                            name="estimated_revenue"
                            value={event.estimated_revenue}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Actual Expense"
                            name="actual_expense"
                            value={event.actual_expense}
                            onChange={handleChange}
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Actual Revenue"
                            name="actual_revenue"
                            value={event.actual_revenue}
                            onChange={handleChange}
                        />
                    </Grid>

                </Grid>

                <Divider sx={{ my: 5 }} />

                {/* Status */}

                <Typography
                    variant="h6"
                    color="#241B2F"
                    mb={3}
                >
                    Status
                </Typography>

                <Grid container spacing={3}>

                    <Grid item xs={12} md={4}>
                        <TextField
                            select
                            fullWidth
                            label="Status"
                            name="status"
                            value={event.status}
                            onChange={handleChange}
                            error={!!errors.status}
                            helperText={errors.status}
                        >
                            <MenuItem value="Planning">Planning</MenuItem>
                            <MenuItem value="Confirmed">Confirmed</MenuItem>
                            <MenuItem value="In Progress">In Progress</MenuItem>
                            <MenuItem value="Completed">Completed</MenuItem>
                            <MenuItem value="Cancelled">Cancelled</MenuItem>
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            type="number"
                            label="Progress (%)"
                            name="progress_percent"
                            value={event.progress_percent}
                            onChange={handleChange}
                            inputProps={{
                                min: 0,
                                max: 100
                            }}
                        />
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            label="Profit / Loss"
                            value={
                                Number(event.actual_revenue || 0) -
                                Number(event.actual_expense || 0)
                            }
                            InputProps={{
                                readOnly: true
                            }}
                        />
                    </Grid>

                </Grid>

                <Divider sx={{ my: 5 }} />

                {/* Notes */}

                <Typography
                    variant="h6"
                    color="#241B2F"
                    mb={3}
                >
                    Additional Notes
                </Typography>

                <TextField
                    fullWidth
                    multiline
                    rows={5}
                    label="Notes"
                    name="notes"
                    value={event.notes}
                    onChange={handleChange}
                />

                <Divider sx={{ my: 5 }} />

                <Stack
                    direction="row"
                    justifyContent="flex-end"
                    spacing={2}
                >

                    <Button
                        variant="outlined"
                        startIcon={<ArrowBackIcon />}
                        onClick={() => navigate("/Event")}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        startIcon={<SaveIcon />}
                        disabled={loading}
                        onClick={handleSave}
                        sx={{
                            background:
                                "linear-gradient(90deg,#FF2F6D,#FF8A5B)",
                            px: 4,
                            "&:hover": {
                                background:
                                    "linear-gradient(90deg,#E61E5C,#FF7846)"
                            }
                        }}
                    >
                        {loading
                            ? (editMode ? "Updating..." : "Saving...")
                            : (editMode ? "Update Event" : "Save Event")}
                    </Button>

                </Stack>

            </Paper>
            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() => {

                    const isSuccess = alert.title === "Success";

                    setAlert({
                        open: false,
                        title: "",
                        message: ""
                    });

                    if (isSuccess) {

                        navigate("/Event");

                    }

                }}
            />

        </Box>

    );

};

export default AddEvent;