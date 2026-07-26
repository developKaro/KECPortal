import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Paper,
    Stack,
    TextField,
    Typography
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import { supabase } from "../../services/supabase";

const PortalAccessGuard = ({ children }) => {
    const [session, setSession] = useState(null);
    const [member, setMember] = useState(null);
    const [loading, setLoading] = useState(true);
    const [checkingMember, setCheckingMember] = useState(false);
    const [email, setEmail] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        let mounted = true;

        supabase.auth.getSession().then(({ data, error: sessionError }) => {
            if (!mounted) return;
            if (sessionError) setError(sessionError.message);
            setSession(data?.session || null);
            setLoading(false);
        });

        const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
            if (!mounted) return;
            setSession(nextSession);
            setMember(null);
            setMessage("");
            setError("");
        });

        return () => {
            mounted = false;
            listener.subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (!session?.user?.id) {
            setMember(null);
            return;
        }

        let mounted = true;
        setCheckingMember(true);
        supabase
            .from("portal_members")
            .select("auth_user_id,role,is_active")
            .eq("auth_user_id", session.user.id)
            .eq("is_active", true)
            .maybeSingle()
            .then(({ data, error: memberError }) => {
                if (!mounted) return;
                if (memberError) setError(memberError.message);
                setMember(data || null);
                setCheckingMember(false);
            });

        return () => {
            mounted = false;
        };
    }, [session]);

    const sendSignInLink = async (event) => {
        event.preventDefault();
        const normalizedEmail = email.trim();
        if (!normalizedEmail) {
            setError("Enter the email address for the authorised portal account.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setMessage("");
            const { error: signInError } = await supabase.auth.signInWithOtp({
                email: normalizedEmail,
                options: {
                    shouldCreateUser: false,
                    emailRedirectTo: `${window.location.origin}/Employee`
                }
            });
            if (signInError) throw signInError;
            setMessage("A secure sign-in link has been sent. Open it in this built-in browser to continue.");
        } catch (signInError) {
            setError(signInError.message || "Unable to send the sign-in link.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading || checkingMember) {
        return (
            <Box sx={{ minHeight: 360, display: "grid", placeItems: "center" }}>
                <CircularProgress />
            </Box>
        );
    }

    if (session && member) return children;

    return (
        <Box sx={{ minHeight: "calc(100vh - 180px)", display: "grid", placeItems: "center", px: 1 }}>
            <Paper
                component="form"
                onSubmit={sendSignInLink}
                sx={{ width: "100%", maxWidth: 520, p: { xs: 3, sm: 4 }, borderRadius: 3 }}
            >
                <Stack spacing={2.25} alignItems="flex-start">
                    <Box
                        sx={{
                            width: 48,
                            height: 48,
                            borderRadius: 2,
                            display: "grid",
                            placeItems: "center",
                            bgcolor: "primary.light",
                            color: "primary.main"
                        }}
                    >
                        <LockOutlinedIcon />
                    </Box>
                    <Box>
                        <Typography variant="h5" fontWeight={700}>Employee records are protected</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                            Sign in with the existing authorised portal account to manage salaries, banking details, IDs, assignments, incentives, payments, and private documents.
                        </Typography>
                    </Box>
                    {error && <Alert severity="error" sx={{ width: "100%" }}>{error}</Alert>}
                    {message && <Alert severity="success" sx={{ width: "100%" }}>{message}</Alert>}
                    {session && !member ? (
                        <Alert
                            severity="warning"
                            sx={{ width: "100%" }}
                            action={<Button color="inherit" size="small" onClick={() => supabase.auth.signOut()}>Sign out</Button>}
                        >
                            This account is signed in but is not an active portal member.
                        </Alert>
                    ) : (
                        <>
                            <TextField
                                fullWidth
                                required
                                type="email"
                                label="Authorised email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                autoComplete="email"
                            />
                            <Button type="submit" variant="contained" disabled={submitting}>
                                {submitting ? "Sending…" : "Send secure sign-in link"}
                            </Button>
                        </>
                    )}
                </Stack>
            </Paper>
        </Box>
    );
};

export default PortalAccessGuard;

