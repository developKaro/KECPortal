import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    Avatar,
    Box,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Grid,
    IconButton,
    MenuItem,
    Paper,
    Stack,
    Tab,
    Tabs,
    TextField,
    Tooltip,
    Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import BlockIcon from "@mui/icons-material/Block";
import BusinessIcon from "@mui/icons-material/Business";
import EditIcon from "@mui/icons-material/Edit";
import EventIcon from "@mui/icons-material/Event";
import PaymentsIcon from "@mui/icons-material/Payments";
import StarIcon from "@mui/icons-material/Star";
import VisibilityIcon from "@mui/icons-material/Visibility";

import CommonAlert from "../../components/CommonAlert/CommonAlert";
import CommonButton from "../../components/CommonButton/CommonButton";
import Loader from "../../components/Loader/Loader";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import Title from "../../components/Title/Title";
import {
    createVendorFeedback,
    createVendorService,
    deactivateVendorService,
    getVendorById,
    getVendorCategories,
    getVendorEvents,
    getVendorFeedback,
    getVendorPayments,
    getVendorServices,
    updateVendorFeedback,
    updateVendorService
} from "../../services/vendorService";
import { formatCurrency, formatDate } from "../../utils/format";

const EMPTY_SERVICE = {
    service_name: "",
    category_id: "",
    description: "",
    is_active: true
};

const EMPTY_FEEDBACK = {
    event_vendor_id: "",
    quality_rating: "",
    timeliness_rating: "",
    professionalism_rating: "",
    communication_rating: "",
    cost_effectiveness_rating: "",
    comments: ""
};

const RATING_FIELDS = [
    ["quality_rating", "Quality of Service"],
    ["timeliness_rating", "Timeliness"],
    ["professionalism_rating", "Professionalism"],
    ["communication_rating", "Communication"],
    ["cost_effectiveness_rating", "Cost Effectiveness"]
];

const ACTIVE_EVENT_STATUSES = new Set(["Draft", "Planning", "Confirmed", "In Progress"]);

const getStatusColor = (status) => {
    const colors = {
        Active: "success",
        Preferred: "primary",
        Inactive: "default",
        Blacklisted: "error",
        Completed: "success",
        Confirmed: "primary",
        Cancelled: "error",
        Planning: "warning",
        "In Progress": "info"
    };

    return colors[status] || "default";
};

const InfoItem = ({ label, value }) => (
    <Box>
        <Typography variant="caption" color="text.secondary">
            {label}
        </Typography>
        <Typography variant="body1" fontWeight={500} sx={{ wordBreak: "break-word" }}>
            {value === null || value === undefined || value === "" ? "-" : value}
        </Typography>
    </Box>
);

const VendorDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [vendor, setVendor] = useState(null);
    const [events, setEvents] = useState([]);
    const [payments, setPayments] = useState([]);
    const [services, setServices] = useState([]);
    const [feedback, setFeedback] = useState([]);
    const [categories, setCategories] = useState([]);
    const [tabValue, setTabValue] = useState(0);
    const [alert, setAlert] = useState({
        open: false,
        title: "",
        message: ""
    });

    const [serviceDialogOpen, setServiceDialogOpen] = useState(false);
    const [serviceDialogMode, setServiceDialogMode] = useState("add");
    const [activeServiceId, setActiveServiceId] = useState(null);
    const [serviceForm, setServiceForm] = useState(() => ({ ...EMPTY_SERVICE }));
    const [savingService, setSavingService] = useState(false);

    const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);
    const [feedbackDialogMode, setFeedbackDialogMode] = useState("add");
    const [activeFeedbackId, setActiveFeedbackId] = useState(null);
    const [feedbackForm, setFeedbackForm] = useState(() => ({ ...EMPTY_FEEDBACK }));
    const [savingFeedback, setSavingFeedback] = useState(false);

    useEffect(() => {
        let active = true;

        const loadVendorDashboard = async () => {
            try {
                setLoading(true);

                const [
                    vendorData,
                    eventData,
                    paymentData,
                    serviceData,
                    feedbackData,
                    categoryData
                ] = await Promise.all([
                    getVendorById(id),
                    getVendorEvents(id),
                    getVendorPayments(id),
                    getVendorServices(id),
                    getVendorFeedback(id),
                    getVendorCategories()
                ]);

                if (!active) return;

                setVendor(vendorData);
                setEvents(eventData);
                setPayments(paymentData);
                setServices(serviceData);
                setFeedback(feedbackData);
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

        loadVendorDashboard();

        return () => {
            active = false;
        };
    }, [id]);

    const paymentsByEvent = useMemo(() => {
        const totals = new Map();

        payments.forEach((payment) => {
            totals.set(
                payment.event_id,
                (totals.get(payment.event_id) || 0) + Number(payment.amount || 0)
            );
        });

        return totals;
    }, [payments]);

    const totalPaid = useMemo(
        () => payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0),
        [payments]
    );

    const totalCommitted = useMemo(
        () => events
            .filter((assignment) => assignment.assignment_status !== "Cancelled")
            .reduce(
                (sum, assignment) => sum + Number(
                    assignment.final_amount || assignment.agreed_amount || 0
                ),
                0
            ),
        [events]
    );

    const totalEvents = useMemo(
        () => new Set(events.map((assignment) => assignment.event_id)).size,
        [events]
    );

    const activeEvents = useMemo(() => {
        const activeEventIds = events
            .filter((assignment) =>
                assignment.assignment_status !== "Cancelled" &&
                ACTIVE_EVENT_STATUSES.has(assignment.events?.status)
            )
            .map((assignment) => assignment.event_id);

        return new Set(activeEventIds).size;
    }, [events]);

    const averageRating = useMemo(() => {
        if (feedback.length === 0) return Number(vendor?.average_rating || 0);

        return feedback.reduce(
            (sum, entry) => sum + Number(entry.overall_rating || 0),
            0
        ) / feedback.length;
    }, [feedback, vendor?.average_rating]);

    const lastEventDate = useMemo(
        () => events.reduce((latestDate, assignment) => {
            const eventDate = assignment.events?.event_date;

            if (!eventDate || (latestDate && eventDate <= latestDate)) {
                return latestDate;
            }

            return eventDate;
        }, null),
        [events]
    );

    const pendingAmount = Math.max(totalCommitted - totalPaid, 0);

    const refreshServices = async () => {
        const data = await getVendorServices(id);
        setServices(data);
    };

    const refreshFeedback = async () => {
        const data = await getVendorFeedback(id);
        setFeedback(data);
    };

    const openAddService = () => {
        setServiceDialogMode("add");
        setActiveServiceId(null);
        setServiceForm({ ...EMPTY_SERVICE });
        setServiceDialogOpen(true);
    };

    const openEditService = (service) => {
        setServiceDialogMode("edit");
        setActiveServiceId(service.id);
        setServiceForm({
            service_name: service.service_name || "",
            category_id: service.category_id || "",
            description: service.description || "",
            is_active: service.is_active !== false
        });
        setServiceDialogOpen(true);
    };

    const handleSaveService = async () => {
        if (!serviceForm.service_name.trim() || !serviceForm.category_id) {
            setAlert({
                open: true,
                title: "Validation",
                message: "Service Name and Category are required."
            });
            return;
        }

        try {
            setSavingService(true);

            if (serviceDialogMode === "edit") {
                await updateVendorService(activeServiceId, id, serviceForm);
            } else {
                await createVendorService(id, serviceForm);
            }

            await refreshServices();
            setServiceDialogOpen(false);
            setAlert({
                open: true,
                title: "Success",
                message: serviceDialogMode === "edit"
                    ? "Vendor service updated successfully."
                    : "Vendor service added successfully."
            });
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message });
        } finally {
            setSavingService(false);
        }
    };

    const handleDeactivateService = async (service) => {
        const confirmed = window.confirm(
            `Deactivate ${service.service_name}? Its history will be preserved.`
        );

        if (!confirmed) return;

        try {
            await deactivateVendorService(service.id);
            await refreshServices();
            setAlert({
                open: true,
                title: "Success",
                message: "Vendor service deactivated successfully."
            });
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message });
        }
    };

    const openAddFeedback = () => {
        setFeedbackDialogMode("add");
        setActiveFeedbackId(null);
        setFeedbackForm({ ...EMPTY_FEEDBACK });
        setFeedbackDialogOpen(true);
    };

    const openEditFeedback = (entry) => {
        setFeedbackDialogMode("edit");
        setActiveFeedbackId(entry.id);
        setFeedbackForm({
            event_vendor_id: entry.event_vendor_id || "",
            quality_rating: entry.quality_rating ?? "",
            timeliness_rating: entry.timeliness_rating ?? "",
            professionalism_rating: entry.professionalism_rating ?? "",
            communication_rating: entry.communication_rating ?? "",
            cost_effectiveness_rating: entry.cost_effectiveness_rating ?? "",
            comments: entry.comments || ""
        });
        setFeedbackDialogOpen(true);
    };

    const handleSaveFeedback = async () => {
        const ratingsValid = RATING_FIELDS.every(([field]) => {
            const rating = Number(feedbackForm[field]);
            return rating >= 1 && rating <= 5;
        });

        if (!feedbackForm.event_vendor_id || !ratingsValid) {
            setAlert({
                open: true,
                title: "Validation",
                message: "Select an event and provide every rating from 1 to 5."
            });
            return;
        }

        try {
            setSavingFeedback(true);

            if (feedbackDialogMode === "edit") {
                await updateVendorFeedback(activeFeedbackId, id, feedbackForm);
            } else {
                await createVendorFeedback(id, feedbackForm);
            }

            await refreshFeedback();
            setFeedbackDialogOpen(false);
            setAlert({
                open: true,
                title: "Success",
                message: feedbackDialogMode === "edit"
                    ? "Vendor feedback updated successfully."
                    : "Vendor feedback added successfully."
            });
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message });
        } finally {
            setSavingFeedback(false);
        }
    };

    if (loading) return <Loader />;

    if (!vendor) {
        return (
            <Box>
                <Title>Vendor Details</Title>
                <Paper sx={{ p: 4, textAlign: "center" }}>
                    <Typography variant="h6">Vendor unavailable</Typography>
                    <Typography color="text.secondary" sx={{ my: 2 }}>
                        This vendor could not be loaded.
                    </Typography>
                    <CommonButton onClick={() => navigate("/Vendor")}>Back to Vendors</CommonButton>
                </Paper>
                <CommonAlert
                    {...alert}
                    onClose={() => setAlert({ open: false, title: "", message: "" })}
                />
            </Box>
        );
    }

    const summaryMetrics = [
        { label: "Total Events", value: totalEvents, color: "purple", icon: <EventIcon /> },
        { label: "Active Events", value: activeEvents, color: "blue", icon: <BusinessIcon /> },
        { label: "Total Paid", value: formatCurrency(totalPaid), color: "green", icon: <PaymentsIcon /> },
        { label: "Pending", value: formatCurrency(pendingAmount), color: "orange", icon: <PaymentsIcon /> },
        { label: "Average Rating", value: `${averageRating.toFixed(1)} / 5`, color: "purple", icon: <StarIcon /> },
        { label: "Last Event", value: formatDate(lastEventDate), color: "blue", icon: <EventIcon /> }
    ];

    const eventColumns = [
        {
            field: "event_name",
            headerName: "Event",
            flex: 1,
            minWidth: 190,
            valueGetter: (_, row) => row.events?.event_name || "-"
        },
        {
            field: "event_date",
            headerName: "Date",
            width: 140,
            valueGetter: (_, row) => row.events?.event_date,
            valueFormatter: (value) => formatDate(value)
        },
        { field: "service_category", headerName: "Service", width: 160 },
        {
            field: "committed",
            headerName: "Committed",
            width: 145,
            valueGetter: (_, row) => Number(row.final_amount || row.agreed_amount || 0),
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "paid",
            headerName: "Paid",
            width: 140,
            valueGetter: (_, row) => paymentsByEvent.get(row.event_id) || 0,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "pending",
            headerName: "Pending",
            width: 140,
            valueGetter: (_, row) => Math.max(
                Number(row.final_amount || row.agreed_amount || 0) -
                Number(paymentsByEvent.get(row.event_id) || 0),
                0
            ),
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "assignment_status",
            headerName: "Status",
            width: 130,
            renderCell: (params) => (
                <Chip
                    size="small"
                    label={params.value || "Assigned"}
                    color={getStatusColor(params.value)}
                />
            )
        },
        {
            field: "actions",
            headerName: "",
            width: 70,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Tooltip title="View Event">
                    <IconButton
                        size="small"
                        color="primary"
                        onClick={() => navigate(`/EventDetails/${params.row.event_id}`)}
                    >
                        <VisibilityIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            )
        }
    ];

    const paymentColumns = [
        { field: "payment_code", headerName: "Payment ID", width: 155 },
        {
            field: "event_name",
            headerName: "Event",
            flex: 1,
            minWidth: 180,
            valueGetter: (_, row) => row.event?.event_name || "-"
        },
        {
            field: "payment_date",
            headerName: "Date",
            width: 140,
            valueFormatter: (value) => formatDate(value)
        },
        { field: "payment_category", headerName: "Category", width: 145 },
        { field: "payment_mode", headerName: "Method", width: 145 },
        {
            field: "amount",
            headerName: "Amount",
            width: 145,
            valueFormatter: (value) => formatCurrency(value)
        },
        { field: "reference_number", headerName: "Reference", width: 160 }
    ];

    const serviceColumns = [
        { field: "service_name", headerName: "Service", flex: 1, minWidth: 180 },
        {
            field: "category",
            headerName: "Category",
            width: 180,
            valueGetter: (_, row) => row.vendor_categories?.category_name || "-"
        },
        { field: "description", headerName: "Description", flex: 1.5, minWidth: 220 },
        {
            field: "is_active",
            headerName: "Status",
            width: 120,
            renderCell: (params) => (
                <Chip
                    size="small"
                    label={params.value ? "Active" : "Inactive"}
                    color={params.value ? "success" : "default"}
                />
            )
        },
        {
            field: "actions",
            headerName: "Actions",
            width: 120,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Stack direction="row" spacing={0.5}>
                    <Tooltip title="Edit Service">
                        <IconButton size="small" color="warning" onClick={() => openEditService(params.row)}>
                            <EditIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={params.row.is_active ? "Deactivate Service" : "Service is inactive"}>
                        <span>
                            <IconButton
                                size="small"
                                color="error"
                                disabled={!params.row.is_active}
                                onClick={() => handleDeactivateService(params.row)}
                            >
                                <BlockIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                </Stack>
            )
        }
    ];

    const feedbackColumns = [
        {
            field: "event",
            headerName: "Event",
            flex: 1,
            minWidth: 190,
            valueGetter: (_, row) => row.event_vendors?.events?.event_name || "-"
        },
        {
            field: "overall_rating",
            headerName: "Rating",
            width: 115,
            valueFormatter: (value) => `${Number(value || 0).toFixed(1)} / 5`
        },
        { field: "comments", headerName: "Comments", flex: 1.5, minWidth: 240 },
        {
            field: "created_at",
            headerName: "Recorded",
            width: 145,
            valueFormatter: (value) => formatDate(value)
        },
        {
            field: "actions",
            headerName: "",
            width: 70,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Tooltip title="Edit Feedback">
                    <IconButton size="small" color="warning" onClick={() => openEditFeedback(params.row)}>
                        <EditIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            )
        }
    ];

    const tableSx = {
        borderRadius: 2,
        "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" }
    };

    return (
        <Box>
            <Title>Vendor Details</Title>

            <Paper elevation={3} sx={{ p: 3, borderRadius: 3, mb: 3 }}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", md: "center" }}
                    spacing={2.5}
                >
                    <Stack direction="row" spacing={2.5} alignItems="center">
                        <Avatar sx={{ width: 80, height: 80, bgcolor: "#FF2F6D" }}>
                            <BusinessIcon sx={{ fontSize: 40 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="h4" fontWeight={700}>{vendor.vendor_name}</Typography>
                            <Typography color="text.secondary">{vendor.vendor_code || "Vendor code unavailable"}</Typography>
                            <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap">
                                <Chip size="small" label={vendor.status || "Active"} color={getStatusColor(vendor.status)} />
                                <Chip size="small" label={vendor.vendor_categories?.category_name || "Uncategorized"} variant="outlined" />
                            </Stack>
                        </Box>
                    </Stack>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} width={{ xs: "100%", md: "auto" }}>
                        <CommonButton
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate("/Vendor")}
                            sx={{ minWidth: { xs: "100%", sm: 120 } }}
                        >
                            Back
                        </CommonButton>
                        <CommonButton
                            color="warning"
                            startIcon={<EditIcon />}
                            onClick={() => navigate(`/EditVendor/${vendor.id}`)}
                            sx={{ minWidth: { xs: "100%", sm: 140 } }}
                        >
                            Edit
                        </CommonButton>
                    </Stack>
                </Stack>

                <Divider sx={{ my: 3 }} />

                <Tabs
                    value={tabValue}
                    onChange={(_, value) => setTabValue(value)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ "& .MuiTab-root": { textTransform: "none", fontWeight: 700 } }}
                >
                    <Tab label="Overview" />
                    <Tab label={`Events (${totalEvents})`} />
                    <Tab label={`Payments (${payments.length})`} />
                    <Tab label={`Services (${services.length})`} />
                    <Tab label={`Feedback (${feedback.length})`} />
                </Tabs>
            </Paper>

            {tabValue === 0 && (
                <Stack spacing={3}>
                    <SummaryCard metrics={summaryMetrics} />

                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" }, gap: 3 }}>
                        <Paper sx={{ p: 3, borderRadius: 3 }}>
                            <Typography variant="h6" fontWeight={700}>Contact and Business</Typography>
                            <Divider sx={{ my: 2.5 }} />
                            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 3 }}>
                                <InfoItem label="Contact person" value={vendor.contact_person} />
                                <InfoItem label="Phone" value={vendor.mobile} />
                                <InfoItem label="Alternate phone" value={vendor.alternate_mobile} />
                                <InfoItem label="WhatsApp" value={vendor.whatsapp_number} />
                                <InfoItem label="Email" value={vendor.email} />
                                <InfoItem label="Website" value={vendor.website} />
                                <InfoItem label="GST number" value={vendor.gst_number} />
                                <InfoItem label="PAN number" value={vendor.pan_number} />
                            </Box>
                        </Paper>

                        <Paper sx={{ p: 3, borderRadius: 3 }}>
                            <Typography variant="h6" fontWeight={700}>Address and Bank</Typography>
                            <Divider sx={{ my: 2.5 }} />
                            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 3 }}>
                                <InfoItem label="Address" value={[vendor.address_line1, vendor.address_line2].filter(Boolean).join(", ")} />
                                <InfoItem label="Location" value={[vendor.city, vendor.state, vendor.country, vendor.postal_code].filter(Boolean).join(", ")} />
                                <InfoItem label="Account name" value={vendor.bank_account_name} />
                                <InfoItem label="Bank" value={vendor.bank_name} />
                                <InfoItem label="Account number" value={vendor.bank_account_number} />
                                <InfoItem label="IFSC" value={vendor.bank_ifsc} />
                            </Box>
                        </Paper>
                    </Box>

                    {(vendor.blacklist_reason || vendor.notes) && (
                        <Paper sx={{ p: 3, borderRadius: 3 }}>
                            <Typography variant="h6" fontWeight={700}>Notes</Typography>
                            <Divider sx={{ my: 2.5 }} />
                            {vendor.blacklist_reason && <InfoItem label="Blacklist reason" value={vendor.blacklist_reason} />}
                            {vendor.notes && <Box sx={{ mt: vendor.blacklist_reason ? 2 : 0 }}><InfoItem label="Internal notes" value={vendor.notes} /></Box>}
                        </Paper>
                    )}
                </Stack>
            )}

            {tabValue === 1 && (
                <Paper sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="h6" fontWeight={700} mb={3}>Event History</Typography>
                    <DataGrid
                        autoHeight
                        rows={events}
                        columns={eventColumns}
                        getRowId={(row) => row.id}
                        disableRowSelectionOnClick
                        pageSizeOptions={[10, 25, 50]}
                        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                        sx={tableSx}
                    />
                </Paper>
            )}

            {tabValue === 2 && (
                <Paper sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="h6" fontWeight={700}>Payment History</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
                        Vendor expense payments recorded against events.
                    </Typography>
                    <DataGrid
                        autoHeight
                        rows={payments}
                        columns={paymentColumns}
                        getRowId={(row) => row.id}
                        disableRowSelectionOnClick
                        pageSizeOptions={[10, 25, 50]}
                        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                        sx={tableSx}
                    />
                </Paper>
            )}

            {tabValue === 3 && (
                <Paper sx={{ p: 3, borderRadius: 3 }}>
                    <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={2} mb={3}>
                        <Box>
                            <Typography variant="h6" fontWeight={700}>Vendor Services</Typography>
                            <Typography variant="body2" color="text.secondary">Maintain every service this vendor can provide.</Typography>
                        </Box>
                        <CommonButton startIcon={<AddIcon />} onClick={openAddService}>Add Service</CommonButton>
                    </Stack>
                    <DataGrid
                        autoHeight
                        rows={services}
                        columns={serviceColumns}
                        getRowId={(row) => row.id}
                        disableRowSelectionOnClick
                        pageSizeOptions={[10, 25, 50]}
                        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                        sx={tableSx}
                    />
                </Paper>
            )}

            {tabValue === 4 && (
                <Paper sx={{ p: 3, borderRadius: 3 }}>
                    <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={2} mb={3}>
                        <Box>
                            <Typography variant="h6" fontWeight={700}>Performance Feedback</Typography>
                            <Typography variant="body2" color="text.secondary">Event-specific service ratings and comments.</Typography>
                        </Box>
                        <CommonButton startIcon={<AddIcon />} onClick={openAddFeedback} disabled={events.length === 0}>
                            Add Feedback
                        </CommonButton>
                    </Stack>
                    <DataGrid
                        autoHeight
                        rows={feedback}
                        columns={feedbackColumns}
                        getRowId={(row) => row.id}
                        disableRowSelectionOnClick
                        pageSizeOptions={[10, 25, 50]}
                        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                        sx={tableSx}
                    />
                </Paper>
            )}

            <Dialog open={serviceDialogOpen} onClose={savingService ? undefined : () => setServiceDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{serviceDialogMode === "edit" ? "Edit Vendor Service" : "Add Vendor Service"}</DialogTitle>
                <DialogContent dividers>
                    <Grid container spacing={2.5} sx={{ mt: 0.25 }}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                required
                                label="Service Name"
                                value={serviceForm.service_name}
                                onChange={(event) => setServiceForm((current) => ({ ...current, service_name: event.target.value }))}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                select
                                fullWidth
                                required
                                label="Category"
                                value={serviceForm.category_id}
                                onChange={(event) => setServiceForm((current) => ({ ...current, category_id: event.target.value }))}
                            >
                                {categories.map((category) => <MenuItem key={category.id} value={category.id}>{category.category_name}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={3}
                                label="Description"
                                value={serviceForm.description}
                                onChange={(event) => setServiceForm((current) => ({ ...current, description: event.target.value }))}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                select
                                fullWidth
                                label="Status"
                                value={serviceForm.is_active ? "Active" : "Inactive"}
                                onChange={(event) => setServiceForm((current) => ({
                                    ...current,
                                    is_active: event.target.value === "Active"
                                }))}
                            >
                                <MenuItem value="Active">Active</MenuItem>
                                <MenuItem value="Inactive">Inactive</MenuItem>
                            </TextField>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <CommonButton variant="outlined" onClick={() => setServiceDialogOpen(false)} disabled={savingService}>Cancel</CommonButton>
                    <CommonButton loading={savingService} onClick={handleSaveService}>{serviceDialogMode === "edit" ? "Update Service" : "Save Service"}</CommonButton>
                </DialogActions>
            </Dialog>

            <Dialog open={feedbackDialogOpen} onClose={savingFeedback ? undefined : () => setFeedbackDialogOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>{feedbackDialogMode === "edit" ? "Edit Vendor Feedback" : "Add Vendor Feedback"}</DialogTitle>
                <DialogContent dividers>
                    <Grid container spacing={2.5} sx={{ mt: 0.25 }}>
                        <Grid item xs={12}>
                            <TextField
                                select
                                fullWidth
                                required
                                label="Event"
                                value={feedbackForm.event_vendor_id}
                                onChange={(event) => setFeedbackForm((current) => ({ ...current, event_vendor_id: event.target.value }))}
                            >
                                {events.map((assignment) => (
                                    <MenuItem key={assignment.id} value={assignment.id}>
                                        {assignment.events?.event_name || "Event"} • {formatDate(assignment.events?.event_date)}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        {RATING_FIELDS.map(([field, label]) => (
                            <Grid item xs={12} sm={6} key={field}>
                                <TextField
                                    select
                                    fullWidth
                                    required
                                    label={label}
                                    value={feedbackForm[field]}
                                    onChange={(event) => setFeedbackForm((current) => ({ ...current, [field]: event.target.value }))}
                                >
                                    {[1, 2, 3, 4, 5].map((rating) => <MenuItem key={rating} value={rating}>{rating} / 5</MenuItem>)}
                                </TextField>
                            </Grid>
                        ))}
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={4}
                                label="Comments"
                                value={feedbackForm.comments}
                                onChange={(event) => setFeedbackForm((current) => ({ ...current, comments: event.target.value }))}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <CommonButton variant="outlined" onClick={() => setFeedbackDialogOpen(false)} disabled={savingFeedback}>Cancel</CommonButton>
                    <CommonButton loading={savingFeedback} onClick={handleSaveFeedback}>{feedbackDialogMode === "edit" ? "Update Feedback" : "Save Feedback"}</CommonButton>
                </DialogActions>
            </Dialog>

            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() => setAlert({ open: false, title: "", message: "" })}
            />
        </Box>
    );
};

export default VendorDetails;
