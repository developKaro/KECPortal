import {
	useState,
	useEffect
} from "react";
import {
	useNavigate
} from "react-router-dom";
import {
	Box,
	Paper,
	Grid,
	Typography,
	Divider,
	TextField,
	MenuItem,
	Button,
	Stack,
	CircularProgress
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import {
	createCustomer
} from "../../services/customerService";
import {
	generateCustomerCode
} from "../../utils/customerCode";
import Loader from "../../components/Loader/Loader";
import CommonAlert from "../../components/CommonAlert/CommonAlert";

const defaultCustomer = {
	//customer_code: generateCustomerCode(),
	customer_type: "Individual",
	first_name: "",
	last_name: "",
	display_name: "",
	company_name: "",
	phone: "",
	whatsapp_number: "",
	email: "",
	website: "",
	gender: "",
	date_of_birth: null,
	anniversary_date: null,
	address_line1: "",
	address_line2: "",
	city: "",
	state: "",
	postal_code: "",
	country: "India",
	customer_status: "Active",
	lead_stage: "Enquiry Received",
	notes: ""
};
const AddCustomer = ({
	editMode = false,
	customer: customerData = null,
	onSave = null
}) => {
	const navigate = useNavigate();
	const [loading, setLoading] = useState(false);
	const [alert, setAlert] = useState({
		open: false,
		title: "",
		message: ""
	});
	const [customer, setCustomer] = useState(
		customerData || defaultCustomer
	);
	useEffect(() => {

		if (customerData) {

			setCustomer(customerData);

		}

	}, [customerData]);
	const handleChange = (event) => {
		const {
			name,
			value
		} = event.target;
		// Convert empty date fields to null
		const formattedValue = (name === "date_of_birth" || name === "anniversary_date") && value === "" ? null : value;
		const updatedCustomer = {
			...customer,
			[name]: formattedValue,
		};
		// Auto-generate Display Name
		if (name === "first_name" || name === "last_name") {
			updatedCustomer.display_name = `${updatedCustomer.first_name || ""} ${updatedCustomer.last_name || ""}`.trim();
		}
		setCustomer(updatedCustomer);
	};
	const handleSave = async () => {

		try {

			setLoading(true);

			if (editMode) {

				await onSave(customer);

			} else {

				await createCustomer(customer);

				//alert("Customer created successfully.");

				navigate("/Customer");

			}

		}
		catch (error) {

			//alert(error.message);
			

		}
		finally {

			setLoading(false);

		}

	};
	return (<Box
		sx={{
			background: "#FFF8F6",
			minHeight: "100vh",
			p: 3
		}}
	>
		<Paper
			elevation={3}
			sx={{
				p: 4,
				borderRadius: 3
			}}
		>

			<Typography
				variant="h4"
				fontWeight="bold"
				color="#FF2F6D"
			>
				{editMode ? "Edit Customer" : "Add Customer"}
			</Typography>

			<Typography
				color="text.secondary"
				mb={4}
			>
				{
					editMode
						? "Update customer information."
						: "Create a new customer for Khushi Event Creations."
				}
			</Typography>

			<Divider sx={{ mb: 4 }} />

			<Typography
				variant="h6"
				mb={3}
				color="#241B2F"
			>
				Personal Information
			</Typography>

			<Grid container spacing={3}>

				<Grid item xs={12} md={4}>

					<TextField
						select
						fullWidth
						label="Customer Type"
						name="customer_type"
						value={customer.customer_type}
						onChange={handleChange}
					>
						<MenuItem value="Individual">
							Individual
						</MenuItem>

						<MenuItem value="Corporate">
							Corporate
						</MenuItem>

					</TextField>

				</Grid>

				<Grid item xs={12} md={4}>

					<TextField
						fullWidth
						label="First Name"
						name="first_name"
						value={customer.first_name}
						onChange={handleChange}
					/>

				</Grid>

				<Grid item xs={12} md={4}>

					<TextField
						fullWidth
						label="Last Name"
						name="last_name"
						value={customer.last_name}
						onChange={handleChange}
					/>

				</Grid>

				<Grid item xs={12} md={6}>

					<TextField
						fullWidth
						label="Display Name"
						name="display_name"
						value={customer.display_name}
						InputProps={{
							readOnly: true
						}}
					/>

				</Grid>

				<Grid item xs={12} md={6}>

					<TextField
						fullWidth
						label="Company Name"
						name="company_name"
						value={customer.company_name}
						onChange={handleChange}
					/>

				</Grid>

			</Grid>

			<Divider sx={{ my: 5 }} />

			<Typography
				variant="h6"
				mb={3}
				color="#241B2F"
			>
				Contact Information
			</Typography>

			<Grid container spacing={3}>

				<Grid item xs={12} md={4}>
					<TextField
						fullWidth
						label="Phone Number"
						name="phone"
						value={customer.phone}
						onChange={handleChange}
					/>
				</Grid>

				<Grid item xs={12} md={4}>
					<TextField
						fullWidth
						label="WhatsApp Number"
						name="whatsapp_number"
						value={customer.whatsapp_number}
						onChange={handleChange}
					/>
				</Grid>

				<Grid item xs={12} md={4}>
					<TextField
						fullWidth
						label="Email Address"
						name="email"
						type="email"
						value={customer.email}
						onChange={handleChange}
					/>
				</Grid>

				<Grid item xs={12}>
					<TextField
						fullWidth
						label="Website"
						name="website"
						value={customer.website}
						onChange={handleChange}
					/>
				</Grid>

			</Grid>

			<Divider sx={{ my: 5 }} />

			<Typography
				variant="h6"
				mb={3}
				color="#241B2F"
			>
				Address Information
			</Typography>

			<Grid container spacing={3}>

				<Grid item xs={12}>
					<TextField
						fullWidth
						label="Address Line 1"
						name="address_line1"
						value={customer.address_line1}
						onChange={handleChange}
					/>
				</Grid>

				<Grid item xs={12}>
					<TextField
						fullWidth
						label="Address Line 2"
						name="address_line2"
						value={customer.address_line2}
						onChange={handleChange}
					/>
				</Grid>

				<Grid item xs={12} md={4}>
					<TextField
						fullWidth
						label="City"
						name="city"
						value={customer.city}
						onChange={handleChange}
					/>
				</Grid>

				<Grid item xs={12} md={4}>
					<TextField
						fullWidth
						label="State"
						name="state"
						value={customer.state}
						onChange={handleChange}
					/>
				</Grid>

				<Grid item xs={12} md={4}>
					<TextField
						fullWidth
						label="Postal Code"
						name="postal_code"
						value={customer.postal_code}
						onChange={handleChange}
					/>
				</Grid>

				<Grid item xs={12}>
					<TextField
						fullWidth
						label="Country"
						name="country"
						value={customer.country}
						onChange={handleChange}
					/>
				</Grid>

			</Grid>

			<Divider sx={{ my: 5 }} />

			<Typography
				variant="h6"
				mb={3}
				color="#241B2F"
			>
				Additional Information
			</Typography>

			<Grid container spacing={3}>

				<Grid item xs={12} md={4}>
					<TextField
						select
						fullWidth
						label="Gender"
						name="gender"
						value={customer.gender}
						onChange={handleChange}
					>
						<MenuItem value="">Select Gender</MenuItem>
						<MenuItem value="Male">Male</MenuItem>
						<MenuItem value="Female">Female</MenuItem>
						<MenuItem value="Other">Other</MenuItem>
					</TextField>
				</Grid>

				<Grid item xs={12} md={4}>
					<TextField
						fullWidth
						type="date"
						label="Date of Birth"
						name="date_of_birth"
						value={customer.date_of_birth}
						onChange={handleChange}
						slotProps={{
							inputLabel: {
								shrink: true,
							},
						}}
					/>
				</Grid>

				<Grid item xs={12} md={4}>
					<TextField
						fullWidth
						type="date"
						label="Anniversary"
						name="anniversary_date"
						value={customer.anniversary_date}
						onChange={handleChange}
						slotProps={{
							inputLabel: {
								shrink: true,
							},
						}}
					/>
				</Grid>

				<Grid item xs={12} md={6}>
					<TextField
						select
						fullWidth
						label="Customer Status"
						name="customer_status"
						value={customer.customer_status}
						onChange={handleChange}
					>
						<MenuItem value="Active">Active</MenuItem>
						<MenuItem value="Inactive">Inactive</MenuItem>
						<MenuItem value="Blocked">Blocked</MenuItem>
					</TextField>
				</Grid>

				<Grid item xs={12} md={6}>
					<TextField
						select
						fullWidth
						label="Lead Stage"
						name="lead_stage"
						value={customer.lead_stage}
						onChange={handleChange}
					>
						<MenuItem value="Enquiry Received">Enquiry Received</MenuItem>
						<MenuItem value="Requirement Discussion">Requirement Discussion</MenuItem>
						<MenuItem value="Quotation Shared">Quotation Shared</MenuItem>
						<MenuItem value="Negotiation">Negotiation</MenuItem>
						<MenuItem value="Event Confirmed">Event Confirmed</MenuItem>
						<MenuItem value="Planning Started">Planning Started</MenuItem>
						<MenuItem value="Event Executed">Event Executed</MenuItem>
						<MenuItem value="Event Closed">Event Closed</MenuItem>
					</TextField>
				</Grid>

				<Grid item xs={12}>
					<TextField
						fullWidth
						multiline
						rows={4}
						label="Notes"
						name="notes"
						value={customer.notes}
						onChange={handleChange}
					/>
				</Grid>

			</Grid>

			<Divider sx={{ my: 5 }} />

			<Stack
				direction="row"
				justifyContent="flex-end"
				spacing={2}
			>

				<Button
					variant="outlined"
					startIcon={<ArrowBackIcon />}
					onClick={() => navigate("/Customer")}
				>
					Cancel
				</Button>

				<Button
					variant="contained"
					onClick={handleSave}
					disabled={loading}
				>
					{loading ? (
						<Loader />
					) : editMode ? (
						"Update Customer"
					) : (
						"Save Customer"
					)}
				</Button>
			</Stack>
		</Paper>
	</Box>);
};
export default AddCustomer;