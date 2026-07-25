import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Loader from "../../components/Loader/Loader";
import CommonAlert from "../../components/CommonAlert/CommonAlert";

import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    IconButton,
    Stack,
    TextField,
    Typography,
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
import DeleteIcon from "@mui/icons-material/Delete";

import { closeInvestor, getInvestors } from "../../services/investorService";
import { formatCurrency } from "../../utils/format";

const getStatusColor = (status) => {
    const colors = {
        Active: "success",
        Inactive: "default",
        "Pending Withdrawal": "warning",
        Closed: "error"
    };

    return colors[status] || "default";
};

const InvestorList = () => {
    const navigate = useNavigate();
    const [investors, setInvestors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });

    const loadInvestors = async () => {
        try {
            setLoading(true);

            const data = await getInvestors();

            setInvestors(data || []);
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to load investors."
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInvestors();
    }, []);

    const handleClose = async (id) => {
        const confirmClose = window.confirm(
            "Close this investor account? Financial history will be preserved."
        );

        if (!confirmClose) return;

        try {
            setLoading(true);

            await closeInvestor(id);

            await loadInvestors();
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to close the investor."
            });

            setLoading(false);
        }
    };

    const filteredRows = useMemo(() => {
        if (!search) return investors;

        const term = search.toLowerCase();

        return investors.filter((investor) =>
            investor.investor_name?.toLowerCase().includes(term) ||
            investor.investor_code?.toLowerCase().includes(term) ||
            investor.mobile?.toLowerCase().includes(term) ||
            investor.email?.toLowerCase().includes(term)
        );
    }, [investors, search]);

    const columns = [
        {
            field: "investor_code",
            headerName: "Investor Code",
            width: 150
        },
        {
            field: "investor_name",
            headerName: "Investor Name",
            flex: 1,
            minWidth: 200
        },
        {
            field: "mobile",
            headerName: "Mobile",
            width: 140
        },
        {
            field: "email",
            headerName: "Email",
            flex: 1,
            minWidth: 200
        },
        {
            field: "total_investment",
            headerName: "Total Investment",
            width: 160,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "available_balance",
            headerName: "Available Balance",
            width: 160,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "status",
            headerName: "Status",
            width: 120,
            renderCell: (params) => (
                <Chip
                    size="small"
                    label={params.value || "Active"}
                    color={getStatusColor(params.value)}
                />
            )
        },
        {
            field: "actions",
            headerName: "Actions",
            width: 160,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <>
                    <Tooltip title="View">
                        <IconButton
                            color="primary"
                            onClick={() => navigate(`/InvestorDetails/${params.row.id}`)}
                        >
                            <VisibilityIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                        <IconButton
                            color="warning"
                            onClick={() => navigate(`/EditInvestor/${params.row.id}`)}
                        >
                            <EditIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Close Account">
                        <IconButton
                            color="error"
                            onClick={() => handleClose(params.row.id)}
                            disabled={params.row.status === "Closed"}
                        >
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>
                </>
            )
        }
    ];

    return (
        <Box sx={{ p: 3, background: "#FFF8F6" }}>
            <Card elevation={3}>
                <CardContent>
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{ mb: 3 }}
                    >
                        <Typography variant="h4" fontWeight={700} color="#FF2F6D">
                            Investors
                        </Typography>

                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => navigate("/AddInvestor")}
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
                                    background: "linear-gradient(90deg,#E61E5C,#FF7846)"
                                }
                            }}
                        >
                            Add Investor
                        </Button>
                    </Stack>

                    <Stack direction="row" spacing={2} mb={3}>
                        <TextField
                            fullWidth
                            placeholder="Search Investor..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <Button
                            variant="outlined"
                            startIcon={<RefreshIcon />}
                            onClick={loadInvestors}
                            disabled={loading}
                        >
                            Refresh
                        </Button>
                    </Stack>

                    {loading ? (
                        <Loader />
                    ) : (
                        <DataGrid
                            rows={filteredRows}
                            columns={columns}
                            getRowId={(row) => row.id}
                            autoHeight
                            pageSizeOptions={[10, 20, 50]}
                            initialState={{
                                pagination: {
                                    paginationModel: { pageSize: 10 }
                                }
                            }}
                            slots={{ toolbar: GridToolbar }}
                            sx={{
                                borderRadius: 3,
                                "& .MuiDataGrid-columnHeaders": {
                                    background: "#241B2F",
                                    fontWeight: "bold"
                                },
                                "& .MuiDataGrid-row:hover": {
                                    background: "#FFF3F5"
                                }
                            }}
                        />
                    )}
                </CardContent>
            </Card>

            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() => setAlert({ open: false, title: "", message: "" })}
            />
        </Box>
    );
};

export default InvestorList;
