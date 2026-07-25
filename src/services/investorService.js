import { supabase } from "./supabase";

export const MIN_INVESTMENT_AMOUNT = 100000;
export const MIN_INTEREST_RATE = 1;
export const MAX_INTEREST_RATE = 5;
export const INVESTMENT_TYPES = ["Cash", "Inventory"];
export const CASH_INVESTMENT_TYPES = ["Cash"];
export const INVESTOR_STATUSES = ["Active", "Inactive", "Pending Withdrawal", "Closed"];
export const WITHDRAWAL_TYPES = ["Partial", "Full", "Emergency"];

const todayString = () => new Date().toISOString().split("T")[0];

const addDays = (dateString, days) => {
    const date = new Date(`${dateString}T00:00:00`);
    date.setDate(date.getDate() + days);
    return date.toISOString().split("T")[0];
};

export const requirePositiveAmount = (value, label = "Amount") => {
    const amount = Number(value);

    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error(`${label} must be a positive number.`);
    }

    return amount;
};

export const requireInvestmentAmount = (value) => {
    const amount = requirePositiveAmount(value, "Investment amount");

    if (amount < MIN_INVESTMENT_AMOUNT) {
        throw new Error("Minimum investment amount is ₹1,00,000.");
    }

    return amount;
};

export const requireInterestRate = (value) => {
    const rate = Number(value);

    if (!Number.isFinite(rate) || rate < MIN_INTEREST_RATE || rate > MAX_INTEREST_RATE) {
        throw new Error("Interest rate must be between 1% and 5%.");
    }

    return rate;
};

const requireAllowedValue = (value, allowedValues, label) => {
    if (!allowedValues.includes(value)) {
        throw new Error(`${label} is invalid.`);
    }

    return value;
};

const queueInAppNotification = async ({ investorId, type, title, message }) => {
    const { error } = await supabase
        .from("investor_notifications")
        .insert([{
            investor_id: investorId,
            channel: "In-App",
            notification_type: type,
            title,
            message,
            status: "Sent",
            sent_at: new Date().toISOString()
        }]);

    // Notifications must not make an already-completed financial action appear failed.
    if (error) {
        console.error("Unable to queue investor notification:", error.message);
    }
};

const recalculateEventAllocationPercentages = async (eventId) => {
    const { data: assignments, error } = await supabase
        .from("event_investors")
        .select("id, investment_amount, settlement_status")
        .eq("event_id", eventId);

    if (error) {
        console.error("Unable to recalculate investor allocation percentages:", error.message);
        return;
    }

    const activeAssignments = (assignments || []).filter(
        (assignment) => assignment.settlement_status !== "Cancelled"
    );
    const activeTotal = activeAssignments.reduce(
        (total, assignment) => total + Number(assignment.investment_amount || 0),
        0
    );

    const updates = (assignments || []).map((assignment) => {
        const percentage = assignment.settlement_status === "Cancelled" || activeTotal <= 0
            ? 0
            : (Number(assignment.investment_amount || 0) / activeTotal) * 100;

        return supabase
            .from("event_investors")
            .update({ allocation_percentage: Number(percentage.toFixed(4)) })
            .eq("id", assignment.id);
    });

    const results = await Promise.all(updates);
    const updateError = results.find((result) => result.error)?.error;

    if (updateError) {
        console.error("Unable to update one or more investor allocation percentages:", updateError.message);
    }
};

/**
 * NOTE: Columns below are verified against the real `investors` and
 * `investor_investments` tables in Supabase (checked via schema
 * inspection, not assumed). Balance columns (total_investment,
 * available_balance, allocated_balance) are only ever written to by
 * the investment/withdrawal/assignment flows below — never directly
 * from the Edit Investor profile form — so they stay in sync with the
 * underlying ledger.
 */

const INVESTOR_PROFILE_FIELDS = [
    "investor_name",
    "mobile",
    "alternate_mobile",
    "email",
    "pan_number",
    "aadhar_number",
    "bank_account_name",
    "bank_account_number",
    "bank_ifsc",
    "bank_name",
    "address_line1",
    "address_line2",
    "city",
    "state",
    "country",
    "postal_code",
    "status",
    "investment_start_date",
    "agreement_document_url",
    "notes"
];

const pickProfileFields = (investor) =>
    INVESTOR_PROFILE_FIELDS.reduce((payload, field) => {
        if (Object.prototype.hasOwnProperty.call(investor, field)) {
            payload[field] = investor[field] === "" ? null : investor[field];
        }
        return payload;
    }, {});

export const getInvestors = async () => {
    const { data, error } = await supabase
        .from("investors")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const getInvestorById = async (id) => {
    const { data, error } = await supabase
        .from("investors")
        .select("*")
        .eq("id", id)
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Creates an investor profile, and — when an initial investment amount
 * is supplied — records the matching ledger entry in
 * `investor_investments` and seeds the investor's balances.
 * If the ledger insert fails after the investor was created, the
 * investor row is rolled back so no orphaned/incorrect balance is left
 * behind (the JS client has no multi-table transaction primitive here).
 */
export const createInvestor = async (investor, initialInvestment) => {
    const hasInitialInvestment = initialInvestment?.amount !== "" && initialInvestment?.amount !== null && initialInvestment?.amount !== undefined;
    const amount = hasInitialInvestment ? requireInvestmentAmount(initialInvestment.amount) : 0;
    const investmentType = hasInitialInvestment
        ? requireAllowedValue(initialInvestment?.investment_type || "Cash", INVESTMENT_TYPES, "Investment type")
        : "Cash";
    const status = investor.status || "Active";

    requireAllowedValue(status, INVESTOR_STATUSES, "Investor status");

    if (investmentType === "Inventory") {
        throw new Error("Use the inventory investment workflow to record item details and returns.");
    }

    const investorPayload = {
        investor_code: investor.investor_code,
        ...pickProfileFields({ ...investor, status }),
        total_investment: amount,
        available_balance: amount,
        allocated_balance: 0
    };

    const { data: createdInvestor, error: investorError } = await supabase
        .from("investors")
        .insert([investorPayload])
        .select()
        .single();

    if (investorError) throw new Error(investorError.message);

    if (amount > 0) {
        const { error: investmentError } = await supabase
            .from("investor_investments")
            .insert([{
                investor_id: createdInvestor.id,
                investment_date: initialInvestment.investment_date || todayString(),
                amount,
                investment_type: investmentType,
                status: "Active",
                remarks: initialInvestment.remarks || "Initial Investment"
            }]);

        if (investmentError) {
            // Compensating action: remove the investor so balances never
            // drift out of sync with the (missing) ledger entry.
            await supabase.from("investors").delete().eq("id", createdInvestor.id);
            throw new Error(investmentError.message);
        }

        await queueInAppNotification({
            investorId: createdInvestor.id,
            type: "Investment Received",
            title: "Investment received",
            message: `Your investment of ₹${amount.toLocaleString("en-IN")} has been recorded.`
        });
    }

    return createdInvestor;
};

/**
 * Updates only profile fields. Balance columns are intentionally
 * excluded — they are derived from investments/assignments/withdrawals.
 */
export const updateInvestor = async (id, investor) => {
    if (Object.prototype.hasOwnProperty.call(investor, "status")) {
        requireAllowedValue(investor.status, INVESTOR_STATUSES, "Investor status");
    }

    const payload = pickProfileFields(investor);

    const { data, error } = await supabase
        .from("investors")
        .update(payload)
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

export const closeInvestor = async (id) => {
    const investor = await getInvestorById(id);

    if (Number(investor?.allocated_balance || 0) > 0 || Number(investor?.available_balance || 0) > 0) {
        throw new Error(
            "This investor still has available or allocated funds. Process all settlements before closing the account."
        );
    }

    const { data: activeInventory, error: inventoryError } = await supabase
        .from("investor_inventory")
        .select("id")
        .eq("investor_id", id)
        .in("status", ["Available", "In Use"])
        .limit(1);

    if (inventoryError) throw new Error(inventoryError.message);
    if (activeInventory?.length) {
        throw new Error("Return or write off active inventory investments before closing this account.");
    }

    const { data, error } = await supabase
        .from("investors")
        .update({ status: "Closed" })
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

// Backward-compatible export for older callers. This now preserves history.
export const deleteInvestor = closeInvestor;

/**
 * Investment history (ledger of capital contributions) for a single
 * investor — used on the Investor Details page.
 */
export const getInvestorInvestments = async (investorId) => {
    const { data, error } = await supabase
        .from("investor_investments")
        .select("*")
        .eq("investor_id", investorId)
        .order("investment_date", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Event assignments for an investor, joined with the event's name/date
 * so the Events tab doesn't need a second round trip per row.
 */
export const getInvestorEventAssignments = async (investorId) => {
    const { data, error } = await supabase
        .from("event_investors")
        .select(`
            *,
            event:event_id (
                id,
                event_name,
                event_code,
                event_date,
                event_type,
                status
            )
        `)
        .eq("investor_id", investorId)
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const getInvestorInterestRecords = async (investorId) => {
    const { data, error } = await supabase
        .from("investor_interest")
        .select("*")
        .eq("investor_id", investorId)
        .order("interest_period_to", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const getInvestorPayments = async (investorId) => {
    const { data, error } = await supabase
        .from("investor_payments")
        .select("*")
        .eq("investor_id", investorId)
        .order("payment_date", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const getInvestorWithdrawals = async (investorId) => {
    const { data, error } = await supabase
        .from("investor_withdrawals")
        .select("*")
        .eq("investor_id", investorId)
        .order("request_date", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const getInvestorBonusRecords = async (investorId) => {
    const { data, error } = await supabase
        .from("investor_bonus")
        .select("*")
        .eq("investor_id", investorId)
        .order("bonus_date", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const getActiveBonusRules = async () => {
    const { data, error } = await supabase
        .from("bonus_rules")
        .select("*")
        .eq("is_active", true)
        .order("effective_from", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const getInvestorInventory = async (investorId) => {
    const { data, error } = await supabase
        .from("investor_inventory")
        .select("*")
        .eq("investor_id", investorId)
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const addInvestorInventory = async (investorId, inventory) => {
    const quantity = requirePositiveAmount(inventory.quantity, "Quantity");
    const estimatedValue = requireInvestmentAmount(inventory.estimated_value);
    const agreedReturnValue = inventory.agreed_return_value === "" || inventory.agreed_return_value === null || inventory.agreed_return_value === undefined
        ? 0
        : Number(inventory.agreed_return_value);

    if (!inventory.item_name?.trim()) {
        throw new Error("Inventory item name is required.");
    }

    if (!Number.isFinite(agreedReturnValue) || agreedReturnValue < 0) {
        throw new Error("Agreed return value must be zero or greater.");
    }

    const investor = await getInvestorById(investorId);

    if (!["Active", "Closed"].includes(investor.status)) {
        throw new Error("Reactivate this investor before recording a new inventory investment.");
    }

    const { data, error } = await supabase
        .from("investor_inventory")
        .insert([{
            investor_id: investorId,
            item_name: inventory.item_name.trim(),
            item_description: inventory.item_description?.trim() || null,
            quantity,
            estimated_value: estimatedValue,
            agreed_return_value: agreedReturnValue,
            status: "Available",
            remarks: inventory.remarks?.trim() || null
        }])
        .select()
        .single();

    if (error) throw new Error(error.message);

    if (investor.status === "Closed") {
        const { error: statusError } = await supabase
            .from("investors")
            .update({ status: "Active" })
            .eq("id", investorId)
            .eq("status", "Closed");

        if (statusError) {
            await supabase.from("investor_inventory").delete().eq("id", data.id);
            throw new Error(statusError.message);
        }
    }

    await queueInAppNotification({
        investorId,
        type: "Investment Received",
        title: "Inventory investment received",
        message: `${inventory.item_name.trim()} has been recorded as an inventory investment.`
    });

    return data;
};

export const getInvestorNotifications = async (investorId) => {
    const { data, error } = await supabase
        .from("investor_notifications")
        .select("*")
        .eq("investor_id", investorId)
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

export const markInvestorNotificationRead = async (notificationId) => {
    const { data, error } = await supabase
        .from("investor_notifications")
        .update({ status: "Read", read_at: new Date().toISOString() })
        .eq("id", notificationId)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Active investors for dropdowns (Assign Investor, etc.)
 */
export const getInvestorsLookup = async () => {
    const [{ data: investors, error: investorError }, { data: allocations, error: allocationError }] = await Promise.all([
        supabase
            .from("investors")
            .select("id, investor_code, investor_name, available_balance")
            .eq("status", "Active"),
        supabase
            .from("event_investors")
            .select("investor_id, created_at")
            .not("investor_id", "is", null)
            .order("created_at", { ascending: false })
    ]);

    if (investorError) throw new Error(investorError.message);
    if (allocationError) throw new Error(allocationError.message);

    const latestAllocationByInvestor = new Map();

    (allocations || []).forEach((allocation) => {
        if (!latestAllocationByInvestor.has(allocation.investor_id)) {
            latestAllocationByInvestor.set(allocation.investor_id, allocation.created_at);
        }
    });

    return [...(investors || [])].sort((left, right) => {
        const balanceDifference = Number(right.available_balance || 0) - Number(left.available_balance || 0);
        if (balanceDifference) return balanceDifference;

        // For equal balances, least-recently-used investors come first.
        const leftLastUsed = latestAllocationByInvestor.get(left.id);
        const rightLastUsed = latestAllocationByInvestor.get(right.id);

        if (!leftLastUsed && rightLastUsed) return -1;
        if (leftLastUsed && !rightLastUsed) return 1;
        if (leftLastUsed && rightLastUsed) {
            const usageDifference = new Date(leftLastUsed) - new Date(rightLastUsed);
            if (usageDifference) return usageDifference;
        }

        return left.investor_name.localeCompare(right.investor_name);
    });
};

/**
 * All investor assignments for a single event, joined with the
 * investor's name/code — used by the Event Details Investors tab.
 */
export const getEventInvestorAssignments = async (eventId) => {
    const { data, error } = await supabase
        .from("event_investors")
        .select(`
            *,
            investor:investor_id (
                id,
                investor_code,
                investor_name
            )
        `)
        .eq("event_id", eventId)
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Assigns an investor's funds to an event. Validates the amount
 * against the investor's real available_balance (re-fetched here,
 * not trusted from stale UI state) before writing anything, then
 * moves that amount from available_balance to allocated_balance.
 */
export const assignInvestorToEvent = async ({
    investor_id,
    event_id,
    investment_amount,
    interest_rate,
    repayment_due_date,
    remarks
}) => {
    const amount = requirePositiveAmount(investment_amount, "Allocation amount");
    const rate = requireInterestRate(interest_rate);

    if (!investor_id || !event_id) {
        throw new Error("Investor and event are required for an allocation.");
    }

    const investor = await getInvestorById(investor_id);

    if (investor.status !== "Active") {
        throw new Error("Only active investors can be assigned to an event.");
    }

    if (amount > Number(investor.available_balance || 0)) {
        throw new Error(
            `Cannot assign ₹${amount.toLocaleString("en-IN")} — only ₹${Number(investor.available_balance || 0).toLocaleString("en-IN")} is available for this investor.`
        );
    }

    const { data: assignment, error: assignError } = await supabase
        .from("event_investors")
        .insert([{
            event_id,
            investor_id,
            investment_amount: amount,
            interest_rate: rate,
            repayment_due_date: repayment_due_date || null,
            settlement_status: "Pending",
            repaid_amount: 0,
            remarks: remarks || null
        }])
        .select()
        .single();

    if (assignError) throw new Error(assignError.message);

    const availableBefore = Number(investor.available_balance || 0);
    const allocatedBefore = Number(investor.allocated_balance || 0);
    const { data: updatedInvestor, error: balanceError } = await supabase
        .from("investors")
        .update({
            available_balance: availableBefore - amount,
            allocated_balance: allocatedBefore + amount
        })
        .eq("id", investor_id)
        .eq("available_balance", availableBefore)
        .eq("allocated_balance", allocatedBefore)
        .select("id")
        .maybeSingle();

    if (balanceError || !updatedInvestor) {
        // Compensating action so the assignment never outlives its balance update
        await supabase.from("event_investors").delete().eq("id", assignment.id);
        throw new Error(balanceError?.message || "The investor balance changed while assigning funds. Refresh and try again.");
    }

    await queueInAppNotification({
        investorId: investor_id,
        type: "Funds Allocated",
        title: "Funds allocated",
        message: `₹${amount.toLocaleString("en-IN")} has been allocated to an event.`
    });

    await recalculateEventAllocationPercentages(event_id);

    return assignment;
};

/**
 * Edits assignment terms only (interest rate, due date, remarks,
 * status). The invested amount is intentionally not editable here —
 * changing it would require re-deriving balances; use Return
 * Principal / remove + reassign instead.
 */
export const updateEventInvestorAssignment = async (assignmentId, { interest_rate, repayment_due_date, remarks }) => {
    const rate = requireInterestRate(interest_rate);

    const { data, error } = await supabase
        .from("event_investors")
        .update({
            interest_rate: rate,
            repayment_due_date: repayment_due_date || null,
            remarks: remarks || null
        })
        .eq("id", assignmentId)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Cancels an assignment — only allowed when no principal has been
 * repaid yet. The retained row preserves allocation history while the
 * investor's available balance is restored.
 */
export const removeEventInvestorAssignment = async (assignment) => {
    const { data: currentAssignment, error: assignmentLookupError } = await supabase
        .from("event_investors")
        .select("*")
        .eq("id", assignment.id)
        .single();

    if (assignmentLookupError) throw new Error(assignmentLookupError.message);

    if (Number(currentAssignment.repaid_amount || 0) > 0) {
        throw new Error("This assignment has repayment history and cannot be removed.");
    }

    if (currentAssignment.settlement_status === "Cancelled") {
        throw new Error("This assignment is already cancelled.");
    }

    const investor = await getInvestorById(currentAssignment.investor_id);
    const previousStatus = currentAssignment.settlement_status || "Pending";

    let cancelQuery = supabase
        .from("event_investors")
        .update({ settlement_status: "Cancelled" })
        .eq("id", currentAssignment.id)
        .eq("settlement_status", previousStatus);

    cancelQuery = currentAssignment.repaid_amount === null
        ? cancelQuery.is("repaid_amount", null)
        : cancelQuery.eq("repaid_amount", currentAssignment.repaid_amount);

    const { data: cancelledAssignment, error: cancelError } = await cancelQuery
        .select("id")
        .maybeSingle();

    if (cancelError) throw new Error(cancelError.message);
    if (!cancelledAssignment) throw new Error("The assignment changed while cancelling. Refresh and try again.");

    const amount = requirePositiveAmount(currentAssignment.investment_amount, "Allocation amount");
    const availableBefore = Number(investor.available_balance || 0);
    const allocatedBefore = Number(investor.allocated_balance || 0);

    const { data: updatedInvestor, error: balanceError } = await supabase
        .from("investors")
        .update({
            available_balance: availableBefore + amount,
            allocated_balance: Math.max(allocatedBefore - amount, 0)
        })
        .eq("id", currentAssignment.investor_id)
        .eq("available_balance", availableBefore)
        .eq("allocated_balance", allocatedBefore)
        .select("id")
        .maybeSingle();

    if (balanceError || !updatedInvestor) {
        await supabase
            .from("event_investors")
            .update({ settlement_status: previousStatus })
            .eq("id", currentAssignment.id)
            .eq("settlement_status", "Cancelled");
        throw new Error(balanceError?.message || "The investor balance changed while cancelling. Refresh and try again.");
    }

    await recalculateEventAllocationPercentages(currentAssignment.event_id);

    return true;
};

/**
 * Records a (partial or full) principal repayment against an event
 * assignment. Moves the repaid amount from allocated_balance back to
 * available_balance and marks the assignment Completed once fully repaid.
 */
export const returnPrincipal = async (assignment, amount) => {
    const repayAmount = requirePositiveAmount(amount, "Principal return amount");

    const { data: currentAssignment, error: lookupError } = await supabase
        .from("event_investors")
        .select("*")
        .eq("id", assignment.id)
        .single();

    if (lookupError) throw new Error(lookupError.message);
    if (currentAssignment.settlement_status === "Cancelled") {
        throw new Error("Cancelled assignments cannot receive principal returns.");
    }

    const outstanding = Number(currentAssignment.investment_amount || 0) - Number(currentAssignment.repaid_amount || 0);

    if (!Number.isFinite(outstanding) || outstanding <= 0 || repayAmount > outstanding) {
        throw new Error(`Enter an amount between ₹1 and ₹${outstanding.toLocaleString("en-IN")} (the outstanding principal).`);
    }

    const newRepaidAmount = Number(currentAssignment.repaid_amount || 0) + repayAmount;
    const isFullyRepaid = newRepaidAmount >= Number(currentAssignment.investment_amount || 0);

    const previousRepaidAmount = Number(currentAssignment.repaid_amount || 0);
    const previousStatus = currentAssignment.settlement_status || "Pending";
    const investor = await getInvestorById(currentAssignment.investor_id);

    let assignmentUpdate = supabase
        .from("event_investors")
        .update({
            repaid_amount: newRepaidAmount,
            settlement_status: isFullyRepaid ? "Completed" : "Partially Settled"
        })
        .eq("id", currentAssignment.id)
        .eq("settlement_status", previousStatus);

    assignmentUpdate = currentAssignment.repaid_amount === null
        ? assignmentUpdate.is("repaid_amount", null)
        : assignmentUpdate.eq("repaid_amount", currentAssignment.repaid_amount);

    const { data: updatedAssignment, error: assignmentError } = await assignmentUpdate
        .select("id")
        .maybeSingle();

    if (assignmentError) throw new Error(assignmentError.message);
    if (!updatedAssignment) throw new Error("The assignment changed while returning principal. Refresh and try again.");

    const availableBefore = Number(investor.available_balance || 0);
    const allocatedBefore = Number(investor.allocated_balance || 0);

    const { data: updatedInvestor, error: balanceError } = await supabase
        .from("investors")
        .update({
            available_balance: availableBefore + repayAmount,
            allocated_balance: Math.max(allocatedBefore - repayAmount, 0)
        })
        .eq("id", currentAssignment.investor_id)
        .eq("available_balance", availableBefore)
        .eq("allocated_balance", allocatedBefore)
        .select("id")
        .maybeSingle();

    if (balanceError || !updatedInvestor) {
        await supabase
            .from("event_investors")
            .update({ repaid_amount: previousRepaidAmount, settlement_status: previousStatus })
            .eq("id", currentAssignment.id)
            .eq("repaid_amount", newRepaidAmount);
        throw new Error(balanceError?.message || "The investor balance changed while returning principal. Refresh and try again.");
    }

    const { error: paymentError } = await supabase
        .from("investor_payments")
        .insert([{
            investor_id: currentAssignment.investor_id,
            payment_type: "Principal Return",
            amount: repayAmount,
            payment_date: todayString(),
            status: "Completed",
            remarks: "Principal returned from event allocation"
        }]);

    if (paymentError) {
        await supabase
            .from("investors")
            .update({
                available_balance: Number(investor.available_balance || 0),
                allocated_balance: Number(investor.allocated_balance || 0)
            })
            .eq("id", currentAssignment.investor_id)
            .eq("available_balance", availableBefore + repayAmount)
            .eq("allocated_balance", Math.max(allocatedBefore - repayAmount, 0));
        await supabase
            .from("event_investors")
            .update({ repaid_amount: previousRepaidAmount, settlement_status: previousStatus })
            .eq("id", currentAssignment.id)
            .eq("repaid_amount", newRepaidAmount);
        throw new Error(paymentError.message);
    }

    return true;
};

/**
 * Records an accrued-interest entry for an event assignment.
 * `interest_amount` is computed by the caller (simple-interest, based
 * on investment_amount * interest_rate * days / 365) but always
 * editable before submission.
 */
export const recordInterest = async ({
    investor_id,
    event_id,
    interest_period_from,
    interest_period_to,
    interest_amount,
    remarks
}) => {
    const amount = requirePositiveAmount(interest_amount, "Interest amount");

    if (!investor_id || !event_id) {
        throw new Error("Investor and event are required for an interest record.");
    }

    if (!interest_period_from || !interest_period_to) {
        throw new Error("Interest period start and end dates are required.");
    }

    if (new Date(`${interest_period_from}T00:00:00`) > new Date(`${interest_period_to}T00:00:00`)) {
        throw new Error("Interest period end date must be on or after the start date.");
    }

    const { data: overlappingRecords, error: overlapError } = await supabase
        .from("investor_interest")
        .select("id")
        .eq("investor_id", investor_id)
        .eq("event_id", event_id)
        .lte("interest_period_from", interest_period_to)
        .gte("interest_period_to", interest_period_from)
        .limit(1);

    if (overlapError) throw new Error(overlapError.message);

    if (overlappingRecords?.length) {
        throw new Error("An interest record already exists for part of this period.");
    }

    const { data, error } = await supabase
        .from("investor_interest")
        .insert([{
            investor_id,
            event_id,
            interest_period_from,
            interest_period_to,
            interest_amount: amount,
            payment_status: "Pending",
            remarks: remarks || null
        }])
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Additional Investment — adds fresh capital for an existing investor.
 * Increases both total_investment and available_balance.
 */
export const addInvestment = async (investor_id, { amount, investment_type, investment_date, remarks }) => {
    const investAmount = requireInvestmentAmount(amount);
    const investmentType = requireAllowedValue(investment_type || "Cash", INVESTMENT_TYPES, "Investment type");
    const investor = await getInvestorById(investor_id);

    if (!["Active", "Closed"].includes(investor.status)) {
        throw new Error("Reactivate this investor before recording a new investment.");
    }

    if (investmentType === "Inventory") {
        throw new Error("Use the inventory investment workflow to record item details and returns.");
    }

    const { data: investmentRow, error: investmentError } = await supabase
        .from("investor_investments")
        .insert([{
            investor_id,
            investment_date: investment_date || todayString(),
            amount: investAmount,
            investment_type: investmentType,
            status: "Active",
            remarks: remarks || "Additional Investment"
        }])
        .select()
        .single();

    if (investmentError) throw new Error(investmentError.message);

    const totalBefore = Number(investor.total_investment || 0);
    const availableBefore = Number(investor.available_balance || 0);
    const { data: updatedInvestor, error: balanceError } = await supabase
        .from("investors")
        .update({
            total_investment: totalBefore + investAmount,
            available_balance: availableBefore + investAmount,
            status: "Active"
        })
        .eq("id", investor_id)
        .eq("total_investment", totalBefore)
        .eq("available_balance", availableBefore)
        .select("id")
        .maybeSingle();

    if (balanceError || !updatedInvestor) {
        await supabase.from("investor_investments").delete().eq("id", investmentRow.id);
        throw new Error(balanceError?.message || "The investor balance changed while saving. Refresh and try again.");
    }

    await queueInAppNotification({
        investorId: investor_id,
        type: "Investment Received",
        title: "Investment received",
        message: `Your investment of ₹${investAmount.toLocaleString("en-IN")} has been recorded.`
    });

    return investmentRow;
};

/**
 * Principal Withdrawal — records a request against currently available
 * principal. Approval/processing is deliberately separate so the request
 * does not move money before notice and management checks complete.
 */
export const withdrawPrincipal = async (investor_id, { amount, withdrawal_type, notice_period_days, reason }) => {
    const withdrawAmount = requirePositiveAmount(amount, "Withdrawal amount");
    const withdrawalType = requireAllowedValue(withdrawal_type || "Partial", WITHDRAWAL_TYPES, "Withdrawal type");

    const investor = await getInvestorById(investor_id);

    if (withdrawAmount > Number(investor.available_balance || 0)) {
        throw new Error(
            `Enter an amount between ₹1 and ₹${Number(investor.available_balance || 0).toLocaleString("en-IN")} (available balance).`
        );
    }

    if (withdrawalType === "Full" && withdrawAmount !== Number(investor.available_balance || 0)) {
        throw new Error("A full withdrawal request must equal the current available balance.");
    }

    if (withdrawalType === "Full" && Number(investor.allocated_balance || 0) > 0) {
        throw new Error("A full withdrawal cannot be requested while funds are allocated to events.");
    }

    const { data: openWithdrawals, error: openWithdrawalError } = await supabase
        .from("investor_withdrawals")
        .select("requested_amount, approved_amount, status")
        .eq("investor_id", investor_id)
        .in("status", ["Requested", "Under Review", "Approved"]);

    if (openWithdrawalError) throw new Error(openWithdrawalError.message);

    const alreadyRequested = (openWithdrawals || []).reduce(
        (total, withdrawal) => total + Number(withdrawal.approved_amount ?? withdrawal.requested_amount ?? 0),
        0
    );

    if (alreadyRequested + withdrawAmount > Number(investor.available_balance || 0)) {
        throw new Error("Open withdrawal requests already reserve part of the available balance.");
    }

    const noticePeriod = withdrawalType === "Emergency"
        ? 0
        : Number(notice_period_days || 30);

    if (![0, 30, 45].includes(noticePeriod)) {
        throw new Error("Withdrawal planning period must be 30 or 45 days.");
    }

    const requestDate = todayString();

    const { data: withdrawalRow, error: withdrawalError } = await supabase
        .from("investor_withdrawals")
        .insert([{
            investor_id,
            withdrawal_type: withdrawalType,
            requested_amount: withdrawAmount,
            approved_amount: null,
            request_date: requestDate,
            notice_period_days: noticePeriod,
            eligible_date: noticePeriod === 0 ? requestDate : addDays(requestDate, noticePeriod),
            status: "Requested",
            reason: reason || null
        }])
        .select()
        .single();

    if (withdrawalError) throw new Error(withdrawalError.message);

    const { error: statusError } = await supabase
        .from("investors")
        .update({ status: "Pending Withdrawal" })
        .eq("id", investor_id);

    if (statusError) {
        await supabase.from("investor_withdrawals").delete().eq("id", withdrawalRow.id);
        throw new Error(statusError.message);
    }

    await queueInAppNotification({
        investorId: investor_id,
        type: "Withdrawal Status Changed",
        title: "Withdrawal requested",
        message: `Your ${withdrawalType.toLowerCase()} withdrawal request for ₹${withdrawAmount.toLocaleString("en-IN")} is awaiting review.`
    });

    return withdrawalRow;
};

const getWithdrawalById = async (withdrawalId) => {
    const { data, error } = await supabase
        .from("investor_withdrawals")
        .select("*")
        .eq("id", withdrawalId)
        .single();

    if (error) throw new Error(error.message);

    return data;
};

const getOtherOpenWithdrawals = async (investorId, withdrawalId) => {
    const { data, error } = await supabase
        .from("investor_withdrawals")
        .select("id")
        .eq("investor_id", investorId)
        .neq("id", withdrawalId)
        .in("status", ["Requested", "Under Review", "Approved"]);

    if (error) throw new Error(error.message);

    return data || [];
};

/**
 * Applies management decisions to a withdrawal request. Approval keeps funds
 * in place; processing creates the payout ledger entry and only then reduces
 * principal. This is intentionally explicit so a request can never be treated
 * as a completed payment.
 */
export const reviewInvestorWithdrawal = async (withdrawalId, action) => {
    const normalizedAction = String(action || "").toLowerCase();

    if (!["approve", "reject", "process"].includes(normalizedAction)) {
        throw new Error("Withdrawal action is invalid.");
    }

    const withdrawal = await getWithdrawalById(withdrawalId);
    const investor = await getInvestorById(withdrawal.investor_id);

    if (normalizedAction === "approve") {
        if (!["Requested", "Under Review"].includes(withdrawal.status)) {
            throw new Error("Only requested or under-review withdrawals can be approved.");
        }

        const approvedAmount = requirePositiveAmount(withdrawal.requested_amount, "Approved amount");

        if (approvedAmount > Number(investor.available_balance || 0)) {
            throw new Error("The investor no longer has enough available balance for this request.");
        }

        const { data, error } = await supabase
            .from("investor_withdrawals")
            .update({ status: "Approved", approved_amount: approvedAmount })
            .eq("id", withdrawalId)
            .in("status", ["Requested", "Under Review"])
            .select()
            .maybeSingle();

        if (error) throw new Error(error.message);
        if (!data) throw new Error("The withdrawal changed while it was being approved. Refresh and try again.");

        await queueInAppNotification({
            investorId: withdrawal.investor_id,
            type: "Withdrawal Status Changed",
            title: "Withdrawal approved",
            message: `Your withdrawal request for ₹${approvedAmount.toLocaleString("en-IN")} has been approved.`
        });

        return data;
    }

    if (normalizedAction === "reject") {
        if (!["Requested", "Under Review", "Approved"].includes(withdrawal.status)) {
            throw new Error("This withdrawal can no longer be rejected.");
        }

        const { data, error } = await supabase
            .from("investor_withdrawals")
            .update({ status: "Rejected" })
            .eq("id", withdrawalId)
            .in("status", ["Requested", "Under Review", "Approved"])
            .select()
            .maybeSingle();

        if (error) throw new Error(error.message);
        if (!data) throw new Error("The withdrawal changed while it was being rejected. Refresh and try again.");

        const otherOpenWithdrawals = await getOtherOpenWithdrawals(withdrawal.investor_id, withdrawalId);

        if (!otherOpenWithdrawals.length && investor.status === "Pending Withdrawal") {
            const { error: statusError } = await supabase
                .from("investors")
                .update({ status: "Active" })
                .eq("id", withdrawal.investor_id)
                .eq("status", "Pending Withdrawal");

            if (statusError) throw new Error(statusError.message);
        }

        await queueInAppNotification({
            investorId: withdrawal.investor_id,
            type: "Withdrawal Status Changed",
            title: "Withdrawal rejected",
            message: "Your withdrawal request was not approved. Please contact management for details."
        });

        return data;
    }

    if (withdrawal.status !== "Approved") {
        throw new Error("Only approved withdrawals can be processed.");
    }

    const eligibleDate = withdrawal.eligible_date || withdrawal.request_date;

    if (eligibleDate && todayString() < eligibleDate) {
        throw new Error(`This withdrawal becomes eligible on ${eligibleDate}.`);
    }

    const payoutAmount = requirePositiveAmount(
        withdrawal.approved_amount ?? withdrawal.requested_amount,
        "Withdrawal payout"
    );
    const availableBefore = Number(investor.available_balance || 0);
    const totalBefore = Number(investor.total_investment || 0);
    const allocatedBefore = Number(investor.allocated_balance || 0);

    if (payoutAmount > availableBefore || payoutAmount > totalBefore) {
        throw new Error("The investor no longer has enough principal to process this withdrawal.");
    }

    if (withdrawal.withdrawal_type === "Full" && allocatedBefore > 0) {
        throw new Error("A full withdrawal cannot be processed while funds remain allocated to events.");
    }

    const { data: payment, error: paymentError } = await supabase
        .from("investor_payments")
        .insert([{
            investor_id: withdrawal.investor_id,
            payment_type: "Withdrawal",
            amount: payoutAmount,
            payment_date: todayString(),
            status: "Completed",
            remarks: `${withdrawal.withdrawal_type} principal withdrawal`
        }])
        .select()
        .single();

    if (paymentError) throw new Error(paymentError.message);

    const otherOpenWithdrawals = await getOtherOpenWithdrawals(withdrawal.investor_id, withdrawalId);
    const totalAfter = Math.max(totalBefore - payoutAmount, 0);
    const availableAfter = Math.max(availableBefore - payoutAmount, 0);
    const statusAfter = otherOpenWithdrawals.length
        ? "Pending Withdrawal"
        : totalAfter === 0 && allocatedBefore === 0
            ? "Closed"
            : "Active";

    const { data: updatedInvestor, error: balanceError } = await supabase
        .from("investors")
        .update({
            total_investment: totalAfter,
            available_balance: availableAfter,
            status: statusAfter
        })
        .eq("id", withdrawal.investor_id)
        .eq("total_investment", totalBefore)
        .eq("available_balance", availableBefore)
        .select("id")
        .maybeSingle();

    if (balanceError || !updatedInvestor) {
        await supabase.from("investor_payments").delete().eq("id", payment.id);
        throw new Error(balanceError?.message || "The investor balance changed while processing. Refresh and try again.");
    }

    const { data: processedWithdrawal, error: processError } = await supabase
        .from("investor_withdrawals")
        .update({ status: "Processed", processed_at: new Date().toISOString() })
        .eq("id", withdrawalId)
        .eq("status", "Approved")
        .select()
        .maybeSingle();

    if (processError || !processedWithdrawal) {
        await supabase
            .from("investors")
            .update({
                total_investment: totalBefore,
                available_balance: availableBefore,
                status: investor.status
            })
            .eq("id", withdrawal.investor_id);
        await supabase.from("investor_payments").delete().eq("id", payment.id);
        throw new Error(processError?.message || "The withdrawal changed while processing. Refresh and try again.");
    }

    const { error: bonusResetError } = await supabase
        .from("investor_bonus")
        .insert([{
            investor_id: withdrawal.investor_id,
            eligibility_start_date: todayString(),
            continuous_years: 0,
            bonus_percentage: 0,
            bonus_amount: 0,
            status: "Reset",
            reset_reason: `${withdrawal.withdrawal_type} withdrawal processed`,
            bonus_date: todayString()
        }]);

    if (bonusResetError) {
        console.error("Unable to record bonus reset:", bonusResetError.message);
    }

    await queueInAppNotification({
        investorId: withdrawal.investor_id,
        type: "Withdrawal Status Changed",
        title: "Withdrawal processed",
        message: `Your withdrawal of ₹${payoutAmount.toLocaleString("en-IN")} has been processed.`
    });

    return processedWithdrawal;
};

/**
 * Interest Withdrawal — pays out earned-but-unpaid interest. Does not
 * touch principal balances at all. `pendingInterest` is passed in
 * (computed via investorCalculations from the caller's already-loaded
 * data) so we validate against the real figure shown on screen.
 */
export const withdrawInterest = async (investor_id, { amount, reference_number, remarks }) => {
    const withdrawAmount = requirePositiveAmount(amount, "Interest withdrawal amount");
    const [interestRecords, payments] = await Promise.all([
        getInvestorInterestRecords(investor_id),
        getInvestorPayments(investor_id)
    ]);
    const totalInterest = interestRecords.reduce((total, record) => total + Number(record.interest_amount || 0), 0);
    const totalInterestPaid = payments
        .filter((payment) => payment.payment_type === "Interest" && payment.status === "Completed")
        .reduce((total, payment) => total + Number(payment.amount || 0), 0);
    const pendingInterest = Math.max(totalInterest - totalInterestPaid, 0);

    if (withdrawAmount > pendingInterest) {
        throw new Error(
            `Enter an amount between ₹1 and ₹${pendingInterest.toLocaleString("en-IN")} (pending interest).`
        );
    }

    const { data: payment, error } = await supabase
        .from("investor_payments")
        .insert([{
            investor_id,
            payment_type: "Interest",
            amount: withdrawAmount,
            payment_date: todayString(),
            reference_number: reference_number || null,
            status: "Completed",
            remarks: remarks || "Interest withdrawal"
        }])
        .select()
        .single();

    if (error) throw new Error(error.message);

    if (Math.abs(withdrawAmount - pendingInterest) < 0.01) {
        const pendingIds = interestRecords
            .filter((record) => record.payment_status === "Pending")
            .map((record) => record.id);

        if (pendingIds.length) {
            const { error: interestUpdateError } = await supabase
                .from("investor_interest")
                .update({ payment_status: "Paid", paid_date: todayString() })
                .in("id", pendingIds);

            if (interestUpdateError) {
                await supabase.from("investor_payments").delete().eq("id", payment.id);
                throw new Error(interestUpdateError.message);
            }
        }
    }

    await queueInAppNotification({
        investorId: investor_id,
        type: "Interest Paid",
        title: "Interest paid",
        message: `An interest payment of ₹${withdrawAmount.toLocaleString("en-IN")} has been recorded.`
    });

    return true;
};
