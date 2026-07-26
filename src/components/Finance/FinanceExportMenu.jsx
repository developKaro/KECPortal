import { useState } from "react";
import { Button, Menu, MenuItem } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

const FinanceExportMenu = ({ disabled = false, onExport }) => {
    const [anchor, setAnchor] = useState(null);

    const choose = (format) => {
        setAnchor(null);
        onExport(format);
    };

    return (
        <>
            <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                endIcon={<KeyboardArrowDownIcon />}
                disabled={disabled}
                onClick={(event) => setAnchor(event.currentTarget)}
            >
                Export
            </Button>
            <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
                <MenuItem onClick={() => choose("csv")}>CSV</MenuItem>
                <MenuItem onClick={() => choose("excel")}>Excel</MenuItem>
                <MenuItem onClick={() => choose("pdf")}>PDF</MenuItem>
            </Menu>
        </>
    );
};

export default FinanceExportMenu;
