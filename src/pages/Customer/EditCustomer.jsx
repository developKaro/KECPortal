import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AddCustomer from "./AddCustomer";
import {
  getCustomerById,
  updateCustomer,
} from "../../services/customerService";
import Loader from "../../components/Loader/Loader";



const EditCustomer = () => {
  const { id } = useParams();

  const navigate = useNavigate();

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

  const handleSave = async (updatedCustomer) => {
    try {
      await updateCustomer(id, updatedCustomer);

      alert("Customer updated successfully.");

      navigate("/Customer");
    } catch (error) {
      alert(error.message);
    }
  };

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