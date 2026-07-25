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

import { DataGrid, GridToolbar } from "@mui/x-data-grid";

import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import BlockIcon from "@mui/icons-material/Block";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { getStaffList, deactivateStaff, reactivateStaff } from "../../services/staffService";
import { formatCurrency } from "../../utils/format";

const getStatusColor = (status) => (status === "Active" ? "success" : "default");

const StaffList = () => {
    const navigate = useNavigate();
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });

    const loadStaff = async () => {
        try {
            setLoading(true);
            const data = await getStaffList();
            setStaff(data || []);
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message || "Unable to load staff." });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStaff();
    }, []);

    const handleToggleStatus = async (row) => {
        const isActive = row.status === "Active";
        const confirmMessage = isActive
            ? `Mark ${row.full_name} as Inactive?`
            : `Reactivate ${row.full_name}?`;

        if (!window.confirm(confirmMessage)) return;

        try {
            setLoading(true);
            if (isActive) {
                await deactivateStaff(row.id);
            } else {
                await reactivateStaff(row.id);
            }
            await loadStaff();
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message || "Unable to update status." });
            setLoading(false);
        }
    };

    const filteredRows = useMemo(() => {
        if (!search) return staff;
        const term = search.toLowerCase();
        return staff.filter((s) =>
            s.full_name?.toLowerCase().includes(term) ||
            s.staff_code?.toLowerCase().includes(term) ||
            s.mobile?.toLowerCase().includes(term) ||
            s.email?.toLowerCase().includes(term) ||
            s.staff_role?.role_name?.toLowerCase().includes(term)
        );
    }, [staff, search]);

    const columns = [
        { field: "staff_code", headerName: "Staff ID", width: 140 },
        { field: "full_name", headerName: "Name", flex: 1, minWidth: 180 },
        {
            field: "role",
            headerName: "Role",
            width: 150,
            valueGetter: (_, row) => row.staff_role?.role_name || "-"
        },
        { field: "employment_type", headerName: "Type", width: 130 },
        {
            field: "current_salary",
            headerName: "Current Salary",
            width: 150,
            valueFormatter: (value) => formatCurrency(value)
        },
        {
            field: "status",
            headerName: "Status",
            width: 110,
            renderCell: (params) => (
                <Chip size="small" label={params.value || "Active"} color={getStatusColor(params.value)} />
            )
        },
        {
            field: "actions",
            headerName: "Actions",
            width: 170,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <>
                    <Tooltip title="View">
                        <IconButton color="primary" onClick={() => navigate(`/StaffDetails/${params.row.id}`)}>
                            <VisibilityIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                        <IconButton color="warning" onClick={() => navigate(`/EditStaff/${params.row.id}`)}>
                            <EditIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={params.row.status === "Active" ? "Mark Inactive" : "Reactivate"}>
                        <IconButton
                            color={params.row.status === "Active" ? "error" : "success"}
                            onClick={() => handleToggleStatus(params.row)}
                        >
                            {params.row.status === "Active" ? <BlockIcon /> : <CheckCircleIcon />}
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
                    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
                        <Typography variant="h4" fontWeight={700} color="#FF2F6D">
                            Employees
                        </Typography>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => navigate("/AddStaff")}
                            sx={{
                                ml: "auto",
                                background: "linear-gradient(90deg,#FF2F6D,#FF8A5B)",
                                borderRadius: "10px",
                                px: 3,
                                py: 1.2,
                                textTransform: "none",
                                fontWeight: 600,
                                boxShadow: "0 8px 20px rgba(255,47,109,.35)",
                                "&:hover": { background: "linear-gradient(90deg,#E61E5C,#FF7846)" }
                            }}
                        >
                            Add Employee
                        </Button>
                    </Stack>

                    <Stack direction="row" spacing={2} mb={3}>
                        <TextField
                            fullWidth
                            placeholder="Search Employee..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <Button variant="outlined" startIcon={<RefreshIcon />} onClick={loadStaff} disabled={loading}>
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
                            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                            slots={{ toolbar: GridToolbar }}
                            sx={{
                                borderRadius: 3,
                                "& .MuiDataGrid-columnHeaders": { background: "#241B2F", fontWeight: "bold" },
                                "& .MuiDataGrid-row:hover": { background: "#FFF3F5" }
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

export default StaffList;
