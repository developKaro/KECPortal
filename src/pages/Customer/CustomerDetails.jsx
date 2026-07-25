import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Paper,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { styled } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import ArchiveIcon from "@mui/icons-material/Archive";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DescriptionIcon from "@mui/icons-material/Description";
import EditIcon from "@mui/icons-material/Edit";
import EventIcon from "@mui/icons-material/Event";
import GroupsIcon from "@mui/icons-material/Groups";
import NotesIcon from "@mui/icons-material/Notes";
import PaymentsIcon from "@mui/icons-material/Payments";
import PersonIcon from "@mui/icons-material/Person";
import ScheduleIcon from "@mui/icons-material/Schedule";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CommonAlert from "../../components/CommonAlert/CommonAlert";
import CommonButton from "../../components/CommonButton/CommonButton";
import Loader from "../../components/Loader/Loader";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import { formatCurrency, formatDate } from "../../utils/format";
import {
  addEventContact,
  archiveCustomer,
  completeCustomerFollowup,
  createCustomerCommunication,
  createCustomerFollowup,
  createCustomerNote,
  getCustomerDashboard
} from "../../services/customerService";
import CustomerRecordDialog from "./CustomerRecordDialog";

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

const InfoItem = ({ label, value }) => (
  <Box>
    <Typography variant="caption" color="text.secondary">{label}</Typography>
    <Typography variant="body1" fontWeight={600} sx={{ overflowWrap: "anywhere" }}>
      {value === null || value === undefined || value === "" ? "-" : value}
    </Typography>
  </Box>
);

const SectionTitle = ({ title, description, action }) => (
  <Stack
    direction={{ xs: "column", sm: "row" }}
    justifyContent="space-between"
    alignItems={{ xs: "flex-start", sm: "center" }}
    spacing={2}
    sx={{ mb: 3 }}
  >
    <Box>
      <Typography variant="h6" fontWeight={700}>{title}</Typography>
      {description ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {description}
        </Typography>
      ) : null}
    </Box>
    {action}
  </Stack>
);

const RecordsTable = ({ title, description, action, rows, columns, getRowId }) => (
  <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
    <SectionTitle title={title} description={description} action={action} />
    <DataGrid
      autoHeight
      rows={rows || []}
      columns={columns}
      getRowId={getRowId || ((row) => row.id)}
      disableRowSelectionOnClick
      pageSizeOptions={[10, 25, 50]}
      initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
      sx={{
        borderRadius: 2,
        "& .MuiDataGrid-columnHeaders": { bgcolor: "#FFF8F6" }
      }}
    />
  </Paper>
);

const statusColor = (status) => {
  const colors = {
    Active: "success",
    Approved: "success",
    Completed: "success",
    Confirmed: "primary",
    Sent: "primary",
    Pending: "warning",
    "In Progress": "info",
    Rejected: "error",
    Cancelled: "error",
    Blocked: "error",
    Inactive: "default"
  };

  return colors[status] || "default";
};

const formatDateTime = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString("en-IN");
};

const defaultDialogForm = (type) => {
  if (type === "contact") {
    return { event_id: "", customer_id: "", customer_role: "Secondary", remarks: "" };
  }

  if (type === "note") {
    return { note_type: "General", title: "", note: "", follow_up_date: "" };
  }

  if (type === "communication") {
    return {
      communication_type: "Phone",
      subject: "",
      message: "",
      status: "Completed",
      communication_date: new Date().toISOString().slice(0, 16)
    };
  }

  return {
    followup_type: "Call",
    subject: "",
    description: "",
    due_date: "",
    priority: "Medium",
    status: "Pending"
  };
};

const CustomerDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState(0);
  const [dialogType, setDialogType] = useState(null);
  const [dialogForm, setDialogForm] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState({ open: false, title: "", message: "" });

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");
      const data = await getCustomerDashboard(id);
      setDashboard(data);
    } catch (error) {
      setDashboard(null);
      setLoadError(error.message || "Unable to load this customer.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const openDialog = (type) => {
    setDialogType(type);
    setDialogForm(defaultDialogForm(type));
  };

  const closeDialog = () => {
    if (submitting) return;
    setDialogType(null);
    setDialogForm({});
  };

  const saveRelatedRecord = async (form) => {
    try {
      setSubmitting(true);

      if (dialogType === "contact") await addEventContact(form);
      if (dialogType === "note") await createCustomerNote(id, form);
      if (dialogType === "communication") await createCustomerCommunication(id, form);
      if (dialogType === "followup") await createCustomerFollowup(id, form);

      setDialogType(null);
      setDialogForm({});
      await loadDashboard();
      setAlert({ open: true, title: "Success", message: "Customer record saved successfully." });
    } catch (error) {
      setAlert({
        open: true,
        title: "Unable to Save",
        message: error.message || "The customer record could not be saved."
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleArchive = async () => {
    const confirmed = window.confirm(
      "Archive this customer? Their events, payments, documents, and history will be retained."
    );

    if (!confirmed) return;

    try {
      await archiveCustomer(id);
      navigate("/Customer");
    } catch (error) {
      setAlert({
        open: true,
        title: "Unable to Archive",
        message: error.message || "This customer could not be archived."
      });
    }
  };

  const handleCompleteFollowup = async (followupId) => {
    try {
      await completeCustomerFollowup(followupId);
      await loadDashboard();
      setAlert({ open: true, title: "Success", message: "Follow-up marked as completed." });
    } catch (error) {
      setAlert({
        open: true,
        title: "Unable to Update",
        message: error.message || "The follow-up could not be completed."
      });
    }
  };

  const eventMap = useMemo(() => new Map(
    (dashboard?.events || []).map((event) => [event.id, event])
  ), [dashboard?.events]);

  const eventRows = useMemo(() => (dashboard?.events || []).map((event) => {
    const association = dashboard.contacts.find((contact) => (
      contact.event_id === event.id && contact.customer_id === id
    ));

    return { ...event, customer_role: association?.customer_role || "Primary" };
  }), [dashboard, id]);

  const financialRows = useMemo(() => ({
    quotations: (dashboard?.quotations || []).map((quotation) => ({
      ...quotation,
      event_name: eventMap.get(quotation.event_id)?.event_name || "-"
    })),
    payments: (dashboard?.payments || []).map((payment) => ({
      ...payment,
      event_name: eventMap.get(payment.event_id)?.event_name || "-"
    }))
  }), [dashboard?.payments, dashboard?.quotations, eventMap]);

  const eventColumns = useMemo(() => [
    { field: "event_code", headerName: "Event Code", width: 150 },
    { field: "event_name", headerName: "Event Name", flex: 1, minWidth: 200 },
    { field: "customer_role", headerName: "Contact Role", width: 150 },
    { field: "event_type", headerName: "Type", width: 140 },
    { field: "event_date", headerName: "Date", width: 140, valueFormatter: formatDate },
    {
      field: "status",
      headerName: "Status",
      width: 130,
      renderCell: (params) => <Chip size="small" label={params.value} color={statusColor(params.value)} />
    },
    {
      field: "estimated_revenue",
      headerName: "Value",
      width: 145,
      valueFormatter: formatCurrency
    },
    {
      field: "actions",
      headerName: "",
      width: 64,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Tooltip title="View event">
          <IconButton color="primary" size="small" onClick={() => navigate(`/EventDetails/${params.row.id}`)}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )
    }
  ], [navigate]);

  const quotationColumns = [
    { field: "quotation_number", headerName: "Quotation", width: 150 },
    { field: "event_name", headerName: "Event", flex: 1, minWidth: 180 },
    { field: "version_no", headerName: "Version", width: 90 },
    {
      field: "status",
      headerName: "Status",
      width: 120,
      renderCell: (params) => <Chip size="small" label={params.value || "Draft"} color={statusColor(params.value)} />
    },
    { field: "total_amount", headerName: "Total", width: 140, valueFormatter: formatCurrency },
    { field: "discount_amount", headerName: "Discount", width: 130, valueFormatter: formatCurrency },
    { field: "valid_until", headerName: "Valid Until", width: 140, valueFormatter: formatDate }
  ];

  const paymentColumns = [
    { field: "payment_code", headerName: "Payment", width: 150 },
    { field: "event_name", headerName: "Event", flex: 1, minWidth: 180 },
    { field: "payment_date", headerName: "Date", width: 130, valueFormatter: formatDate },
    { field: "payment_type", headerName: "Type", width: 105 },
    { field: "payment_category", headerName: "Category", width: 130 },
    { field: "amount", headerName: "Amount", width: 140, valueFormatter: formatCurrency },
    { field: "payment_mode", headerName: "Mode", width: 130 }
  ];

  const contactColumns = [
    {
      field: "event_name",
      headerName: "Event",
      flex: 1,
      minWidth: 180,
      valueGetter: (_, row) => row.event?.event_name || "-"
    },
    {
      field: "contact_name",
      headerName: "Contact",
      flex: 1,
      minWidth: 180,
      valueGetter: (_, row) => row.contact?.display_name || "-"
    },
    { field: "customer_role", headerName: "Role", width: 160 },
    {
      field: "phone",
      headerName: "Phone",
      width: 140,
      valueGetter: (_, row) => row.contact?.phone || "-"
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1,
      minWidth: 190,
      valueGetter: (_, row) => row.contact?.email || "-"
    },
    { field: "remarks", headerName: "Remarks", flex: 1, minWidth: 160 }
  ];

  const referralRows = useMemo(() => (dashboard?.referrals || []).map((referral) => {
    const isReferrer = referral.customer_id === id;
    return {
      ...referral,
      direction: isReferrer ? "Referred" : "Referred By",
      related_customer: isReferrer
        ? referral.referredCustomer?.display_name
        : referral.referrer?.display_name
    };
  }), [dashboard?.referrals, id]);

  const referralColumns = [
    { field: "direction", headerName: "Relationship", width: 130 },
    { field: "related_customer", headerName: "Customer", flex: 1, minWidth: 190 },
    { field: "referral_date", headerName: "Referral Date", width: 145, valueFormatter: formatDate },
    { field: "referral_reward", headerName: "Reward", width: 130, valueFormatter: formatCurrency },
    {
      field: "payment_status",
      headerName: "Payment",
      width: 125,
      renderCell: (params) => <Chip size="small" label={params.value || "Pending"} color={statusColor(params.value)} />
    },
    { field: "remarks", headerName: "Remarks", flex: 1, minWidth: 160 }
  ];

  const communicationColumns = [
    { field: "communication_date", headerName: "Date", width: 180, valueFormatter: formatDateTime },
    { field: "communication_type", headerName: "Type", width: 125 },
    { field: "subject", headerName: "Subject", flex: 1, minWidth: 180 },
    { field: "message", headerName: "Summary", flex: 1.5, minWidth: 240 },
    {
      field: "status",
      headerName: "Status",
      width: 120,
      renderCell: (params) => <Chip size="small" label={params.value || "Completed"} color={statusColor(params.value)} />
    }
  ];

  const activityColumns = [
    { field: "date", headerName: "Date", width: 180, valueFormatter: formatDateTime },
    { field: "type", headerName: "Type", width: 130 },
    { field: "title", headerName: "Activity", flex: 1, minWidth: 190 },
    { field: "description", headerName: "Details", flex: 1.4, minWidth: 230 }
  ];

  const noteColumns = [
    { field: "created_at", headerName: "Created", width: 180, valueFormatter: formatDateTime },
    { field: "note_type", headerName: "Type", width: 125 },
    { field: "title", headerName: "Title", flex: 1, minWidth: 160 },
    { field: "note", headerName: "Note", flex: 1.5, minWidth: 260 },
    { field: "follow_up_date", headerName: "Follow-up", width: 180, valueFormatter: formatDateTime }
  ];

  const documentColumns = [
    { field: "document_name", headerName: "Document", flex: 1, minWidth: 190 },
    { field: "document_type", headerName: "Type", width: 150 },
    { field: "file_name", headerName: "File", flex: 1, minWidth: 190 },
    { field: "created_at", headerName: "Uploaded", width: 160, valueFormatter: formatDateTime },
    {
      field: "file_url",
      headerName: "Open",
      width: 90,
      sortable: false,
      renderCell: (params) => params.value ? (
        <Button component="a" href={params.value} target="_blank" rel="noreferrer" size="small">
          Open
        </Button>
      ) : <Typography variant="body2">-</Typography>
    }
  ];

  const followupColumns = [
    { field: "due_date", headerName: "Due", width: 180, valueFormatter: formatDateTime },
    { field: "followup_type", headerName: "Type", width: 120 },
    { field: "subject", headerName: "Subject", flex: 1, minWidth: 190 },
    { field: "description", headerName: "Description", flex: 1.3, minWidth: 220 },
    { field: "priority", headerName: "Priority", width: 105 },
    {
      field: "status",
      headerName: "Status",
      width: 120,
      renderCell: (params) => <Chip size="small" label={params.value || "Pending"} color={statusColor(params.value)} />
    },
    {
      field: "actions",
      headerName: "",
      width: 64,
      sortable: false,
      renderCell: (params) => (
        <Tooltip title={params.row.status === "Completed" ? "Completed" : "Mark complete"}>
          <span>
            <IconButton
              color="success"
              size="small"
              disabled={params.row.status === "Completed"}
              onClick={() => handleCompleteFollowup(params.row.id)}
            >
              <CheckCircleIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      )
    }
  ];

  if (loading) return <Loader />;

  if (!dashboard) {
    return (
      <Page>
        <Paper sx={{ p: 4, borderRadius: 3, textAlign: "center" }}>
          <Typography variant="h5" fontWeight={700}>Customer unavailable</Typography>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
            {loadError || "The requested customer could not be loaded."}
          </Typography>
          <Stack direction="row" justifyContent="center" spacing={2}>
            <Button variant="outlined" onClick={() => navigate("/Customer")}>Back to Customers</Button>
            <Button variant="contained" onClick={loadDashboard}>Retry</Button>
          </Stack>
        </Paper>
      </Page>
    );
  }

  const { customer, metrics } = dashboard;
  const summaryMetrics = [
    { label: "Total Events", value: metrics.totalEvents, color: "purple", icon: <EventIcon /> },
    { label: "Upcoming", value: metrics.upcomingEvents, color: "orange", icon: <CalendarMonthIcon /> },
    { label: "Completed", value: metrics.completedEvents, color: "green", icon: <CheckCircleIcon /> },
    { label: "Active", value: metrics.activeEvents, color: "blue", icon: <ScheduleIcon /> },
    { label: "Event Value", value: formatCurrency(metrics.eventValue), color: "purple", icon: <AttachMoneyIcon /> },
    { label: "Amount Paid", value: formatCurrency(metrics.amountPaid), color: "green", icon: <PaymentsIcon /> },
    { label: "Pending", value: formatCurrency(metrics.amountPending), color: "red", icon: <PaymentsIcon /> }
  ];

  const upcomingFollowups = dashboard.followups
    .filter((followup) => !["Completed", "Cancelled"].includes(followup.status))
    .slice(0, 5);

  return (
    <Page>
      <HeaderCard elevation={3}>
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
              <Typography variant="h4" fontWeight={700}>{customer.display_name}</Typography>
              <Typography color="text.secondary">{customer.customer_code}</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 1 }}>
                <Chip size="small" label={customer.customer_status} color={statusColor(customer.customer_status)} />
                <Chip size="small" label={customer.lead_stage} color="primary" />
                <Chip size="small" label={customer.customer_type} variant="outlined" />
              </Stack>
            </Box>
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} width={{ xs: "100%", md: "auto" }}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate("/Customer")}
              sx={{ minWidth: { xs: "100%", sm: 110 } }}
            >
              Back
            </Button>
            <Button
              variant="contained"
              color="warning"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/EditCustomer/${id}`)}
              sx={{ minWidth: { xs: "100%", sm: 120 } }}
            >
              Edit
            </Button>
            <Button
              variant="contained"
              color="error"
              startIcon={<ArchiveIcon />}
              onClick={handleArchive}
              sx={{ minWidth: { xs: "100%", sm: 120 } }}
            >
              Archive
            </Button>
          </Stack>
        </Stack>

        <Divider sx={{ my: 3 }} />
        <Tabs
          value={tab}
          onChange={(_, value) => setTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Customer dashboard sections"
          sx={{ "& .MuiTab-root": { textTransform: "none", fontWeight: 700 } }}
        >
          <Tab label="Overview" />
          <Tab label={`Events (${dashboard.events.length})`} />
          <Tab label="Financials" />
          <Tab label={`Contacts (${dashboard.contacts.length})`} />
          <Tab label="Referrals & Source" />
          <Tab label="Activity" />
          <Tab label="Documents & Notes" />
          <Tab label={`Follow-ups (${dashboard.followups.length})`} />
        </Tabs>
      </HeaderCard>

      {dashboard.warnings.length ? (
        <Paper variant="outlined" sx={{ p: 2, mb: 3, borderColor: "warning.light", bgcolor: "#FFF8E1" }}>
          <Typography variant="body2" color="warning.dark">
            Some related information could not be loaded: {dashboard.warnings.join(" ")}
          </Typography>
        </Paper>
      ) : null}

      {tab === 0 && (
        <Stack spacing={3}>
          <SummaryCard metrics={summaryMetrics} />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "1.35fr 1fr" },
              gap: 3
            }}
          >
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={700} color="#FF2F6D">Customer Details</Typography>
              <Divider sx={{ my: 2.5 }} />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                  gap: 3
                }}
              >
                <InfoItem label="Phone" value={customer.phone} />
                <InfoItem label="WhatsApp" value={customer.whatsapp_number} />
                <InfoItem label="Email" value={customer.email} />
                <InfoItem label="Company" value={customer.company_name} />
                <InfoItem label="Preferred Contact" value={customer.preferred_contact_method} />
                <InfoItem label="Language" value={customer.communication_language} />
                <InfoItem label="Address" value={[customer.address_line1, customer.city, customer.state].filter(Boolean).join(", ")} />
                <InfoItem label="Loyalty Points" value={customer.loyalty_points || 0} />
              </Box>
            </Paper>
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={700} color="#FF2F6D">Journey & Source</Typography>
              <Divider sx={{ my: 2.5 }} />
              <Stack spacing={2.5}>
                <InfoItem label="Current Journey Stage" value={customer.lead_stage} />
                <InfoItem label="Source" value={dashboard.source?.source_name || "Not specified"} />
                <InfoItem label="Source Type" value={dashboard.source?.source_type} />
                <InfoItem label="Campaign" value={dashboard.source?.campaign_name} />
                <InfoItem label="Referred By" value={dashboard.referrer?.display_name} />
              </Stack>
            </Paper>
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "1.35fr 1fr" },
              gap: 3
            }}
          >
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={700}>Recent Activity</Typography>
              <Divider sx={{ my: 2 }} />
              <Stack spacing={2}>
                {dashboard.activities.slice(0, 5).map((activity) => (
                  <Box key={activity.id}>
                    <Stack direction="row" justifyContent="space-between" spacing={2}>
                      <Typography fontWeight={700}>{activity.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{formatDateTime(activity.date)}</Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      {activity.type} · {activity.description}
                    </Typography>
                  </Box>
                ))}
                {!dashboard.activities.length ? <Typography color="text.secondary">No recent activity.</Typography> : null}
              </Stack>
            </Paper>
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={700}>Upcoming Follow-ups</Typography>
              <Divider sx={{ my: 2 }} />
              <Stack spacing={2}>
                {upcomingFollowups.map((followup) => (
                  <Box key={followup.id}>
                    <Typography fontWeight={700}>{followup.subject}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatDateTime(followup.due_date)} · {followup.priority}
                    </Typography>
                  </Box>
                ))}
                {!upcomingFollowups.length ? <Typography color="text.secondary">No pending follow-ups.</Typography> : null}
              </Stack>
            </Paper>
          </Box>
        </Stack>
      )}

      {tab === 1 && (
        <RecordsTable
          title="Customer Events"
          description="Includes events where this customer is primary or an additional contact."
          action={(
            <CommonButton
              startIcon={<AddIcon />}
              onClick={() => navigate("/AddEvent", { state: { customerId: id, customerName: customer.display_name } })}
              sx={{ minWidth: 140 }}
            >
              Add Event
            </CommonButton>
          )}
          rows={eventRows}
          columns={eventColumns}
        />
      )}

      {tab === 2 && (
        <Stack spacing={3}>
          <SummaryCard metrics={summaryMetrics.slice(4)} />
          <RecordsTable
            title="Quotations"
            description="All quotation versions shared with this customer, including approval status and discounts."
            rows={financialRows.quotations}
            columns={quotationColumns}
          />
          <RecordsTable
            title="Payments"
            description="Advances, balances, and refunds from events where this customer is primary; the current payment schema cannot attribute shared-event payments per contact."
            rows={financialRows.payments}
            columns={paymentColumns}
          />
        </Stack>
      )}

      {tab === 3 && (
        <RecordsTable
          title="Event Contacts"
          description="Primary and additional contacts across all associated events."
          action={(
            <CommonButton startIcon={<GroupsIcon />} onClick={() => openDialog("contact")} sx={{ minWidth: 170 }}>
              Add Contact
            </CommonButton>
          )}
          rows={dashboard.contacts}
          columns={contactColumns}
        />
      )}

      {tab === 4 && (
        <Stack spacing={3}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <SectionTitle title="Customer Source" description="How this customer reached the business." />
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                gap: 3
              }}
            >
              <InfoItem label="Source" value={dashboard.source?.source_name || "Not specified"} />
              <InfoItem label="Type" value={dashboard.source?.source_type} />
              <InfoItem label="Campaign" value={dashboard.source?.campaign_name} />
              <InfoItem label="Contact Person" value={dashboard.source?.contact_person} />
              <InfoItem label="Source Customers" value={dashboard.source?.total_customers} />
              <InfoItem label="Source Business" value={dashboard.source ? formatCurrency(dashboard.source.total_business) : "-"} />
            </Box>
          </Paper>
          <RecordsTable
            title="Referral Relationships"
            description={dashboard.referrer ? `Originally referred by ${dashboard.referrer.display_name}.` : "Referral rewards and payout status."}
            rows={referralRows}
            columns={referralColumns}
          />
        </Stack>
      )}

      {tab === 5 && (
        <Stack spacing={3}>
          <RecordsTable
            title="Communication History"
            description="Calls, meetings, email, WhatsApp, SMS, and other customer communication."
            action={(
              <CommonButton startIcon={<AddIcon />} onClick={() => openDialog("communication")} sx={{ minWidth: 190 }}>
                Log Communication
              </CommonButton>
            )}
            rows={dashboard.communications}
            columns={communicationColumns}
          />
          <RecordsTable
            title="Recent Activity"
            description="Combined customer, event, quotation, payment, communication, note, and follow-up activity."
            rows={dashboard.activities}
            columns={activityColumns}
          />
        </Stack>
      )}

      {tab === 6 && (
        <Stack spacing={3}>
          <RecordsTable
            title="Customer Notes"
            description="Persistent customer notes and optional follow-up dates."
            action={(
              <CommonButton startIcon={<NotesIcon />} onClick={() => openDialog("note")} sx={{ minWidth: 145 }}>
                Add Note
              </CommonButton>
            )}
            rows={dashboard.notes}
            columns={noteColumns}
          />
          <RecordsTable
            title="Customer Documents"
            description="Documents already registered for this customer. Upload requires a configured private Storage bucket."
            action={<DescriptionIcon color="action" />}
            rows={dashboard.documents}
            columns={documentColumns}
          />
        </Stack>
      )}

      {tab === 7 && (
        <RecordsTable
          title="Upcoming Follow-ups"
          description="Schedule and complete customer calls, meetings, messages, and site visits."
          action={(
            <CommonButton startIcon={<AddIcon />} onClick={() => openDialog("followup")} sx={{ minWidth: 180 }}>
              Add Follow-up
            </CommonButton>
          )}
          rows={dashboard.followups}
          columns={followupColumns}
        />
      )}

      <CustomerRecordDialog
        open={Boolean(dialogType)}
        type={dialogType}
        form={dialogForm}
        events={dashboard.events}
        customerOptions={dashboard.customerOptions}
        submitting={submitting}
        onChange={setDialogForm}
        onClose={closeDialog}
        onSubmit={saveRelatedRecord}
      />

      <CommonAlert
        open={alert.open}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert({ open: false, title: "", message: "" })}
      />
    </Page>
  );
};

export default CustomerDetails;
