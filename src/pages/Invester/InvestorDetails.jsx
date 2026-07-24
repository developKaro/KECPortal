import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    Paper,
    Stack,
    Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import PersonIcon from "@mui/icons-material/Person";

import Loader from "../../components/Loader/Loader";
import CommonAlert from "../../components/CommonAlert/CommonAlert";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import {
    getInvestorById,
    getInvestorInvestments
} from "../../services/investorService";
import { formatCurrency, formatDate } from "../../utils/format";

const getStatusColor = (status) => {
    const colors = {
        Active: "success",
        Inactive: "default",
        Blocked: "error",
        Completed: "primary",
        Closed: "default"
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

/**
 * Phase 1 scope: investor profile, balances, and capital contribution
 * history. Full Overview / Events / Transactions tabs and the
 * financial dashboard are delivered in the next phase.
 */
const InvestorDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [investor, setInvestor] = useState(null);
    const [investments, setInvestments] = useState([]);
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });

    useEffect(() => {
        const loadInvestor = async () => {
            try {
                setLoading(true);

                const [investorData, investmentData] = await Promise.all([
                    getInvestorById(id),
                    getInvestorInvestments(id)
                ]);

                setInvestor(investorData);
                setInvestments(investmentData || []);
            } catch (error) {
                setAlert({
                    open: true,
                    title: "Error",
                    message: error.message || "Unable to load the investor."
                });
            } finally {
                setLoading(false);
            }
        };

        loadInvestor();
    }, [id]);

    if (loading) {
        return <Loader />;
    }

    if (!investor) {
        return (
            <Box sx={{ minHeight: "100vh", p: 3, bgcolor: "#FFF8F6" }}>
                <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
                    <Typography variant="h6" fontWeight={700}>
                        Investor not found
                    </Typography>
                </Paper>
                <CommonAlert
                    {...alert}
                    onClose={() => setAlert({ open: false, title: "", message: "" })}
                />
            </Box>
        );
    }

    const summaryMetrics = [
        {
            label: "Total Investment",
            value: formatCurrency(investor.total_investment),
            color: "blue",
            icon: <PersonIcon />
        },
        {
            label: "Available Balance",
            value: formatCurrency(investor.available_balance),
            color: "green",
            icon: <PersonIcon />
        },
        {
            label: "Allocated Balance",
            value: formatCurrency(investor.allocated_balance),
            color: "orange",
            icon: <PersonIcon />
        }
    ];

    const investmentColumns = [
        {
            field: "investment_date",
            headerName: "Date",
            width: 130,
            valueFormatter: (value) => formatDate(value)
        },
        {
            field: "amount",
            headerName: "Amount",
            width: 150,
            valueFormatter: (value) => formatCurrency(value)
        },
        { field: "investment_type", headerName: "Type", width: 150 },
        {
            field: "status",
            headerName: "Status",
            width: 130,
            renderCell: (params) => (
                <Chip size="small" label={params.value} color={getStatusColor(params.value)} />
            )
        },
        { field: "remarks", headerName: "Remarks", flex: 1, minWidth: 200 }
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
                            <PersonIcon sx={{ fontSize: 40 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="h4" fontWeight={700}>
                                {investor.investor_name}
                            </Typography>
                            <Typography color="text.secondary">
                                {investor.investor_code || "Investor code unavailable"}
                            </Typography>
                            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                <Chip
                                    size="small"
                                    label={investor.status || "Active"}
                                    color={getStatusColor(investor.status)}
                                />
                            </Stack>
                        </Box>
                    </Stack>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} width={{ xs: "100%", md: "auto" }}>
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate("/Investor")}
                            sx={{ minWidth: { xs: "100%", sm: 120 } }}
                        >
                            Back
                        </Button>
                        <Button
                            variant="contained"
                            color="warning"
                            startIcon={<EditIcon />}
                            onClick={() => navigate(`/EditInvestor/${investor.id}`)}
                            sx={{ minWidth: { xs: "100%", sm: 140 } }}
                        >
                            Edit
                        </Button>
                    </Stack>
                </Stack>
            </Paper>

            <Stack spacing={3}>
                <SummaryCard metrics={summaryMetrics} />

                <Paper sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}>
                    <Typography variant="h6" fontWeight={700}>
                        Investor Information
                    </Typography>
                    <Divider sx={{ my: 2.5 }} />
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))" },
                            gap: 3
                        }}
                    >
                        <InfoItem label="Mobile" value={investor.mobile} />
                        <InfoItem label="Alternate Mobile" value={investor.alternate_mobile} />
                        <InfoItem label="Email" value={investor.email} />
                        <InfoItem label="PAN Number" value={investor.pan_number} />
                        <InfoItem label="Aadhaar Number" value={investor.aadhar_number} />
                        <InfoItem label="Investment Start Date" value={formatDate(investor.investment_start_date)} />
                        <InfoItem label="Bank Name" value={investor.bank_name} />
                        <InfoItem label="Account Number" value={investor.bank_account_number} />
                        <InfoItem label="IFSC" value={investor.bank_ifsc} />
                        <Box sx={{ gridColumn: { xs: "auto", md: "1 / -1" } }}>
                            <InfoItem
                                label="Address"
                                value={[investor.address_line1, investor.address_line2, investor.city, investor.state, investor.postal_code, investor.country]
                                    .filter(Boolean)
                                    .join(", ")}
                            />
                        </Box>
                        <Box sx={{ gridColumn: { xs: "auto", md: "1 / -1" } }}>
                            <InfoItem label="Notes" value={investor.notes} />
                        </Box>
                    </Box>
                </Paper>

                <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>
                        Investment History
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Capital contributions recorded for this investor.
                    </Typography>
                    <DataGrid
                        autoHeight
                        rows={investments}
                        columns={investmentColumns}
                        getRowId={(row) => row.id}
                        disableRowSelectionOnClick
                        pageSizeOptions={[10, 25, 50]}
                        initialState={{
                            pagination: { paginationModel: { pageSize: 10 } }
                        }}
                        sx={{
                            borderRadius: 2,
                            "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" }
                        }}
                    />
                </Paper>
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

export default InvestorDetails;
