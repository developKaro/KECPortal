import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AddInvestor from "./AddInvestor";
import {
    getInvestorById,
    updateInvestor
} from "../../services/investorService";
import Loader from "../../components/Loader/Loader";
import CommonAlert from "../../components/CommonAlert/CommonAlert";

const EditInvestor = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [investor, setInvestor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });

    useEffect(() => {
        const loadInvestor = async () => {
            try {
                const data = await getInvestorById(id);
                setInvestor(data);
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

    const handleSave = async (updatedInvestor) => {
        try {
            await updateInvestor(id, updatedInvestor);
            navigate("/Investor", {
                state: { successMessage: "Investor updated successfully." }
            });
        } catch (error) {
            setAlert({
                open: true,
                title: "Error",
                message: error.message || "Unable to update the investor."
            });
        }
    };

    if (loading) {
        return <Loader />;
    }

    if (!investor) {
        return (
            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() => navigate("/Investor")}
            />
        );
    }

    return (
        <AddInvestor
            editMode={true}
            investor={investor}
            onSave={handleSave}
        />
    );
};

export default EditInvestor;
