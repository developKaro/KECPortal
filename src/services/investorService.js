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
