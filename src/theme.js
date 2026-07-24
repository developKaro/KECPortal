import { createTheme } from "@mui/material/styles";

const appTheme = createTheme({
    palette: {
        primary: {
            main: "#FF2F6D",
            dark: "#E61E5C",
            contrastText: "#FFFFFF"
        },
        secondary: {
            main: "#FF8A5B"
        },
        background: {
            default: "#FFF8F6",
            paper: "#FFFFFF"
        },
        text: {
            primary: "#241B2F",
            secondary: "#64748B"
        }
    },
    shape: {
        borderRadius: 10
    },
    typography: {
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif",
        h4: {
            fontWeight: 700
        },
        h6: {
            fontWeight: 600
        }
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    backgroundColor: "#FFF8F6"
                }
            }
        },
        MuiButton: {
            defaultProps: {
                disableElevation: true
            },
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    padding: "9px 24px",
                    textTransform: "none",
                    fontWeight: 600
                },
                containedPrimary: {
                    background: "linear-gradient(90deg, #FF2F6D, #FF8A5B)",
                    boxShadow: "0 8px 20px rgba(255, 47, 109, 0.35)",
                    "&:hover": {
                        background: "linear-gradient(90deg, #E61E5C, #FF7846)",
                        boxShadow: "0 8px 20px rgba(255, 47, 109, 0.35)"
                    }
                },
                outlinedPrimary: {
                    borderWidth: 1.5,
                    "&:hover": {
                        borderWidth: 1.5
                    }
                }
            }
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    borderRadius: 12
                }
            }
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    textTransform: "none",
                    fontWeight: 600
                }
            }
        }
    }
});

export default appTheme;
