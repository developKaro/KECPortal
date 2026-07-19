import { BrowserRouter, Routes, Route } from "react-router-dom";
import './App.css';
import MainLayout from "./Layout/MainLayout";
import CustomerPage from "./pages/Customer/CustomerPage";
import EventList from "./pages/Event/EventList";
import Dashboard from "./pages/Dashboard/Dashboard";
import VendorPage from "./pages/Vendor/VendorPage";
import InvestorPage from "./pages/Invester/InvestorPage";
import CustomerList from "./pages/Customer/CustomerList";
import AddCustomer from "./pages/Customer/AddCustomer";
import CustomerDetails from "./pages/Customer/CustomerDetails";
import EditCustomer from "./pages/Customer/EditCustomer";
import AddEvent from "./pages/Event/AddEvent";
import EventDetails from "./pages/Event/EventDetails";
import EditEvent from "./pages/Event/EditEvent";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="Event" element={<EventList />} />
           <Route path="/AddEvent" element={<AddEvent />} />
          <Route path="/EditEvent/:id" element={<EditEvent />} />
          <Route path="/EventDetails/:id" element={<EventDetails />} />
          <Route path="Vendor" element={<VendorPage />} />
          <Route path="Customer" element={<CustomerList />} />
          <Route path="/AddCustomer" element={<AddCustomer />} />
          <Route path="/EditCustomer/:id" element={<EditCustomer />} />
          <Route path="/CustomerDetails/:id" element={<CustomerDetails />} />
          <Route path="Investor" element={<InvestorPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
