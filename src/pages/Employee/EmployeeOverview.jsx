import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    IconButton,
    Menu,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Tooltip,
    Typography
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import ArchiveIcon from "@mui/icons-material/Archive";
import BadgeIcon from "@mui/icons-material/Badge";
import DownloadIcon from "@mui/icons-material/Download";
import EditIcon from "@mui/icons-material/Edit";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import LogoutIcon from "@mui/icons-material/Logout";
import PaymentsIcon from "@mui/icons-material/Payments";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";

import CommonAlert from "../../components/CommonAlert/CommonAlert";
import Loader from "../../components/Loader/Loader";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import Title from "../../components/Title/Title";
import EmployeeDetailsView from "../../components/Employee/EmployeeDetailsView";
import EmployeeFormDialog from "../../components/Employee/EmployeeFormDialog";
import EmployeeRecordDialog from "../../components/Employee/EmployeeRecordDialog";
import {
    archiveEmployee,
    createEmployee,
    exitEmployee,
    getEmployees,
    updateEmployee,
    uploadEmployeeDocument
} from "../../services/employeeService";
import { exportEmployees } from "../../utils/employeeExports";
import { formatCurrency, formatDate } from "../../utils/format";

const statusColor = (status) => {
    if (status === "Active") return "success";
    if (status === "On Leave") return "warning";
    if (status === "Inactive") return "default";
    return "default";
};

const EmployeeOverview = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [search, setSearch] = useState("");
    const [department, setDepartment] = useState("All");
    const [status, setStatus] = useState("All");
    const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
    const [detailsRevision, setDetailsRevision] = useState(0);
    const [formOpen, setFormOpen] = useState(false);
    const [formMode, setFormMode] = useState("add");
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [exitEmployeeRecord, setExitEmployeeRecord] = useState(null);
    const [saving, setSaving] = useState(false);
    const [exportAnchor, setExportAnchor] = useState(null);
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });

    const loadEmployees = useCallback(async () => {
        try {
            setLoading(true);
            setLoadError("");
            setEmployees(await getEmployees());
        } catch (error) {
            setLoadError(error.message || "Unable to load employees.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadEmployees();
    }, [loadEmployees]);

    const departmentOptions = useMemo(() => (
        [...new Set(employees.map((employee) => employee.department).filter(Boolean))]
            .sort((first, second) => first.localeCompare(second))
    ), [employees]);

    const filteredEmployees = useMemo(() => {
        const query = search.trim().toLowerCase();

        return employees.filter((employee) => {
            const matchesSearch = !query || [
                employee.employee_code,
                employee.full_name,
                employee.department,
                employee.designation,
                employee.phone,
                employee.email
            ].some((value) => String(value || "").toLowerCase().includes(query));
            const matchesDepartment = department === "All" || employee.department === department;
            const matchesStatus = status === "All" || employee.status === status;

            return matchesSearch && matchesDepartment && matchesStatus;
        });
    }, [department, employees, search, status]);

    const summary = useMemo(() => ({
        active: employees.filter((employee) => employee.status === "Active").length,
        events: employees.reduce((sum, employee) => sum + Number(employee.total_events || 0), 0),
        paid: employees.reduce((sum, employee) => sum + Number(employee.paid_amount || 0), 0),
        pending: employees.reduce((sum, employee) => sum + Number(employee.pending_amount || 0), 0)
    }), [employees]);

    const openAdd = () => {
        setFormMode("add");
        setEditingEmployee(null);
        setFormOpen(true);
    };

    const openEdit = useCallback((employee) => {
        setFormMode("edit");
        setEditingEmployee(employee);
        setFormOpen(true);
    }, []);

    const saveEmployee = async (form, documents) => {
        try {
            setSaving(true);

            if (formMode === "edit") {
                await updateEmployee(editingEmployee.id, form);
                await loadEmployees();
                setDetailsRevision((current) => current + 1);
                setFormOpen(false);
                setAlert({
                    open: true,
                    title: "Success",
                    message: "Employee details updated successfully."
                });
                return;
            }

            const created = await createEmployee(form);
            const uploads = Object.entries(documents || {})
                .filter(([, file]) => Boolean(file))
                .map(([documentType, file]) => (
                    uploadEmployeeDocument(created.id, documentType, file)
                ));
            const uploadResults = await Promise.allSettled(uploads);
            const uploadFailures = uploadResults.filter((result) => result.status === "rejected");

            await loadEmployees();
            setFormOpen(false);
            setAlert({
                open: true,
                title: uploadFailures.length > 0 ? "Employee Created" : "Success",
                message: uploadFailures.length > 0
                    ? `Employee created, but ${uploadFailures.length} private document upload${uploadFailures.length === 1 ? "" : "s"} failed. Open Documents to retry.`
                    : "Employee and selected documents saved successfully."
            });
        } catch (error) {
            setAlert({
                open: true,
                title: "Unable to Save",
                message: error.message || "The employee could not be saved."
            });
        } finally {
            setSaving(false);
        }
    };

    const handleArchive = useCallback(async (employee) => {
        const confirmed = window.confirm(
            `Archive ${employee.full_name}? All financial and event history will be retained.`
        );
        if (!confirmed) return;

        try {
            await archiveEmployee(employee.id);
            await loadEmployees();
            setAlert({
                open: true,
                title: "Success",
                message: "Employee archived without deleting historical records."
            });
        } catch (error) {
            setAlert({
                open: true,
                title: "Unable to Archive",
                message: error.message || "The employee could not be archived."
            });
        }
    }, [loadEmployees]);

    const saveExit = async (form) => {
        try {
            setSaving(true);
            await exitEmployee(exitEmployeeRecord.id, form);
            setExitEmployeeRecord(null);
            await loadEmployees();
            setAlert({
                open: true,
                title: "Success",
                message: "Exit, final settlement, pending salary, and pending incentives recorded."
            });
        } catch (error) {
            setAlert({
                open: true,
                title: "Unable to Complete Exit",
                message: error.message || "Employee exit details could not be saved."
            });
        } finally {
            setSaving(false);
        }
    };

    const runExport = (format) => {
        setExportAnchor(null);
        try {
            exportEmployees(format, filteredEmployees);
        } catch (error) {
            setAlert({
                open: true,
                title: "Unable to Export",
                message: error.message || "The employee report could not be exported."
            });
        }
    };

    const columns = useMemo(() => [
        {
            field: "employee_code",
            headerName: "Employee ID",
            minWidth: 135
        },
        {
            field: "full_name",
            headerName: "Employee",
            minWidth: 200,
            flex: 1
        },
        {
            field: "department",
            headerName: "Department",
            minWidth: 145,
            flex: 0.7
        },
        {
            field: "designation",
            headerName: "Designation",
            minWidth: 155,
            flex: 0.75
        },
        {
            field: "current_salary",
            headerName: "Current Salary",
            width: 145,
            align: "right",
            headerAlign: "right",
            valueFormatter: formatCurrency
        },
        {
            field: "status",
            headerName: "Status",
            width: 115,
            renderCell: ({ value }) => (
                <Chip size="small" label={value || "Active"} color={statusColor(value || "Active")} />
            )
        },
        {
            field: "event_statistics",
            headerName: "Event Statistics",
            width: 150,
            valueGetter: (_, row) => (
                `${row.total_events || 0} total · ${row.manager_events || 0} managed`
            )
        },
        {
            field: "paid_amount",
            headerName: "Paid",
            width: 130,
            align: "right",
            headerAlign: "right",
            valueFormatter: formatCurrency
        },
        {
            field: "pending_amount",
            headerName: "Pending",
            width: 130,
            align: "right",
            headerAlign: "right",
            valueFormatter: formatCurrency
        },
        {
            field: "actions",
            headerName: "Actions",
            sortable: false,
            filterable: false,
            width: 178,
            renderCell: ({ row }) => (
                <Stack direction="row">
                    <Tooltip title="View employee">
                        <IconButton size="small" color="primary" onClick={() => setSelectedEmployeeId(row.id)}>
                            <VisibilityIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit employee">
                        <IconButton size="small" color="success" onClick={() => openEdit(row)}>
                            <EditIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={row.status === "Inactive" ? "Employee is inactive" : "Record employee exit"}>
                        <span>
                            <IconButton
                                size="small"
                                color="warning"
                                disabled={row.status === "Inactive"}
                                onClick={() => setExitEmployeeRecord(row)}
                            >
                                <LogoutIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Tooltip title="Archive employee">
                        <IconButton size="small" color="error" onClick={() => handleArchive(row)}>
                            <ArchiveIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            )
        }
    ], [handleArchive, openEdit]);

    if (selectedEmployeeId) {
        return (
            <>
                <EmployeeDetailsView
                    key={`${selectedEmployeeId}-${detailsRevision}`}
                    employeeId={selectedEmployeeId}
                    onBack={() => setSelectedEmployeeId(null)}
                    onEdit={openEdit}
                    onDataChanged={loadEmployees}
                />
                <EmployeeFormDialog
                    open={formOpen}
                    mode={formMode}
                    employee={editingEmployee}
                    employees={employees}
                    saving={saving}
                    onClose={() => setFormOpen(false)}
                    onSave={saveEmployee}
                />
                <CommonAlert
                    open={alert.open}
                    title={alert.title}
                    message={alert.message}
                    onClose={() => setAlert({ open: false, title: "", message: "" })}
                />
            </>
        );
    }

    if (loading && employees.length === 0) return <Loader />;

    const metrics = [
        {
            label: "Active Employees",
            value: summary.active,
            color: "blue",
            icon: <BadgeIcon />
        },
        {
            label: "Events Assigned",
            value: summary.events,
            color: "purple",
            icon: <EventAvailableIcon />
        },
        {
            label: "Employee Payments",
            value: formatCurrency(summary.paid),
            color: "green",
            icon: <PaymentsIcon />
        },
        {
            label: "Amount Pending",
            value: formatCurrency(summary.pending),
            color: summary.pending > 0 ? "orange" : "green",
            icon: <PendingActionsIcon />
        }
    ];

    return (
        <Box>
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ sm: "flex-start" }}
                gap={2}
            >
                <Title subtitle="Employees, event assignments, salaries, incentives, payments, documents, and audit history.">
                    Employees
                </Title>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Button
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={(event) => setExportAnchor(event.currentTarget)}
                        disabled={filteredEmployees.length === 0}
                    >
                        Export
                    </Button>
                    <Button variant="outlined" startIcon={<RefreshIcon />} onClick={loadEmployees} disabled={loading}>
                        Refresh
                    </Button>
                    <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>
                        Add Employee
                    </Button>
                </Stack>
            </Stack>

            {loadError ? (
                <Alert
                    severity="error"
                    sx={{ mb: 2 }}
                    action={<Button color="inherit" size="small" onClick={loadEmployees}>Retry</Button>}
                >
                    {loadError}
                </Alert>
            ) : null}

            <SummaryCard metrics={metrics} />

            <Paper variant="outlined" sx={{ mt: 2, p: { xs: 1.25, sm: 2 } }}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    alignItems={{ md: "center" }}
                    gap={1.5}
                    sx={{ mb: 2 }}
                >
                    <Box>
                        <Typography variant="h6">Employee Directory</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {filteredEmployees.length} of {employees.length} employee{employees.length === 1 ? "" : "s"} shown.
                        </Typography>
                    </Box>
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1}
                        sx={{ width: { xs: "100%", md: "auto" } }}
                    >
                        <TextField
                            size="small"
                            label="Search employees"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            sx={{ minWidth: { md: 220 } }}
                        />
                        <TextField
                            size="small"
                            select
                            label="Department"
                            value={department}
                            onChange={(event) => setDepartment(event.target.value)}
                            sx={{ minWidth: { md: 150 } }}
                        >
                            <MenuItem value="All">All departments</MenuItem>
                            {departmentOptions.map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            size="small"
                            select
                            label="Status"
                            value={status}
                            onChange={(event) => setStatus(event.target.value)}
                            sx={{ minWidth: { md: 125 } }}
                        >
                            <MenuItem value="All">All statuses</MenuItem>
                            {["Active", "On Leave", "Inactive"].map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                    </Stack>
                </Stack>

                <DataGrid
                    autoHeight
                    rows={filteredEmployees}
                    columns={columns}
                    getRowId={(row) => row.id}
                    disableRowSelectionOnClick
                    loading={loading}
                    slots={{ toolbar: GridToolbar }}
                    slotProps={{
                        toolbar: {
                            showQuickFilter: false,
                            csvOptions: { disableToolbarButton: true },
                            printOptions: { disableToolbarButton: true }
                        }
                    }}
                    initialState={{
                        pagination: { paginationModel: { pageSize: 10, page: 0 } },
                        sorting: { sortModel: [{ field: "full_name", sort: "asc" }] }
                    }}
                    pageSizeOptions={[10, 25, 50]}
                    sx={{ border: 0, minHeight: 320 }}
                />
            </Paper>

            <Menu
                anchorEl={exportAnchor}
                open={Boolean(exportAnchor)}
                onClose={() => setExportAnchor(null)}
            >
                <MenuItem onClick={() => runExport("excel")}>Export Excel (.xls)</MenuItem>
                <MenuItem onClick={() => runExport("csv")}>Export CSV (.csv)</MenuItem>
                <MenuItem onClick={() => runExport("pdf")}>Export PDF (.pdf)</MenuItem>
            </Menu>

            <EmployeeFormDialog
                open={formOpen}
                mode={formMode}
                employee={editingEmployee}
                employees={employees}
                saving={saving}
                onClose={() => setFormOpen(false)}
                onSave={saveEmployee}
            />

            <EmployeeRecordDialog
                open={Boolean(exitEmployeeRecord)}
                type="exit"
                employee={exitEmployeeRecord}
                saving={saving}
                onClose={() => setExitEmployeeRecord(null)}
                onSave={saveExit}
            />

            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() => setAlert({ open: false, title: "", message: "" })}
            />
        </Box>
    );
};

export default EmployeeOverview;
