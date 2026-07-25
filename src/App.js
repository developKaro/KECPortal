import { BrowserRouter, Routes, Route } from "react-router-dom";
import './App.css';
import MainLayout from "./Layout/MainLayout";
import CustomerPage from "./pages/Customer/CustomerPage";
import EventList from "./pages/Event/EventList";
import Dashboard from "./pages/Dashboard/Dashboard";
import VendorList from "./pages/Vendor/VendorList";
import InvestorList from "./pages/Invester/InvestorList";
import AddInvestor from "./pages/Invester/AddInvestor";
import EditInvestor from "./pages/Invester/EditInvestor";
import InvestorDetails from "./pages/Invester/InvestorDetails";
import CustomerList from "./pages/Customer/CustomerList";
import AddCustomer from "./pages/Customer/AddCustomer";
import CustomerDetails from "./pages/Customer/CustomerDetails";
import EditCustomer from "./pages/Customer/EditCustomer";
import AddEvent from "./pages/Event/AddEvent";
import EventDetails from "./pages/Event/EventDetails";
import EditEvent from "./pages/Event/EditEvent";
import AddVendor from "./pages/Vendor/AddVendor";
import EditVendor from "./pages/Vendor/EditVendor";
import AddAssignVendor from "./pages/EventVendor/AssignVendor"
import StaffList from "./pages/Staff/StaffList";
import AddStaff from "./pages/Staff/AddStaff";
import EditStaff from "./pages/Staff/EditStaff";
import StaffDetails from "./pages/Staff/StaffDetails";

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
          <Route
            path="/events/:eventId/vendors/add"
            element={<AddAssignVendor />}
          />
          <Route path="Vendor" element={<VendorList />} />
          <Route path="/AddVendor" element={<AddVendor />} />
          <Route path="/EditVendor/:id" element={<EditVendor />} />
          <Route path="Customer" element={<CustomerList />} />
          <Route path="/AddCustomer" element={<AddCustomer />} />
          <Route path="/EditCustomer/:id" element={<EditCustomer />} />
          <Route path="/CustomerDetails/:id" element={<CustomerDetails />} />
          <Route path="Investor" element={<InvestorList />} />
          <Route path="/AddInvestor" element={<AddInvestor />} />
          <Route path="/EditInvestor/:id" element={<EditInvestor />} />
          <Route path="/InvestorDetails/:id" element={<InvestorDetails />} />
          <Route path="Employee" element={<StaffList />} />
          <Route path="/AddStaff" element={<AddStaff />} />
          <Route path="/EditStaff/:id" element={<EditStaff />} />
          <Route path="/StaffDetails/:id" element={<StaffDetails />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
