import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCustomerEvents } from "../../services/eventService";
import {
    DataGrid,
    GridToolbar
} from "@mui/x-data-grid";

import {
    Box,
    Paper,
    Typography,
    Stack,
    Button,
    Tabs,
    Tab,
    Avatar,
    Chip,
    Divider
} from "@mui/material";

import { styled } from "@mui/material/styles";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PersonIcon from "@mui/icons-material/Person";

import Loader from "../../components/Loader/Loader";

import {
    getCustomerById,
    deleteCustomer
} from "../../services/customerService";

const Page = styled(Box)({
    background: "#FFF8F6",
    minHeight: "100vh",
    padding: 24
});

const HeaderCard = styled(Paper)({
    padding: 24,
    borderRadius: 16,
    marginBottom: 24
});

const ProfileSection = styled(Box)({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 20
});

const ProfileLeft = styled(Box)({
    display: "flex",
    alignItems: "center",
    gap: 20
});

const ProfileInfo = styled(Box)({
    display: "flex",
    flexDirection: "column",
    gap: 6
});

const ActionSection = styled(Stack)({
    display: "flex",
    flexDirection: "row",
    gap: 12
});

const StyledTabs = styled(Tabs)({
    marginTop: 20
});

const columns = [
    {
        field: "event_code",
        headerName: "Event Code",
        width: 150,
    },
    {
        field: "event_name",
        headerName: "Event Name",
        flex: 1,
    },
    {
        field: "event_type",
        headerName: "Type",
        width: 150,
    },
    {
        field: "event_date",
        headerName: "Event Date",
        width: 150,
    },
    {
        field: "status",
        headerName: "Status",
        width: 120,
    },
];

const InfoItem = ({ label, value }) => (
    <Box>

        <Typography
            variant="caption"
            color="text.secondary"
        >
            {label}
        </Typography>

        <Typography
            variant="body1"
            fontWeight={500}
        >
            {value || "-"}
        </Typography>

    </Box>
);
const CustomerDetails = () => {

    const navigate = useNavigate();
    const { id } = useParams();

    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState(0);
    const [customer, setCustomer] = useState(null);
    const [events, setEvents] = useState([]);
    const [eventsLoading, setEventsLoading] = useState(false);

    useEffect(() => {
        loadCustomer();
    }, []);

    const loadCustomer = async () => {

        try {

            setLoading(true);

            const data = await getCustomerById(id);

            setCustomer(data);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }

    };
    useEffect(() => {
        if (tab === 1) {
            loadEvents();
        }
    }, [tab]);
    const loadEvents = async () => {
        try {
            setEventsLoading(true);

            const data = await getCustomerEvents(id);

            setEvents(data || []);
        } catch (error) {
            console.error(error);
        } finally {
            setEventsLoading(false);
        }
    };
    const handleDelete = async () => {

        const confirmDelete = window.confirm(
            "Delete this customer?"
        );

        if (!confirmDelete) return;

        try {

            await deleteCustomer(id);

            navigate("/Customer");

        } catch (error) {

            alert(error.message);

        }

    };

    if (loading) {
        return <Loader />;
    }

    return (

        <Page>

            <HeaderCard elevation={3}>

                <ProfileSection>

                    <ProfileLeft>

                        <Avatar
                            sx={{
                                width: 80,
                                height: 80,
                                bgcolor: "#FF2F6D"
                            }}
                        >
                            <PersonIcon sx={{ fontSize: 40 }} />
                        </Avatar>

                        <ProfileInfo>

                            <Typography
                                variant="h4"
                                fontWeight={700}
                            >
                                {customer.display_name}
                            </Typography>

                            <Typography
                                color="text.secondary"
                            >
                                {customer.customer_code}
                            </Typography>

                            <Stack
                                direction="row"
                                spacing={1}
                            >

                                <Chip
                                    label={customer.customer_status}
                                    color="success"
                                />

                                <Chip
                                    label={customer.lead_stage}
                                    color="primary"
                                />

                            </Stack>

                        </ProfileInfo>

                    </ProfileLeft>

                    <ActionSection>

                        <Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate("/Customer")}
                        >
                            Back
                        </Button>

                        <Button
                            variant="contained"
                            color="warning"
                            startIcon={<EditIcon />}
                            onClick={() =>
                                navigate(`/EditCustomer/${id}`)
                            }
                        >
                            Edit
                        </Button>

                        <Button
                            variant="contained"
                            color="error"
                            startIcon={<DeleteIcon />}
                            onClick={handleDelete}
                        >
                            Delete
                        </Button>

                    </ActionSection>

                </ProfileSection>

                <Divider sx={{ my: 3 }} />

                <StyledTabs
                    value={tab}
                    onChange={(e, value) => setTab(value)}
                >
                    <Tab label="Overview" />
                    <Tab label="Events" />
                    <Tab label="Payments" />
                    <Tab label="Documents" />
                </StyledTabs>

            </HeaderCard>
            {tab === 0 && (
                <Stack spacing={3}>

                    {/* Personal Information */}
                    <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>

                        <Typography
                            variant="h6"
                            fontWeight={600}
                            mb={3}
                            color="#FF2F6D"
                        >
                            Personal Information
                        </Typography>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
                                gap: 3
                            }}
                        >

                            <InfoItem
                                label="Customer Type"
                                value={customer.customer_type}
                            />

                            <InfoItem
                                label="First Name"
                                value={customer.first_name}
                            />

                            <InfoItem
                                label="Last Name"
                                value={customer.last_name}
                            />

                            <InfoItem
                                label="Display Name"
                                value={customer.display_name}
                            />

                            <InfoItem
                                label="Gender"
                                value={customer.gender}
                            />

                            <InfoItem
                                label="Date of Birth"
                                value={customer.date_of_birth}
                            />

                            <InfoItem
                                label="Anniversary"
                                value={customer.anniversary_date}
                            />

                        </Box>

                    </Paper>

                    {/* Contact Information */}

                    <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>

                        <Typography
                            variant="h6"
                            fontWeight={600}
                            mb={3}
                            color="#FF2F6D"
                        >
                            Contact Information
                        </Typography>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
                                gap: 3
                            }}
                        >

                            <InfoItem
                                label="Phone"
                                value={customer.phone}
                            />

                            <InfoItem
                                label="WhatsApp"
                                value={customer.whatsapp_number}
                            />

                            <InfoItem
                                label="Email"
                                value={customer.email}
                            />

                            <InfoItem
                                label="Website"
                                value={customer.website}
                            />

                        </Box>

                    </Paper>

                    {/* Address Information */}

                    <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>

                        <Typography
                            variant="h6"
                            fontWeight={600}
                            mb={3}
                            color="#FF2F6D"
                        >
                            Address Information
                        </Typography>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
                                gap: 3
                            }}
                        >

                            <InfoItem
                                label="Address Line 1"
                                value={customer.address_line1}
                            />

                            <InfoItem
                                label="Address Line 2"
                                value={customer.address_line2}
                            />

                            <InfoItem
                                label="City"
                                value={customer.city}
                            />

                            <InfoItem
                                label="State"
                                value={customer.state}
                            />

                            <InfoItem
                                label="Postal Code"
                                value={customer.postal_code}
                            />

                            <InfoItem
                                label="Country"
                                value={customer.country}
                            />

                        </Box>

                    </Paper>

                    {/* Business Information */}

                    <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>

                        <Typography
                            variant="h6"
                            fontWeight={600}
                            mb={3}
                            color="#FF2F6D"
                        >
                            Business Information
                        </Typography>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
                                gap: 3
                            }}
                        >

                            <InfoItem
                                label="Company Name"
                                value={customer.company_name}
                            />

                            <InfoItem
                                label="Lead Stage"
                                value={customer.lead_stage}
                            />

                            <InfoItem
                                label="Status"
                                value={customer.customer_status}
                            />

                            <InfoItem
                                label="Customer Code"
                                value={customer.customer_code}
                            />

                        </Box>

                    </Paper>

                    {/* Notes */}

                    <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>

                        <Typography
                            variant="h6"
                            fontWeight={600}
                            mb={2}
                            color="#FF2F6D"
                        >
                            Notes
                        </Typography>

                        <Typography color="text.secondary">
                            {customer.notes || "No notes available"}
                        </Typography>

                    </Paper>

                </Stack>
            )}
            {tab === 1 && (

                <Paper
                    elevation={2}
                    sx={{
                        p: 3,
                        borderRadius: 3
                    }}
                >

                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={3}
                    >

                        <Typography
                            variant="h6"
                            fontWeight={600}
                            color="#FF2F6D"
                        >
                            Customer Events
                        </Typography>

                        <Button
                            variant="contained"
                            onClick={() =>
                                navigate("/AddEvent", {
                                    state: {
                                        customerId: customer.id,
                                        customerName: customer.display_name
                                    }
                                })
                            }
                            sx={{
                                ml: "auto",
                                background: "linear-gradient(90deg,#FF2F6D,#FF8A5B)",
                                borderRadius: "10px",
                                px: 3,
                                py: 1.2,
                                textTransform: "none",
                                fontWeight: 600,
                                boxShadow: "0 8px 20px rgba(255,47,109,.35)",
                                "&:hover": {
                                    background: "linear-gradient(90deg,#E61E5C,#FF7846)",
                                },
                            }}
                        >
                            Add Event
                        </Button>

                    </Stack>



                    <Paper
                        variant="outlined"
                        sx={{
                            p: 5,
                            textAlign: "center",
                            borderStyle: "dashed",
                            bgcolor: "#FAFAFA"
                        }}
                    >
                        {eventsLoading ? (

                            <Loader />

                        ) : (

                            <DataGrid
                                rows={events}
                                columns={columns}
                                getRowId={(row) => row.id}
                                autoHeight
                                pageSizeOptions={[10]}
                            />

                        )}

                    </Paper>

                </Paper>

            )}

        </Page>

    );

};

export default CustomerDetails;