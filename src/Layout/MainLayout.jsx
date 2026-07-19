import SideBar from "../components/SideBar/SideBar";
import { Outlet } from "react-router-dom";
import { makeStyles } from "tss-react/mui";

const useStyles = makeStyles()(() =>({
    layout: {
        display: "flex",
    },
    content: {
        flex: 1,
        padding: "20px",
        minHeight: "100vh",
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