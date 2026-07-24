import { Box, CircularProgress } from "@mui/material";
import KECLogo from "../../assets/KEC-Logo.png";

const Loader = () => {
	return (
		<Box
			role="status"
			aria-label="Loading"
			sx={{
				position: "fixed",
				inset: 0,
				display: "flex",
				justifyContent: "center",
				alignItems: "center",
				zIndex: 9999,
				bgcolor: "rgba(255, 248, 246, 0.78)"
			}}
		>
			<Box sx={{ position: "relative", width: 250, height: 250, display: "flex", justifyContent: "center", alignItems: "center" }}>
				<img
					src={KECLogo}
					alt="Khushi Event Creations"
					style={{ width: 180, height: 180, objectFit: "contain" }}
				/>

				<CircularProgress
					size={250}
					thickness={1}
					color="primary"
					sx={{ position: "absolute", inset: 0 }}
				/>
			</Box>
		</Box>
	);
};

export default Loader;
