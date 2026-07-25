import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    Paper,
    Stack,
    Tab,
    Tabs,
    Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import CategoryIcon from "@mui/icons-material/Category";
import GroupsIcon from "@mui/icons-material/Groups";
import PaymentsIcon from "@mui/icons-material/Payments";
import SettingsIcon from "@mui/icons-material/Settings";

import Loader from "../../components/Loader/Loader";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import Title from "../../components/Title/Title";
import { getAdministrationOverview } from "../../services/operationsOverviewService";
import { formatCurrency, formatDate } from "../../utils/format";

const activeLabel = (active) => active === false ? "Inactive" : "Active";

const statusChip = (active) => <Chip size="small" label={activeLabel(active)} color={active === false ? "default" : "success"} />;

const SettingsOverview = () => {
    const [data, setData] = useState({
        customerSources: [],
        vendorCategories: [],
        expenseCategories: [],
        configuration: [],
        bonusRules: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [tab, setTab] = useState(0);

    const loadOverview = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            setData(await getAdministrationOverview());
        } catch (loadError) {
            console.error(loadError);
            setError(loadError.message || "Unable to load administration settings.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadOverview();
    }, [loadOverview]);

    const metrics = useMemo(() => [
        { label: "Customer sources", value: data.customerSources.filter((item) => item.is_active !== false).length, color: "blue", icon: <GroupsIcon /> },
        { label: "Vendor categories", value: data.vendorCategories.filter((item) => item.is_active !== false).length, color: "purple", icon: <CategoryIcon /> },
        { label: "Expense categories", value: data.expenseCategories.filter((item) => item.is_active !== false).length, color: "orange", icon: <PaymentsIcon /> },
        { label: "Finance controls", value: data.configuration.length + data.bonusRules.length, color: "green", icon: <SettingsIcon /> }
    ], [data]);

    const customerSourceColumns = [
        { field: "source_code", headerName: "Source ID", width: 125 },
        { field: "source_name", headerName: "Source", minWidth: 185, flex: 1 },
        { field: "source_type", headerName: "Type", width: 130 },
        { field: "campaign_name", headerName: "Campaign / partner", minWidth: 180, flex: 0.9, valueGetter: (_, row) => row.campaign_name || "-" },
        { field: "total_customers", headerName: "Customers", width: 115, align: "right", headerAlign: "right" },
        { field: "total_business", headerName: "Business value", width: 145, align: "right", headerAlign: "right", valueFormatter: (value) => formatCurrency(value) },
        { field: "referral_reward", headerName: "Referral reward", width: 150, align: "right", headerAlign: "right", valueFormatter: (value) => formatCurrency(value) },
        { field: "is_active", headerName: "Status", width: 115, renderCell: ({ value }) => statusChip(value) }
    ];

    const vendorCategoryColumns = [
        { field: "category_code", headerName: "Category ID", width: 135 },
        { field: "category_name", headerName: "Category", minWidth: 220, flex: 1 },
        { field: "description", headerName: "Description", minWidth: 260, flex: 1.2, valueGetter: (_, row) => row.description || "-" },
        { field: "is_active", headerName: "Status", width: 115, renderCell: ({ value }) => statusChip(value) }
    ];

    const expenseCategoryColumns = [
        { field: "category_code", headerName: "Category ID", width: 135 },
        { field: "category_name", headerName: "Category", minWidth: 220, flex: 1 },
        { field: "category_type", headerName: "Type", width: 145, valueGetter: (_, row) => row.category_type || "-" },
        { field: "description", headerName: "Description", minWidth: 260, flex: 1.2, valueGetter: (_, row) => row.description || "-" },
        { field: "is_active", headerName: "Status", width: 115, renderCell: ({ value }) => statusChip(value) }
    ];

    const configurationColumns = [
        { field: "config_group", headerName: "Group", width: 150, valueGetter: (_, row) => row.config_group || "General" },
        { field: "config_key", headerName: "Control", minWidth: 190, flex: 1 },
        { field: "config_value", headerName: "Current value", minWidth: 180, flex: 0.9, valueGetter: (_, row) => row.config_value || "-" },
        { field: "description", headerName: "Description", minWidth: 280, flex: 1.25, valueGetter: (_, row) => row.description || "-" },
        { field: "is_editable", headerName: "Editable", width: 115, renderCell: ({ value }) => <Chip size="small" label={value ? "Yes" : "No"} color={value ? "info" : "default"} /> },
        { field: "updated_at", headerName: "Updated", width: 130, valueFormatter: (value) => formatDate(value) }
    ];

    const bonusRuleColumns = [
        { field: "rule_name", headerName: "Rule", minWidth: 180, flex: 1 },
        { field: "min_continuous_years", headerName: "Continuous years", width: 145, valueFormatter: (value) => value === null || value === undefined ? "-" : `${value} years` },
        { field: "bonus_percentage", headerName: "Bonus", width: 110, valueFormatter: (value) => value === null || value === undefined ? "-" : `${value}%` },
        { field: "effective_from", headerName: "Effective from", width: 135, valueFormatter: (value) => formatDate(value) },
        { field: "effective_to", headerName: "Effective to", width: 130, valueFormatter: (value) => formatDate(value) },
        { field: "description", headerName: "Description", minWidth: 240, flex: 1.2, valueGetter: (_, row) => row.description || "-" },
        { field: "is_active", headerName: "Status", width: 115, renderCell: ({ value }) => statusChip(value) }
    ];

    const sections = [
        { label: `Customer sources (${data.customerSources.length})`, rows: data.customerSources, columns: customerSourceColumns, empty: "No customer sources are configured." },
        { label: `Vendor categories (${data.vendorCategories.length})`, rows: data.vendorCategories, columns: vendorCategoryColumns, empty: "No vendor categories are configured." },
        { label: `Expense categories (${data.expenseCategories.length})`, rows: data.expenseCategories, columns: expenseCategoryColumns, empty: "No expense categories are configured yet." },
        { label: `Finance controls (${data.configuration.length + data.bonusRules.length})`, rows: [...data.configuration, ...data.bonusRules.map((rule) => ({ ...rule, id: `bonus-${rule.id}`, config_group: "Investor bonus", config_key: rule.rule_name, config_value: rule.bonus_percentage === null ? "-" : `${rule.bonus_percentage}%`, is_editable: false, updated_at: rule.effective_from }))], columns: configurationColumns, empty: "No persisted finance control records are available. Core approval, advance-payment, and interest rules are enforced in workflow logic rather than editable on this read-only page." }
    ];

    const currentSection = sections[tab];

    if (loading) return <Loader />;

    return (
        <Box>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "flex-start" }} gap={2}>
                <Title subtitle="Read-only master data and finance control visibility for authorised administrators.">Settings</Title>
                <Button variant="outlined" onClick={loadOverview}>Refresh</Button>
            </Stack>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={loadOverview}>Retry</Button>}>
                    {error}
                </Alert>
            )}

            <SummaryCard metrics={metrics} />

            <Paper variant="outlined" sx={{ mt: 2, p: { xs: 1.25, sm: 2 } }}>
                <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={1.5} sx={{ mb: 1.25 }}>
                    <Box>
                        <Typography variant="h6">Configuration reference</Typography>
                        <Typography variant="body2" color="text.secondary">
                            This page intentionally exposes no write actions; configuration changes remain an administrative workflow.
                        </Typography>
                    </Box>
                    <Chip label="Read only" color="default" variant="outlined" />
                </Stack>

                <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 1.25 }}>
                    {sections.map((section) => <Tab key={section.label} label={section.label} />)}
                </Tabs>

                {!currentSection.rows.length ? (
                    <Box sx={{ p: 4, textAlign: "center" }}>
                        <Typography color="text.secondary">{currentSection.empty}</Typography>
                    </Box>
                ) : (
                    <DataGrid
                        autoHeight
                        rows={currentSection.rows}
                        columns={currentSection.columns}
                        getRowId={(row) => row.id}
                        disableRowSelectionOnClick
                        initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
                        pageSizeOptions={[10, 25, 50]}
                        sx={{ border: 0, minHeight: 280 }}
                    />
                )}
            </Paper>
        </Box>
    );
};

export default SettingsOverview;
