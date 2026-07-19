import { Box, CircularProgress } from "@mui/material";
import { styled } from "@mui/material/styles";
import { makeStyles } from "tss-react/mui";
import KECLogo from "../../assets/KEC-Logo.png";

const useStyles = makeStyles()(() => ({
	container: {
		position: "fixed",
		inset: 0,
		display: "flex",
		justifyContent: "center",
		alignItems: "center",
		zIndex: 9999,
	},

	wrapper: {
		position: "relative",
		width: 250,
		height: 250,
		display: "flex",
		justifyContent: "center",
		alignItems: "center",
	},

	logo: {
		width: 180,
		height: 180,
		objectFit: "contain",
	},

	spinner: {
		position: "absolute",
		inset: 0,
	},
}));


const Loader = () => {
	const { classes } = useStyles();
	return (
		<Box className={classes.container}>
			<Box className={classes.wrapper}>
				<img
					src={KECLogo}
					alt="Khushi Event Creations"
					className={classes.logo}
				/>

				<CircularProgress
					className={classes.spinner}
					size={250}
					thickness={1}
					color="secondary"
				/>
			</Box>
		</Box>
	);
};

export default Loader;