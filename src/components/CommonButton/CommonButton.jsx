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
                minWidth: 150,
                ...sx
            }}
            {...props}
        >
            {loading ? "Please wait..." : children}
        </Button>
    );

};

export default CommonButton;
