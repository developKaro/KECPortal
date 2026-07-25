import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import AddCustomer from "./AddCustomer";
import {
  getCustomerById,
  updateCustomer,
} from "../../services/customerService";
import Loader from "../../components/Loader/Loader";



const EditCustomer = () => {
  const { id } = useParams();

  const [customer, setCustomer] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomer();
  }, []);

  const loadCustomer = async () => {
    try {
      const data = await getCustomerById(id);
      setCustomer(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = (updatedCustomer) => updateCustomer(id, updatedCustomer);

  if (loading) {
    return (
        <Loader/>
    );
}

  return (
    <AddCustomer
      editMode={true}
      customer={customer}
      onSave={handleSave}
    />
  );
};

export default EditCustomer;
