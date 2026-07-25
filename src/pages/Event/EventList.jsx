import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Box,
    Card,
    CardContent,
    Button,
    Stack,
    Typography,
    TextField,
    Chip,
    LinearProgress,
    IconButton,
    Tooltip
} from "@mui/material";

import {
    DataGrid,
    GridToolbar
} from "@mui/x-data-grid";

import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import ArchiveIcon from "@mui/icons-material/Archive";

import Loader from "../../components/Loader/Loader";

import {
    getEvents,
    deleteEvent
} from "../../services/eventService";
import { canEditEvent } from "../../utils/eventLifecycle";

const EventList = () => {

    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const loadEvents = async () => {

        try {

            setLoading(true);

            const data = await getEvents();

            setEvents(data || []);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {
        loadEvents();
    }, []);

    const handleDelete = async (id) => {

        if (!window.confirm("Archive this event? Its history and financial records will be preserved.")) return;

        try {

            await deleteEvent(id);

            loadEvents();

        } catch (error) {

            alert(error.message);

        }

    };

    const filteredRows = useMemo(() => {

        if (!search) return events;

        return events.filter(event =>
            event.event_code?.toLowerCase().includes(search.toLowerCase()) ||
            event.event_name?.toLowerCase().includes(search.toLowerCase()) ||
            event.customer?.display_name?.toLowerCase().includes(search.toLowerCase()) ||
            event.venue_name?.toLowerCase().includes(search.toLowerCase())
        );

    }, [events, search]);

    const columns = [

        {
            field: "event_code",
            headerName: "Event Code",
            width: 150
        },

        {
            field: "event_name",
            headerName: "Event Name",
            flex: 1,
            minWidth: 220
        },

        {
            field: "customer",
            headerName: "Customer",
            flex: 1,
            minWidth: 220,
            valueGetter: (_, row) =>
                row.customer?.display_name || "-"
        },

        {
            field: "event_type",
            headerName: "Type",
            width: 140
        },

        {
            field: "event_date",
            headerName: "Date",
            width: 140,
            valueGetter: (value) =>
                value
                    ? new Date(value).toLocaleDateString()
                    : ""
        }
        // ,

        // {
        //     field: "venue_name",
        //     headerName: "Venue",
        //     flex: 1,
        //     minWidth: 180
        // }
        // ,

        // {
        //     field: "estimated_budget",
        //     headerName: "Budget",
        //     width: 150,
        //     valueFormatter: (value) =>
        //         value
        //             ? `₹${Number(value).toLocaleString()}`
        //             : "-"
        // }
        ,

        {
            field: "status",
            headerName: "Status",
            width: 140,

            renderCell: (params) => (

                <Chip
                    size="small"
                    label={params.value}
                    color={
                        params.value === "Completed"
                            ? "success"
                            : params.value === "Confirmed"
                                ? "primary"
                                : params.value === "Cancelled"
                                    ? "error"
                                    : "warning"
                    }
                />

            )

        },

        // {
        //     field: "progress_percent",
        //     headerName: "Progress",
        //     width: 170,

        //     renderCell: (params) => (

        //         <Box sx={{ width: "100%" }}>

        //             <LinearProgress
        //                 variant="determinate"
        //                 value={params.value || 0}
        //             />

        //             <Typography
        //                 variant="caption"
        //             >
        //                 {params.value || 0}%
        //             </Typography>

        //         </Box>

        //     )

        // },

        {

            field: "actions",

            headerName: "Actions",

            width: 160,

            sortable: false,

            renderCell: (params) => (

                <>

                    <Tooltip title="View">

                        <IconButton

                            color="primary"

                            onClick={() =>
                                navigate(`/EventDetails/${params.row.id}`)
                            }

                        >

                            <VisibilityIcon />

                        </IconButton>

                    </Tooltip>

                    <Tooltip title="Edit">

                        <span>
                            <IconButton

                                color="warning"

                                onClick={() =>
                                    navigate(`/EditEvent/${params.row.id}`)
                                }
                                disabled={!canEditEvent(params.row.status)}

                            >

                                <EditIcon />

                            </IconButton>
                        </span>

                    </Tooltip>

                    <Tooltip title="Archive">

                        <IconButton

                            color="error"

                            onClick={() =>
                                handleDelete(params.row.id)
                            }

                        >

                            <ArchiveIcon />

                        </IconButton>

                    </Tooltip>

                </>

            )

        }

    ];

    if (loading) {

        return <Loader />;

    }

    return (

        <Box sx={{
        p: 3,
        background: "#FFF8F6",
        // minHeight: "100vh"
      }}>

            <Card>

                <CardContent>

                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={3}
                    >

                        <Typography
                            variant="h4"
                            fontWeight={700}
                            color="#FF2F6D"
                        >
                            Events
                        </Typography>

                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => navigate("/AddEvent")}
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

                    <Stack
                        direction="row"
                        spacing={2}
                        mb={3}
                    >

                        <TextField
                            fullWidth
                            placeholder="Search Events..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />

                        <Button
                            variant="outlined"
                            startIcon={<RefreshIcon />}
                            onClick={loadEvents}
                        >
                            Refresh
                        </Button>

                    </Stack>

                    <DataGrid

                        rows={filteredRows}

                        columns={columns}

                        getRowId={(row) => row.id}

                        autoHeight

                        pageSizeOptions={[10, 20, 50]}

                        initialState={{
                            pagination: {
                                paginationModel: {
                                    pageSize: 10
                                }
                            }
                        }}

                        slots={{
                            toolbar: GridToolbar
                        }}

                    />

                </CardContent>

            </Card>

        </Box>

    );

};

export default EventList;
