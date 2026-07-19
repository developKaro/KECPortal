import { Button } from "@mui/material";

const CommonButton = ({
    children,
    startIcon,
    variant = "contained",
    color = "primary",
    loading = false,
    disabled = false,
    sx = {},
    ...props
}) => {

    return (
        <Button
            variant={variant}
            color={color}
            startIcon={!loading ? startIcon : null}
            disabled={loading || disabled}
            sx={{
                borderRadius: "10px",
                px: 3,
                py: 1.2,
                textTransform: "none",
                fontWeight: 600,
                minWidth: 150,

                ...(variant === "contained" && {
                    background:
                        "linear-gradient(90deg,#FF2F6D,#FF8A5B)",
                    color: "#fff",
                    boxShadow:
                        "0 8px 20px rgba(255,47,109,.35)",

                    "&:hover": {
                        background:
                            "linear-gradient(90deg,#E61E5C,#FF7846)"
                    }
                }),

                ...sx
            }}
            {...props}
        >
            {loading ? "Please wait..." : children}
        </Button>
    );

};

export default CommonButton;