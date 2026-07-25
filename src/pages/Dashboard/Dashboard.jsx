import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    Divider,
    List,
    ListItem,
    ListItemText,
    Paper,
    Stack,
    Typography
} from "@mui/material";
import {
    AccountBalanceWallet,
    Event,
    Groups,
    ReceiptLong,
    TrendingUp
} from "@mui/icons-material";

import Title from "../../components/Title/Title";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
import Loader from "../../components/Loader/Loader";
import { getBusinessDashboard, getEvents } from "../../services/eventService";
import { getAllPayments } from "../../services/paymentService";
import { formatCurrency, formatDate } from "../../utils/format";

const Dashboard = () => {
    const [dashboard, setDashboard] = useState(null);
    const [pendingAmount, setPendingAmount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [dashboardData, events, payments] = await Promise.all([
                getBusinessDashboard(),
                getEvents(),
                getAllPayments()
            ]);

            const grossEventValue = (events || [])
                .filter((event) => event.is_active !== false && event.status !== "Cancelled")
                .reduce((sum, event) => sum + Number(event.estimated_revenue || 0), 0);
            const netCustomerReceipts = (payments || []).reduce((sum, payment) => {
                const amount = Number(payment.amount || 0);
                if (payment.payment_type === "Income") return sum + amount;
                if (payment.payment_category === "Refund") return sum - amount;
                return sum;
            }, 0);

            setDashboard(dashboardData);
            setPendingAmount(Math.max(grossEventValue - netCustomerReceipts, 0));
        } catch (loadError) {
            console.error(loadError);
            setError(loadError.message || "Unable to load the business dashboard.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const metrics = useMemo(() => [
        {
            label: "Total Revenue",
            value: formatCurrency(dashboard?.totalRevenue),
            color: "green",
            icon: <TrendingUp />
        },
        {
            label: "Total Expenses",
            value: formatCurrency(dashboard?.totalExpenses),
            color: "blue",
            icon: <ReceiptLong />
        },
        {
            label: "Active Events",
            value: dashboard?.activeEvents || 0,
            color: "orange",
            icon: <Event />
        },
        {
            label: "Net Profit",
            value: formatCurrency(dashboard?.netProfit),
            color: dashboard?.netProfit < 0 ? "red" : "purple",
            icon: <AccountBalanceWallet />
        }
    ], [dashboard]);

    if (loading) return <Loader />;

    return (
        <Box>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "flex-start" }} gap={2}>
                <Title subtitle="A live financial and event snapshot for Khushi Event Creations.">
                    Dashboard
                </Title>
                <Button variant="outlined" onClick={loadDashboard}>Refresh</Button>
            </Stack>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={loadDashboard}>Retry</Button>}>
                    {error}
                </Alert>
            )}

            <SummaryCard metrics={metrics} />

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.45fr) minmax(280px, 0.8fr)" },
                    gap: 2,
                    mt: 2
                }}
            >
                <Paper variant="outlined" sx={{ p: 2.25 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                        <Box>
                            <Typography variant="h6">Business overview</Typography>
                            <Typography variant="body2" color="text.secondary">Live totals across active records.</Typography>
                        </Box>
                        <Groups color="primary" />
                    </Stack>
                    <Divider />
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                            gap: 1.5,
                            pt: 2
                        }}
                    >
                        {[
                            ["Customers", dashboard?.customers || 0],
                            ["Completed events", dashboard?.completedEvents || 0],
                            ["Expected receivable", formatCurrency(pendingAmount)],
                            ["Active investors", dashboard?.investors || 0],
                            ["Available vendors", dashboard?.vendors || 0]
                        ].map(([label, value]) => (
                            <Box key={label} sx={{ borderLeft: "3px solid", borderColor: "secondary.main", pl: 1.25 }}>
                                <Typography variant="caption" color="text.secondary">{label}</Typography>
                                <Typography variant="h6">{value}</Typography>
                            </Box>
                        ))}
                    </Box>
                </Paper>

                <Paper variant="outlined" sx={{ overflow: "hidden" }}>
                    <Box sx={{ px: 2.25, py: 1.8, bgcolor: "rgba(255, 47, 109, 0.04)" }}>
                        <Typography variant="h6">Upcoming events</Typography>
                        <Typography variant="body2" color="text.secondary">Next scheduled work.</Typography>
                    </Box>
                    <List disablePadding>
                        {(dashboard?.upcomingEvents || []).length ? dashboard.upcomingEvents.map((event, index) => (
                            <Box key={event.id}>
                                <ListItem sx={{ px: 2.25, py: 1.25 }}>
                                    <ListItemText
                                        primary={event.event_name || event.event_code || "Untitled event"}
                                        secondary={`${formatDate(event.event_date)} • ${event.customer?.display_name || "No customer"}`}
                                        primaryTypographyProps={{ fontWeight: 600, noWrap: true }}
                                        secondaryTypographyProps={{ noWrap: true }}
                                    />
                                    <Chip size="small" label={event.status} color={event.status === "Confirmed" ? "success" : "primary"} />
                                </ListItem>
                                {index < dashboard.upcomingEvents.length - 1 && <Divider />}
                            </Box>
                        )) : (
                            <Box sx={{ p: 2.25 }}>
                                <Typography color="text.secondary" variant="body2">No upcoming events are scheduled.</Typography>
                            </Box>
                        )}
                    </List>
                </Paper>
            </Box>
        </Box>
    );
};

export default Dashboard;
