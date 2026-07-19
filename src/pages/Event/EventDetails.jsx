import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { primaryButtonStyle } from "../../style/buttonStyles";


import {
    Box,
    Button,
    Card,
    CardContent,
    Divider,
    Grid,
    Stack,
    Tab,
    Tabs,
    Typography
} from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import Loader from "../../components/Loader/Loader";
import CommonAlert from "../../components/CommonAlert/CommonAlert";
import CommonButton from "../../components/CommonButton/CommonButton";

import {
    getEventById
} from "../../services/eventService";

const EventDetails = () => {

    const navigate = useNavigate();

    const { id } = useParams();

    const [loading, setLoading] = useState(true);

    const [tab, setTab] = useState(0);

    const [event, setEvent] = useState(null);

    const [alert, setAlert] = useState({
        open: false,
        title: "",
        message: ""
    });

    useEffect(() => {

        loadEvent();

    }, []);

    const loadEvent = async () => {

        try {

            setLoading(true);

            const data = await getEventById(id);

            setEvent(data);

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

    const renderField = (label, value) => (

        <Grid item xs={12} md={6}>
            <Typography
                variant="caption"
                color="text.secondary"
            >
                {label}
            </Typography>

            <Typography
                variant="body1"
                fontWeight={600}
            >
                {value || "-"}
            </Typography>
        </Grid>

    );

    if (loading) {

        return <Loader />;

    }

    return (

        <Box p={3}>

            <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mb={3}
            >

                <CommonButton
                    //startIcon={<ArrowBackIcon />}
                    onClick={() => navigate("/Event")}
                >
                    Back
                </CommonButton>

                <Typography
                    variant="h4"
                    fontWeight={700}
                >
                    Event Details
                </Typography>

                <CommonButton
                    variant="contained"
                    //startIcon={<EditIcon />}
                    onClick={() => navigate(`/EditEvent/${id}`)}
                    sx={primaryButtonStyle}
                >
                    Edit Event
                </CommonButton>

            </Stack>

            <Card>

                <CardContent>

                    <Typography
                        variant="h6"
                        gutterBottom
                    >
                        {event.event_name}
                    </Typography>

                    <Typography
                        color="text.secondary"
                    >
                        {event.event_code}
                    </Typography>

                    <Divider sx={{ my: 3 }} />

                    <Tabs
                        value={tab}
                        onChange={(e, value) => setTab(value)}
                    >
                        <Tab label="Details" />
                        <Tab label="Vendors" />
                        <Tab label="Finance" />
                        <Tab label="Investors" />
                    </Tabs>

                    <Divider sx={{ mb: 3 }} />

                    {tab === 0 && (

                        <Grid container spacing={3}>

                            {renderField("Event Code", event.event_code)}

                            {renderField("Event Name", event.event_name)}

                            {renderField("Event Type", event.event_type)}

                            {renderField("Status", event.status)}

                            {renderField(
                                "Customer",
                                event.customer?.display_name
                            )}

                            {renderField(
                                "Customer Code",
                                event.customer?.customer_code
                            )}

                            {renderField(
                                "Phone",
                                event.customer?.phone
                            )}

                            {renderField(
                                "Email",
                                event.customer?.email
                            )}

                            {renderField(
                                "Event Date",
                                event.event_date
                            )}

                            {renderField(
                                "Start Time",
                                event.start_time
                            )}

                            {renderField(
                                "End Time",
                                event.end_time
                            )}

                            {renderField(
                                "Venue",
                                event.venue_name
                            )}

                            {renderField(
                                "Address",
                                event.venue_address
                            )}

                            {renderField(
                                "City",
                                event.city
                            )}

                            {renderField(
                                "State",
                                event.state
                            )}

                            {renderField(
                                "Expected Guests",
                                event.expected_guests
                            )}

                        </Grid>

                    )}

                    {tab === 1 && (

                        <Typography>
                            Vendor module coming soon...
                        </Typography>

                    )}

                    {tab === 2 && (

                        <Grid container spacing={3}>

                            {renderField(
                                "Estimated Budget",
                                `₹ ${event.estimated_budget || 0}`
                            )}

                            {renderField(
                                "Estimated Revenue",
                                `₹ ${event.estimated_revenue || 0}`
                            )}

                            {renderField(
                                "Actual Expense",
                                `₹ ${event.actual_expense || 0}`
                            )}

                            {renderField(
                                "Actual Revenue",
                                `₹ ${event.actual_revenue || 0}`
                            )}

                            {renderField(
                                "Profit / Loss",
                                `₹ ${event.profit_loss || 0}`
                            )}

                        </Grid>

                    )}

                    {tab === 3 && (

                        <Typography>
                            Investor module coming soon...
                        </Typography>

                    )}

                </CardContent>

            </Card>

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

export default EventDetails;