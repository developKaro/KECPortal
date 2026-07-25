import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Loader from "../../components/Loader/Loader";

import {
  Box,
  Button,
  Card,
  CardContent,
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
import ArchiveIcon from "@mui/icons-material/Archive";

import { getCustomers, archiveCustomer } from "../../services/customerService";

const CustomerList = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadCustomers = async () => {

    try {

      setLoading(true);

      const data = await getCustomers();

      setCustomers(data || []);

    } catch (err) {

      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleArchive = async (id) => {

    const confirmArchive = window.confirm(
      "Archive this customer? Their events, payments, and history will be retained."
    );

    if (!confirmArchive) return;

    try {

      await archiveCustomer(id);

      loadCustomers();

    } catch (err) {

      alert(err.message);

    }

  };

  const filteredRows = useMemo(() => {

    if (!search) return customers;

    return customers.filter((customer) => {

      return (

        customer.display_name
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||

        customer.customer_code
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||

        customer.phone
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||

        customer.email
          ?.toLowerCase()
          .includes(search.toLowerCase())

      );

    });

  }, [customers, search]);

  const columns = [

    {
      field: "customer_code",
      headerName: "Customer Code",
      width: 160,
    },
    {
      field: "display_name",
      headerName: "Customer Name",
      flex: 1,
      minWidth: 220,
    },
    {
      field: "phone",
      headerName: "Phone",
      width: 140,
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1,
      minWidth: 220,
    },
    {
      field: "customer_status",
      headerName: "Status",
      width: 120,
    },
    {
      field: "created_at",
      headerName: "Created",
      width: 180,
      valueGetter: (value) => {
        if (!value) return "";
        return new Date(value).toLocaleDateString();
      }
    },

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
                navigate(`/CustomerDetails/${params.row.id}`)
              }
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit">
            <IconButton
              color="warning"
              onClick={() =>
                navigate(`/EditCustomer/${params.row.id}`)
              }
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Archive">
            <IconButton
              color="error"
              onClick={() =>
                handleArchive(params.row.id)
              }
            >
              <ArchiveIcon />
            </IconButton>
          </Tooltip>
        </>
      )
    }
  ];

  return (

    <Box
      sx={{
        p: 3,
        background: "#FFF8F6",
        // minHeight: "100vh"
      }}
    >

      <Card elevation={3}>
        <CardContent>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 3 }}
          >
            <Typography
              variant="h4"
              fontWeight={700}
              color="#FF2F6D"
            >
              Customers
            </Typography>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate("/AddCustomer")}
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
              Add Customer
            </Button>
          </Stack>
          <Stack
            direction="row"
            spacing={2}
            mb={3}
          >
            <TextField
              fullWidth
              placeholder="Search Customer..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadCustomers}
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
                  paginationModel: {
                    pageSize: 10
                  }
                }
              }}

              slots={{
                toolbar: GridToolbar
              }}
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
    </Box>
  );
};

export default CustomerList;
