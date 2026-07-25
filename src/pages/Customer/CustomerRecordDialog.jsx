import { useEffect, useState } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField
} from "@mui/material";
import CommonButton from "../../components/CommonButton/CommonButton";

const DIALOG_TITLES = {
  contact: "Add Event Contact",
  note: "Add Customer Note",
  communication: "Log Communication",
  followup: "Schedule Follow-up"
};

const validate = (type, form) => {
  const errors = {};

  if (type === "contact") {
    if (!form.event_id) errors.event_id = "Select an event.";
    if (!form.customer_id) errors.customer_id = "Select a customer.";
    if (!form.customer_role) errors.customer_role = "Select a contact role.";
  }

  if (type === "note" && !String(form.note || "").trim()) {
    errors.note = "Note is required.";
  }

  if (type === "communication") {
    if (!form.communication_type) errors.communication_type = "Select a communication type.";
    if (!String(form.message || "").trim()) errors.message = "Message is required.";
  }

  if (type === "followup") {
    if (!String(form.subject || "").trim()) errors.subject = "Subject is required.";
    if (!form.due_date) errors.due_date = "Due date is required.";
  }

  return errors;
};

const CustomerRecordDialog = ({
  open,
  type,
  form,
  events,
  customerOptions,
  submitting,
  onChange,
  onClose,
  onSubmit
}) => {
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) setErrors({});
  }, [open, type]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    onChange({ ...form, [name]: value });
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const handleSubmit = () => {
    const validationErrors = validate(type, form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) onSubmit(form);
  };

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{DIALOG_TITLES[type] || "Add Record"}</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2.5} sx={{ mt: 0.25 }}>
          {type === "contact" && (
            <>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  required
                  label="Event"
                  name="event_id"
                  value={form.event_id || ""}
                  onChange={handleChange}
                  error={!!errors.event_id}
                  helperText={errors.event_id}
                >
                  {events.map((event) => (
                    <MenuItem key={event.id} value={event.id}>
                      {event.event_name} ({event.event_code})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  required
                  label="Contact Customer"
                  name="customer_id"
                  value={form.customer_id || ""}
                  onChange={handleChange}
                  error={!!errors.customer_id}
                  helperText={errors.customer_id}
                >
                  {customerOptions.map((customer) => (
                    <MenuItem key={customer.id} value={customer.id}>
                      {customer.display_name} ({customer.customer_code})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  required
                  label="Role"
                  name="customer_role"
                  value={form.customer_role || "Secondary"}
                  onChange={handleChange}
                  error={!!errors.customer_role}
                  helperText={errors.customer_role}
                >
                  {[
                    "Secondary",
                    "Billing",
                    "Decision Maker",
                    "Emergency Contact"
                  ].map((role) => (
                    <MenuItem key={role} value={role}>{role}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Remarks"
                  name="remarks"
                  value={form.remarks || ""}
                  onChange={handleChange}
                />
              </Grid>
            </>
          )}

          {type === "note" && (
            <>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Note Type"
                  name="note_type"
                  value={form.note_type || "General"}
                  onChange={handleChange}
                >
                  {["General", "Call", "Meeting", "Email", "WhatsApp", "Follow-up"].map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Title"
                  name="title"
                  value={form.title || ""}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  multiline
                  rows={4}
                  label="Note"
                  name="note"
                  value={form.note || ""}
                  onChange={handleChange}
                  error={!!errors.note}
                  helperText={errors.note}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="datetime-local"
                  label="Optional Follow-up Date"
                  name="follow_up_date"
                  value={form.follow_up_date || ""}
                  onChange={handleChange}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
            </>
          )}

          {type === "communication" && (
            <>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  required
                  label="Type"
                  name="communication_type"
                  value={form.communication_type || "Phone"}
                  onChange={handleChange}
                  error={!!errors.communication_type}
                  helperText={errors.communication_type}
                >
                  {["Phone", "Email", "WhatsApp", "SMS", "Meeting", "Other"].map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Status"
                  name="status"
                  value={form.status || "Completed"}
                  onChange={handleChange}
                >
                  {["Scheduled", "Completed", "Cancelled"].map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Subject"
                  name="subject"
                  value={form.subject || ""}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  multiline
                  rows={4}
                  label="Message / Summary"
                  name="message"
                  value={form.message || ""}
                  onChange={handleChange}
                  error={!!errors.message}
                  helperText={errors.message}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="datetime-local"
                  label="Communication Date"
                  name="communication_date"
                  value={form.communication_date || ""}
                  onChange={handleChange}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
            </>
          )}

          {type === "followup" && (
            <>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Type"
                  name="followup_type"
                  value={form.followup_type || "Call"}
                  onChange={handleChange}
                >
                  {["Call", "Meeting", "Email", "WhatsApp", "Site Visit", "Other"].map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Priority"
                  name="priority"
                  value={form.priority || "Medium"}
                  onChange={handleChange}
                >
                  {["Low", "Medium", "High", "Critical"].map((option) => (
                    <MenuItem key={option} value={option}>{option}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Subject"
                  name="subject"
                  value={form.subject || ""}
                  onChange={handleChange}
                  error={!!errors.subject}
                  helperText={errors.subject}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Description"
                  name="description"
                  value={form.description || ""}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  type="datetime-local"
                  label="Due Date"
                  name="due_date"
                  value={form.due_date || ""}
                  onChange={handleChange}
                  error={!!errors.due_date}
                  helperText={errors.due_date}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
            </>
          )}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <CommonButton variant="outlined" onClick={onClose} disabled={submitting}>
          Cancel
        </CommonButton>
        <CommonButton onClick={handleSubmit} loading={submitting}>
          Save
        </CommonButton>
      </DialogActions>
    </Dialog>
  );
};

export default CustomerRecordDialog;
