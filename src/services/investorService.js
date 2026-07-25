import { supabase } from "./supabase";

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
    const amount = Number(initialInvestment?.amount || 0);

    const investorPayload = {
        investor_code: investor.investor_code,
        ...pickProfileFields(investor),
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
                investment_date: initialInvestment.investment_date || new Date().toISOString().split("T")[0],
                amount,
                investment_type: initialInvestment.investment_type || "Cash",
                status: "Active",
                remarks: "Initial Investment"
            }]);

        if (investmentError) {
            // Compensating action: remove the investor so balances never
            // drift out of sync with the (missing) ledger entry.
            await supabase.from("investors").delete().eq("id", createdInvestor.id);
            throw new Error(investmentError.message);
        }
    }

    return createdInvestor;
};

/**
 * Updates only profile fields. Balance columns are intentionally
 * excluded — they are derived from investments/assignments/withdrawals.
 */
export const updateInvestor = async (id, investor) => {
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

export const deleteInvestor = async (id) => {
    const investor = await getInvestorById(id);

    if (Number(investor?.allocated_balance || 0) > 0) {
        throw new Error(
            "This investor has funds currently assigned to events and cannot be deleted."
        );
    }

    const { error } = await supabase
        .from("investors")
        .delete()
        .eq("id", id);

    if (error) throw new Error(error.message);

    return true;
};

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
                event_date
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

/**
 * Active investors for dropdowns (Assign Investor, etc.)
 */
export const getInvestorsLookup = async () => {
    const { data, error } = await supabase
        .from("investors")
        .select("id, investor_code, investor_name, available_balance")
        .eq("status", "Active")
        .order("investor_name");

    if (error) throw new Error(error.message);

    return data;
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
    const amount = Number(investment_amount);

    const investor = await getInvestorById(investor_id);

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
            interest_rate: Number(interest_rate || 0),
            repayment_due_date: repayment_due_date || null,
            settlement_status: "Active",
            repaid_amount: 0,
            remarks: remarks || null
        }])
        .select()
        .single();

    if (assignError) throw new Error(assignError.message);

    const { error: balanceError } = await supabase
        .from("investors")
        .update({
            available_balance: Number(investor.available_balance || 0) - amount,
            allocated_balance: Number(investor.allocated_balance || 0) + amount
        })
        .eq("id", investor_id);

    if (balanceError) {
        // Compensating action so the assignment never outlives its balance update
        await supabase.from("event_investors").delete().eq("id", assignment.id);
        throw new Error(balanceError.message);
    }

    return assignment;
};

/**
 * Edits assignment terms only (interest rate, due date, remarks,
 * status). The invested amount is intentionally not editable here —
 * changing it would require re-deriving balances; use Return
 * Principal / remove + reassign instead.
 */
export const updateEventInvestorAssignment = async (assignmentId, { interest_rate, repayment_due_date, remarks, settlement_status }) => {
    const { data, error } = await supabase
        .from("event_investors")
        .update({
            interest_rate: Number(interest_rate || 0),
            repayment_due_date: repayment_due_date || null,
            remarks: remarks || null,
            settlement_status
        })
        .eq("id", assignmentId)
        .select()
        .single();

    if (error) throw new Error(error.message);

    return data;
};

/**
 * Removes an assignment — only allowed when no principal has been
 * repaid yet (per spec: "Allow removal only when there are no
 * financial transactions"). Restores the investor's balances.
 */
export const removeEventInvestorAssignment = async (assignment) => {
    if (Number(assignment.repaid_amount || 0) > 0) {
        throw new Error("This assignment has repayment history and cannot be removed.");
    }

    const investor = await getInvestorById(assignment.investor_id);

    const { error: deleteError } = await supabase
        .from("event_investors")
        .delete()
        .eq("id", assignment.id);

    if (deleteError) throw new Error(deleteError.message);

    const amount = Number(assignment.investment_amount || 0);

    const { error: balanceError } = await supabase
        .from("investors")
        .update({
            available_balance: Number(investor.available_balance || 0) + amount,
            allocated_balance: Math.max(Number(investor.allocated_balance || 0) - amount, 0)
        })
        .eq("id", assignment.investor_id);

    if (balanceError) throw new Error(balanceError.message);

    return true;
};

/**
 * Records a (partial or full) principal repayment against an event
 * assignment. Moves the repaid amount from allocated_balance back to
 * available_balance and marks the assignment Completed once fully repaid.
 */
export const returnPrincipal = async (assignment, amount) => {
    const repayAmount = Number(amount);

    const outstanding = Number(assignment.investment_amount || 0) - Number(assignment.repaid_amount || 0);

    if (repayAmount <= 0 || repayAmount > outstanding) {
        throw new Error(`Enter an amount between ₹1 and ₹${outstanding.toLocaleString("en-IN")} (the outstanding principal).`);
    }

    const newRepaidAmount = Number(assignment.repaid_amount || 0) + repayAmount;
    const isFullyRepaid = newRepaidAmount >= Number(assignment.investment_amount || 0);

    const { error: assignmentError } = await supabase
        .from("event_investors")
        .update({
            repaid_amount: newRepaidAmount,
            settlement_status: isFullyRepaid ? "Completed" : assignment.settlement_status
        })
        .eq("id", assignment.id);

    if (assignmentError) throw new Error(assignmentError.message);

    const investor = await getInvestorById(assignment.investor_id);

    const { error: balanceError } = await supabase
        .from("investors")
        .update({
            available_balance: Number(investor.available_balance || 0) + repayAmount,
            allocated_balance: Math.max(Number(investor.allocated_balance || 0) - repayAmount, 0)
        })
        .eq("id", assignment.investor_id);

    if (balanceError) throw new Error(balanceError.message);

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
    const { data, error } = await supabase
        .from("investor_interest")
        .insert([{
            investor_id,
            event_id,
            interest_period_from,
            interest_period_to,
            interest_amount: Number(interest_amount),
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
    const investAmount = Number(amount);

    if (investAmount <= 0) {
        throw new Error("Investment amount must be greater than zero.");
    }

    const { data: investmentRow, error: investmentError } = await supabase
        .from("investor_investments")
        .insert([{
            investor_id,
            investment_date: investment_date || new Date().toISOString().split("T")[0],
            amount: investAmount,
            investment_type: investment_type || "Cash",
            status: "Active",
            remarks: remarks || "Additional Investment"
        }])
        .select()
        .single();

    if (investmentError) throw new Error(investmentError.message);

    const investor = await getInvestorById(investor_id);

    const { error: balanceError } = await supabase
        .from("investors")
        .update({
            total_investment: Number(investor.total_investment || 0) + investAmount,
            available_balance: Number(investor.available_balance || 0) + investAmount
        })
        .eq("id", investor_id);

    if (balanceError) {
        await supabase.from("investor_investments").delete().eq("id", investmentRow.id);
        throw new Error(balanceError.message);
    }

    return investmentRow;
};

/**
 * Principal Withdrawal — only unallocated (available) principal can be
 * withdrawn; funds already assigned to active events are untouched.
 * Creates a withdrawal record + a completed payment ledger entry.
 */
export const withdrawPrincipal = async (investor_id, { amount, withdrawal_type, reason }) => {
    const withdrawAmount = Number(amount);

    const investor = await getInvestorById(investor_id);

    if (withdrawAmount <= 0 || withdrawAmount > Number(investor.available_balance || 0)) {
        throw new Error(
            `Enter an amount between ₹1 and ₹${Number(investor.available_balance || 0).toLocaleString("en-IN")} (available balance).`
        );
    }

    const { data: withdrawalRow, error: withdrawalError } = await supabase
        .from("investor_withdrawals")
        .insert([{
            investor_id,
            withdrawal_type: withdrawal_type || "Partial",
            requested_amount: withdrawAmount,
            approved_amount: withdrawAmount,
            request_date: new Date().toISOString().split("T")[0],
            status: "Processed",
            processed_at: new Date().toISOString(),
            reason: reason || null
        }])
        .select()
        .single();

    if (withdrawalError) throw new Error(withdrawalError.message);

    const { error: paymentError } = await supabase
        .from("investor_payments")
        .insert([{
            investor_id,
            payment_type: "Principal Withdrawal",
            amount: withdrawAmount,
            payment_date: new Date().toISOString().split("T")[0],
            status: "Completed",
            remarks: reason || "Principal withdrawal"
        }]);

    if (paymentError) throw new Error(paymentError.message);

    const { error: balanceError } = await supabase
        .from("investors")
        .update({
            available_balance: Number(investor.available_balance || 0) - withdrawAmount,
            total_investment: Math.max(Number(investor.total_investment || 0) - withdrawAmount, 0)
        })
        .eq("id", investor_id);

    if (balanceError) throw new Error(balanceError.message);

    return withdrawalRow;
};

/**
 * Interest Withdrawal — pays out earned-but-unpaid interest. Does not
 * touch principal balances at all. `pendingInterest` is passed in
 * (computed via investorCalculations from the caller's already-loaded
 * data) so we validate against the real figure shown on screen.
 */
export const withdrawInterest = async (investor_id, { amount, reference_number, remarks }, pendingInterest) => {
    const withdrawAmount = Number(amount);

    if (withdrawAmount <= 0 || withdrawAmount > Number(pendingInterest || 0)) {
        throw new Error(
            `Enter an amount between ₹1 and ₹${Number(pendingInterest || 0).toLocaleString("en-IN")} (pending interest).`
        );
    }

    const { error } = await supabase
        .from("investor_payments")
        .insert([{
            investor_id,
            payment_type: "Interest Payment",
            amount: withdrawAmount,
            payment_date: new Date().toISOString().split("T")[0],
            reference_number: reference_number || null,
            status: "Completed",
            remarks: remarks || "Interest withdrawal"
        }]);

    if (error) throw new Error(error.message);

    return true;
};
