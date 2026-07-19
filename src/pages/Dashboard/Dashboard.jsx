import Title from "../../components/Title/Title";
import SummaryCard from "../../components/SummaryCard/SummaryCard";
// import TrendingUpIcon from "@mui/icons-material/TrendingUp";
// import EventIcon from "@mui/icons-material/Event";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import {ReceiptLong, Event,TrendingUp} from "@mui/icons-material";
import { Box } from "@mui/material";
import { useEffect, useState } from "react";
import { getActiveEventsCount } from "../../services/eventService";


const Dashboard = () => {

    const [activeEvents, setActiveEvents] = useState(0);
    useEffect(() => {
    loadDashboard();
}, []);

const loadDashboard = async () => {
    try {
        const count = await getActiveEventsCount();
        setActiveEvents(count);
    } catch (error) {
        console.error(error);
    }
};
    const metrics = [
        { label: "Total Revenue", value: "₹ 12,480", color: "green", icon: <TrendingUp/> },
        { label: "Total Expenses", value: "₹ 184", color: "blue", icon: <ReceiptLong/> },
        { label: "Active Events", value: activeEvents, color: "orange", icon: <Event/> },
        { label: "Net Profit", value: "3", color: "red", icon: <AccountBalanceWalletIcon/> },
    ];

    return (
    <Box 
    // sx={{ minHeight: "100vh"}}
    >
        <Title>Dashboard</Title>
        <div >
            <SummaryCard metrics={metrics} />
        </div>

    </Box>
    )
}

export default Dashboard;