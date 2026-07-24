import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import {
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    IconButton,
    LinearProgress,
    Paper,
    Stack,
    Tab,
    Tabs,
    Tooltip,
    Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import EventIcon from "@mui/icons-material/Event";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import PaymentsIcon from "@mui/icons-material/Payments";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

import CommonAlert from "../../components/CommonAlert/CommonAlert";
import CommonButton from "../../components/CommonButton/CommonButton";
import Loader from "../../components/Loader/Loader";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import { deleteEvent, getEventById } from "../../services/eventService";
import {
    getEventVendors,
    removeVendorFromEvent
} from "../../services/vendorService";

const formatCurrency = (value) =>
    `₹ ${Number(value || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    })}`;

const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(`${value}T00:00:00`);

    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
};

const formatTime = (value) => {
    if (!value) return "-";

    const [hour, minute] = value.split(":").map(Number);

    if (Number.isNaN(hour) || Number.isNaN(minute)) return value;

    return new Date(1970, 0, 1, hour, minute).toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit"
    });
};

const getStatusColor = (status) => {
    const colors = {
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
        <Typography variant="body1" fontWeight={500}>
            {value === null || value === undefined || value === "" ? "-" : value}
        </Typography>
    </Box>
);


const EmptyTab = ({ title, message }) => (
    <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700}>
            {title}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
            {message}
        </Typography>
    </Paper>
);

const RelatedRecordsTab = ({ title, description, rows, columns }) => (
    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700}>
            {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
            {description}
        </Typography>
        <DataGrid
            autoHeight
            rows={rows || []}
            columns={columns}
            getRowId={(row) => row.id}
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            initialState={{
                pagination: {
                    paginationModel: { pageSize: 10 }
                }
            }}
            sx={{
                borderRadius: 2,
                "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" }
            }}
        />
    </Paper>
);
const EventDetails = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [event, setEvent] = useState(null);
    const [eventVendors, setEventVendors] = useState([]);
    const [tabValue, setTabValue] = useState(location.state?.activeTab || 0);
    const [alert, setAlert] = useState({
        open: Boolean(location.state?.successMessage),
        title: location.state?.successMessage ? "Success" : "",
        message: location.state?.successMessage || ""
    });

    useEffect(() => {
        const loadEvent = async () => {
            try {
                setLoading(true);

                const [eventData, vendors] = await Promise.all([
                    getEventById(id),
                    getEventVendors(id)
                ]);

                setEvent(eventData);
                setEventVendors(vendors || []);
            } catch (error) {
                setAlert({
                    open: true,
                    title: "Error",
                    message: error.message || "Unable to load the event details."
                });
            } finally {
                setLoading(false);
            }
        };

        loadEvent();
    }, [id]);

    const handleRemoveVendor = async (assignmentId) => {
        if (!window.confirm("Remove this vendor from the event?")) return;

        try {
            await removeVendorFromEvent(assignmentId);
            setEventVendors((vendors) =>
                vendors.filter((vendor) => vendor.id !== assignmentId)
            );
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to remove the vendor."
            });
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Delete this event?")) return;

        try {
            await deleteEvent(id);
            navigate("/Event");
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to delete the event."
            });
        }
    };
        if (loading) {
        return <Loader />;
    }


     if (!event) {
        return (
            <Box sx={{ minHeight: "100vh", p: 3, bgcolor: "#FFF8F6" }}>
                <EmptyTab
                    title="Event not found"
                    message="The requested event is unavailable or could not be loaded."
                />
                <CommonAlert
                    {...alert}
                    onClose={() => setAlert({ open: false, title: "", message: "" })}
                />
            </Box>
        );
    }

     const totalAgreed = eventVendors.reduce(
        (sum, vendor) => sum + Number(vendor.agreed_amount || 0),
        0
    );
    const totalPaid = eventVendors.reduce(
        (sum, vendor) => sum + Number(vendor.advance_paid || 0),
        0
    );
    const totalPending = Math.max(totalAgreed - totalPaid, 0);
    const progress = Math.min(Math.max(Number(event.progress_percent || 0), 0), 100);
    const profit = Number(event.profit_loss ?? (
        Number(event.actual_revenue || 0) - Number(event.actual_expense || 0)
    ));

     const summaryMetrics = [
        {
            label: "Revenue",
            value: formatCurrency(event.actual_revenue),
            color: "green",
            icon: <TrendingUpIcon />
        },
        {
            label: "Expense",
            value: formatCurrency(event.actual_expense),
            color: "red",
            icon: <PaymentsIcon />
        },
        {
            label: "Profit / Loss",
            value: formatCurrency(profit),
            color: "blue",
            icon: <AccountBalanceWalletIcon />
        },
        {
            label: "Progress",
            value: `${progress}%`,
            color: "orange",
            icon: <EventIcon />
        }
    ];
     const vendorColumns = [
        {
            field: "vendor_name",
            headerName: "Vendor",
            flex: 1,
            minWidth: 190,
            valueGetter: (_, row) => row.vendor_name || row.vendors?.vendor_name || "-"
        },
        {
            field: "service_category",
            headerName: "Service",
            flex: 1,
            minWidth: 160,
            valueGetter: (_, row) =>
                row.service_category || row.vendors?.vendor_categories?.category_name || "-"
        },
        {
            field: "agreed_amount",
            headerName: "Agreed",
            width: 135,
            valueFormatter: (value) => formatCurrency(value)
        },
         {
            field: "advance_paid",
            headerName: "Paid",
            width: 130,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "balance",
            headerName: "Pending",
            width: 135,
            valueGetter: (_, row) =>
                Math.max(Number(row.agreed_amount || 0) - Number(row.advance_paid || 0), 0),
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
            width: 64,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Tooltip title="Remove vendor">
                    <IconButton
                        color="error"
                        size="small"
                        aria-label="Remove vendor"
                        onClick={() => handleRemoveVendor(params.row.id)}
                    >
                        <DeleteIcon fontSize="small" />
                         </IconButton>
                </Tooltip>
            )
        }
    ];
 const paymentColumns = [
        { field: "payment_code", headerName: "Payment code", width: 150 },
        {
            field: "payment_date",
            headerName: "Date",
            width: 130,
            valueFormatter: (value) => formatDate(value)
        },
        {
            field: "payment_category",
            headerName: "Category",
            flex: 1,
            minWidth: 150
        },
        { field: "payment_mode", headerName: "Mode", width: 140 },
        {
            field: "amount",
            headerName: "Amount",
            width: 140,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "status",
            headerName: "Status",
            width: 130,
            renderCell: (params) => (
                <Chip
                    size="small"
                    label={params.value || "Pending"}
                    color={getStatusColor(params.value)}
                />
            )
        }
    ];



     const investorColumns = [
        {
            field: "investor_name",
            headerName: "Investor",
            flex: 1,
            minWidth: 180,
            valueGetter: (_, row) => row.investor_name || row.investors?.investor_name || "-"
        },
        {
            field: "investment_amount",
            headerName: "Investment",
            width: 150,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "return_percentage",
            headerName: "Return %",
            width: 130,
            valueFormatter: (value) => (value === null || value === undefined ? "-" : `${value}%`)
        },
        {
            field: "return_amount",
            headerName: "Return amount",
            width: 155,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "status",
            headerName: "Status",
            width: 130,
            renderCell: (params) => (
                <Chip
                    size="small"
                    label={params.value || "Pending"}
                    color={getStatusColor(params.value)}
                />
            )
        }
    ];
     const documentColumns = [
        { field: "document_name", headerName: "Document name", flex: 1, minWidth: 190 },
        { field: "document_type", headerName: "Type", width: 180 },
        { field: "uploaded_by", headerName: "Uploaded by", width: 180 },
        {
            field: "created_at",
            headerName: "Uploaded on",
            width: 160,
            valueFormatter: (value) => formatDate(value?.split("T")[0])
        }
    ];


 const noteColumns = [
        { field: "note", headerName: "Note", flex: 1, minWidth: 260 },
        { field: "created_by", headerName: "Created by", width: 180 },
        {
            field: "created_at",
            headerName: "Created on",
            width: 185,
            valueFormatter: (value) =>
                value ? new Date(value).toLocaleString("en-IN") : "-"
        }
    ];
        return (
        <Box sx={{ minHeight: "100vh", p: { xs: 2, sm: 3 }, bgcolor: "#FFF8F6" }}>
            <Paper elevation={3} sx={{ p: 3, borderRadius: 3, mb: 3 }}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", md: "center" }}
                    spacing={2.5}
                >
                    <Stack direction="row" spacing={2.5} alignItems="center">
                        <Avatar sx={{ width: 80, height: 80, bgcolor: "#FF2F6D" }}>
                            <EventIcon sx={{ fontSize: 40 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="h4" fontWeight={700}>
                                {event.event_name}
                            </Typography>
                            <Typography color="text.secondary">
                                {event.event_code || "Event code unavailable"}
                            </Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 1 }}>
                                <Chip
                                    size="small"
                                    label={event.status || "Planning"}
                                    color={getStatusColor(event.status)}
                                      />
                                <Chip size="small" label={event.event_type || "Event"} color="primary" />
                            </Stack>
                        </Box>
                    </Stack>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} width={{ xs: "100%", md: "auto" }}>
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate("/Event")}
                            sx={{ minWidth: { xs: "100%", sm: 120 } }}
                        >
                            Back
                        </Button>
                        <Button
                            variant="contained"
                            color="warning"
                            startIcon={<EditIcon />}
                            onClick={() => navigate(`/EditEvent/${event.id}`)}
                            sx={{ minWidth: { xs: "100%", sm: 140 } }}
                        >
                            Edit
                        </Button>
                         <Button
                            variant="contained"
                            color="error"
                            startIcon={<DeleteIcon />}
                            onClick={handleDelete}
                            sx={{ minWidth: { xs: "100%", sm: 140 } }}
                        >
                            Delete
                        </Button>
                    </Stack>
                </Stack>

                <Divider sx={{ my: 3 }} />
                         <Tabs
                    value={tabValue}
                    onChange={(_, value) => setTabValue(value)}
                    variant="scrollable"
                    scrollButtons="auto"
                    aria-label="Event details sections"
                    sx={{
                        "& .MuiTab-root": {
                            textTransform: "none",
                            fontWeight: 700
                        }
                    }}
                >
                    <Tab label="Overview" />
                    <Tab label={`Vendors (${eventVendors.length})`} />
                    <Tab label="Payments" />
                    <Tab label="Investors" />
                    <Tab label="Documents" />
                    <Tab label="Notes" />
                </Tabs>
            </Paper>
            <Stack>        
              {tabValue === 0 && (
                <Stack spacing={3}><SummaryCard metrics={summaryMetrics} /><Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", lg: "1.4fr 1fr" },
                            gap: 3
                        }}
                    >
                        <Paper sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
                            <Typography variant="h6" fontWeight={700}>
                                Event information
                            </Typography>
                            <Divider sx={{ my: 2.5 }} />
                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                                    gap: 3
                                }}
                            >
                                <InfoItem label="Event code" value={event.event_code} />
                                <InfoItem label="Event type" value={event.event_type} />
                                <InfoItem label="Primary customer" value={event.customer?.display_name} />
                                <InfoItem label="Customer phone" value={event.customer?.phone} />
                                <InfoItem label="Event date" value={formatDate(event.event_date)} />
                                <InfoItem label="Expected guests" value={event.expected_guests} />
                                <InfoItem label="Start time" value={formatTime(event.start_time)} />
                                <InfoItem label="End time" value={formatTime(event.end_time)} />
                            </Box>
                        </Paper>
                        <Paper sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
                            <Typography variant="h6" fontWeight={700}>
                                Event progress
                            </Typography>
                            <Typography color="text.secondary" variant="body2" sx={{ mt: 0.75 }}>
                                Track completion against the event plan.
                            </Typography>
                            <Stack direction="row" justifyContent="space-between" sx={{ mt: 3, mb: 1 }}>
                                <Typography fontWeight={700}>Overall progress</Typography>
                                <Typography fontWeight={800} color="primary">{progress}%</Typography>
                            </Stack>
                            <LinearProgress
                                variant="determinate"
                                value={progress}
                                sx={{ height: 10, borderRadius: 10 }} />
                            <Divider sx={{ my: 3 }} />
                            <Stack spacing={2}>
                                <InfoItem label="Estimated budget" value={formatCurrency(event.estimated_budget)} />
                                <InfoItem label="Estimated revenue" value={formatCurrency(event.estimated_revenue)} />
                                <InfoItem label="Actual expense" value={formatCurrency(event.actual_expense)} />
                            </Stack>
                        </Paper>
                    </Box><Paper sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
                            <Typography variant="h6" fontWeight={700}>
                                Venue details
                            </Typography>
                            <Divider sx={{ my: 2.5 }} />
                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                                    gap: 3
                                }}
                            >
                                <InfoItem label="Venue" value={event.venue_name} />
                                <InfoItem label="City" value={event.city} />
                                <InfoItem label="State" value={event.state} />
                                <Box sx={{ gridColumn: { xs: "auto", sm: "1 / -1" } }}>
                                    <InfoItem label="Address" value={event.venue_address} />
                                </Box>
                            </Box>
                        </Paper>
                        </Stack>
                
            )}

              {tabValue === 1 && (
                <Stack spacing={3}>
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                            gap: 2
                        }}
                    >
                        {[
                            ["Total agreed", formatCurrency(totalAgreed)],
                            ["Amount paid", formatCurrency(totalPaid)],
                            ["Amount pending", formatCurrency(totalPending)]
                        ].map(([label, value]) => (
                            <Paper key={label} variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
                                <Typography variant="body2" color="text.secondary">{label}</Typography>
                                <Typography variant="h6" fontWeight={800} sx={{ mt: 0.75 }}>{value}</Typography>
                            </Paper>
                        ))}
                        </Box>

                    <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            justifyContent="space-between"
                            alignItems={{ xs: "flex-start", sm: "center" }}
                            spacing={2}
                            sx={{ mb: 3 }}
                        >
                            <Box>
                                <Typography variant="h6" fontWeight={700}>Assigned vendors</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    Manage the vendors and payment commitments for this event.
                                </Typography>
                            </Box>
                            <CommonButton
                                startIcon={<PersonAddAlt1Icon />}
                                onClick={() => navigate(`/events/${event.id}/vendors/add`)}
                                sx={{ minWidth: 160, ml: "auto", alignSelf: { xs: "flex-end", sm: "center" } }}
                            >
                                Assign Vendor
                            </CommonButton>
                        </Stack>
                                    <DataGrid
                            autoHeight
                            rows={eventVendors}
                            columns={vendorColumns}
                            getRowId={(row) => row.id}
                            disableRowSelectionOnClick
                            pageSizeOptions={[10, 25, 50]}
                            initialState={{
                                pagination: {
                                    paginationModel: { pageSize: 10 }
                                }
                            }}
                            sx={{
                                borderRadius: 2,
                                "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" }
                            }}
                        />
                    </Paper>
                </Stack>
            )}
             {tabValue === 2 && (
                <RelatedRecordsTab
                    title="Customer payments"
                    description="Payments recorded against this event will appear here."
                    rows={event.event_payments}
                    columns={paymentColumns}
                />
            )}
            {tabValue === 3 && (
                <RelatedRecordsTab
                    title="Event investors"
                    description="Investor commitments and returns for this event will appear here."
                    rows={event.event_investors}
                    columns={investorColumns}
                />
            )}
            {tabValue === 4 && (
                <RelatedRecordsTab
                    title="Event documents"
                    description="Contracts, briefs, and other event documents will appear here."
                    rows={event.event_documents}
                    columns={documentColumns}
                />
            )}
            {tabValue === 5 && (
                <RelatedRecordsTab
                    title="Event notes"
                    description="Notes recorded for this event will appear here."
                    rows={event.event_notes}
                    columns={noteColumns}
                />
            )}
            </Stack>
             <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() => setAlert({ open: false, title: "", message: "" })}
            />
        </Box>
    );
};

export default EventDetails;