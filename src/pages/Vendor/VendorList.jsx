import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Box,
    Paper,
    Stack,
    TextField,
    IconButton,
    Tooltip
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";

import Title from "../../components/Title/Title";
import Loader from "../../components/Loader/Loader";
import CommonAlert from "../../components/CommonAlert/CommonAlert";
import CommonButton from "../../components/CommonButton/CommonButton";

import {
    getVendors,
    deactivateVendor
} from "../../services/vendorService";

const VendorList = () => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);

    const [vendors, setVendors] = useState([]);

    const [search, setSearch] = useState("");

    const [alert, setAlert] = useState({
        open: false,
        title: "",
        message: ""
    });

    useEffect(() => {
        loadVendors();
    }, []);

    const loadVendors = async () => {

        try {

            setLoading(true);

            const data = await getVendors();

            setVendors(data);

        }
        catch (error) {

            setAlert({
                open: true,
                title: "Error",
                message: error.message
            });

        }
        finally {

            setLoading(false);

        }

    };

    const handleDeactivate = async (vendor) => {

        if (vendor.status === "Inactive") return;

        const confirmed = window.confirm(
            `Deactivate ${vendor.vendor_name}? Their history will be preserved and they will no longer be available for new assignments.`
        );

        if (!confirmed) return;

        try {

            await deactivateVendor(vendor.id);

            setVendors((currentVendors) =>
                currentVendors.map((item) =>
                    item.id === vendor.id
                        ? { ...item, status: "Inactive" }
                        : item
                )
            );

            setAlert({
                open: true,
                title: "Success",
                message: "Vendor deactivated successfully."
            });

        }
        catch (error) {

            setAlert({
                open: true,
                title: "Error",
                message: error.message
            });

        }

    };

    const filteredRows = useMemo(() => {

        return vendors.filter((item) =>

            item.vendor_name?.toLowerCase().includes(search.toLowerCase()) ||
            item.vendor_code?.toLowerCase().includes(search.toLowerCase()) ||
            item.mobile?.includes(search)

        );

    }, [vendors, search]);

    const columns = [

        {
            field: "vendor_code",
            headerName: "Vendor Code",
            flex: 1
        },
        {
            field: "vendor_name",
            headerName: "Vendor Name",
            flex: 2
        },
        {
            field: "category",
            headerName: "Vendor Type",
            flex: 1,
            renderCell: (params) =>
                params.row.vendor_categories?.category_name || "-"
        },
        {
            field: "mobile",
            headerName: "Phone",
            flex: 1.3
        },
        {
            field: "email",
            headerName: "Email",
            flex: 2
        },
        {
            field: "status",
            headerName: "Status",
            flex: 1
        },
        {
            field: "actions",
            headerName: "Actions",
            sortable: false,
            filterable: false,
            width: 170,
            renderCell: (params) => (

                <Stack direction="row" spacing={1}>

                    <Tooltip title="View">

                        <IconButton
                            color="primary"
                            onClick={() => navigate(`/VendorDetails/${params.row.id}`)}
                        >
                            <VisibilityIcon />
                        </IconButton>

                    </Tooltip>

                    <Tooltip title="Edit">

                        <IconButton
                            color="success"
                            onClick={() => navigate(`/EditVendor/${params.row.id}`)}
                        >
                            <EditIcon />
                        </IconButton>

                    </Tooltip>

                    <Tooltip
                        title={params.row.status === "Inactive"
                            ? "Vendor is inactive"
                            : "Deactivate vendor"}
                    >

                        <span>
                            <IconButton
                                color="error"
                                disabled={params.row.status === "Inactive"}
                                onClick={() => handleDeactivate(params.row)}
                            >
                                <DeleteIcon />
                            </IconButton>
                        </span>

                    </Tooltip>

                </Stack>

            )
        }

    ];

    if (loading) {

        return <Loader />;

    }

    return (

        <Box>

            <Title>Vendors</Title>

            <Paper sx={{ p: 3 }}>

                <Stack
                    direction="row"
                    spacing={2}
                    mb={3}
                >

                    <TextField
                        fullWidth
                        label="Search Vendor"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <CommonButton
                        startIcon={<AddIcon />}
                        onClick={() => navigate("/AddVendor")}
                    >
                        Add Vendor
                    </CommonButton>

                </Stack>

                <DataGrid
                    autoHeight
                    rows={filteredRows}
                    columns={columns}
                    getRowId={(row) => row.id}
                    pageSizeOptions={[10, 25, 50]}
                    initialState={{
                        pagination: {
                            paginationModel: {
                                pageSize: 10
                            }
                        }
                    }}
                />

            </Paper>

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

export default VendorList;
