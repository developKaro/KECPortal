import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AddStaff from "./AddStaff";
import { getStaffById, updateStaff } from "../../services/staffService";
import Loader from "../../components/Loader/Loader";
import CommonAlert from "../../components/CommonAlert/CommonAlert";

const EditStaff = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [staff, setStaff] = useState(null);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState({ open: false, title: "", message: "" });

    useEffect(() => {
        const loadStaff = async () => {
            try {
                const data = await getStaffById(id);
                setStaff(data);
            } catch (error) {
                setAlert({ open: true, title: "Error", message: error.message || "Unable to load the employee." });
            } finally {
                setLoading(false);
            }
        };
        loadStaff();
    }, [id]);

    const handleSave = async (updatedStaff) => {
        try {
            await updateStaff(id, updatedStaff);
            navigate("/Employee", { state: { successMessage: "Employee updated successfully." } });
        } catch (error) {
            setAlert({ open: true, title: "Error", message: error.message || "Unable to update the employee." });
        }
    };

    if (loading) return <Loader />;

    if (!staff) {
        return (
            <CommonAlert
                open={alert.open}
                title={alert.title}
                message={alert.message}
                onClose={() => navigate("/Employee")}
            />
        );
    }

    return <AddStaff editMode={true} staff={staff} onSave={handleSave} />;
};

export default EditStaff;
