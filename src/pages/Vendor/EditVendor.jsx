import { useParams } from "react-router-dom";
import AddVendor from "./AddVendor";

const EditVendor = () => {

    const { id } = useParams();

    return (
        <AddVendor
            editMode={true}
            vendorId={id}
        />
    );

};

export default EditVendor;