import SideBar from "../components/SideBar/SideBar";
import { Outlet } from "react-router-dom";
import { makeStyles } from "tss-react/mui";

const useStyles = makeStyles()((theme) =>({
    layout: {
        display: "flex",
        minWidth: 0,
    },
    content: {
        flex: 1,
        minWidth: 0,
        padding: "20px",
        minHeight: "100vh",
        overflowX: "hidden",
        [theme.breakpoints.down("sm")]: {
            padding: "12px",
        },
    },
}));

const MainLayout = () => {
   const {classes} = useStyles();
    return (
        <div className= {classes.layout}>
            <SideBar />
            <main className= {classes.content}>
                <Outlet /> 
            </main>
        </div>
    )
}

export default MainLayout;
