import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button
} from "@mui/material";

const CommonAlert = ({
    open = false,
    title = "Notification",
    message = "",
    onClose
}) => {

    const handleClose = () => {

        if (onClose) {
            onClose();
        }

    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="xs"
            fullWidth
        >
            <DialogTitle>
                {title}
            </DialogTitle>

            <DialogContent>
                <DialogContentText>
                    {message}
                </DialogContentText>
            </DialogContent>

            <DialogActions>
                <Button
                    variant="contained"
                    onClick={handleClose}
                    autoFocus
                >
                    OK
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CommonAlert;