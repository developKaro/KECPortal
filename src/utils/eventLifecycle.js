export const EVENT_EDITABLE_STATUSES = ["Draft", "Planning"];

export const EVENT_JOURNEY = [
    "Enquiry Received",
    "Requirement Discussion",
    "Quotation Shared",
    "Negotiation",
    "Event Confirmed",
    "Planning Started",
    "Event Executed",
    "Event Closed"
];

const asAmount = (value) => {
    const amount = Number(value);
    return Number.isFinite(amount) ? amount : 0;
};

export const canEditEvent = (status) =>
    EVENT_EDITABLE_STATUSES.includes(status);

export const getRequiredAdvance = ({
    quotationTotal,
    advanceRequired
}) => Math.max(
    asAmount(quotationTotal) * 0.2,
    asAmount(advanceRequired)
);

export const getConfirmationEligibility = ({
    quotationStatus,
    quotationTotal,
    advanceRequired,
    amountReceived
}) => {
    const requiredAdvance = getRequiredAdvance({
        quotationTotal,
        advanceRequired
    });
    const received = asAmount(amountReceived);
    const quotationApproved = quotationStatus === "Approved";

    return {
        quotationApproved,
        requiredAdvance,
        amountReceived: received,
        advanceSatisfied: requiredAdvance > 0 && received >= requiredAdvance,
        canConfirm: quotationApproved && requiredAdvance > 0 && received >= requiredAdvance
    };
};

export const calculateEventPaymentSummary = (payments = [], estimatedRevenue = 0) => {
    const totalIncome = payments
        .filter((payment) => payment.payment_type === "Income")
        .reduce((sum, payment) => sum + asAmount(payment.amount), 0);

    const refundTotal = payments
        .filter((payment) =>
            payment.payment_type === "Expense" &&
            payment.payment_category === "Refund"
        )
        .reduce((sum, payment) => sum + asAmount(payment.amount), 0);

    const operatingExpense = payments
        .filter((payment) =>
            payment.payment_type === "Expense" &&
            payment.payment_category !== "Refund"
        )
        .reduce((sum, payment) => sum + asAmount(payment.amount), 0);

    const netReceived = totalIncome - refundTotal;

    return {
        totalIncome,
        refundTotal,
        operatingExpense,
        totalExpense: operatingExpense + refundTotal,
        netReceived,
        balanceDue: Math.max(asAmount(estimatedRevenue) - netReceived, 0)
    };
};

export const canCompleteEvent = ({ tasks = [], checklists = [] }) => {
    const incompleteTasks = tasks.filter((task) =>
        !["Completed", "Cancelled"].includes(task.status)
    );
    const incompleteMandatoryItems = checklists.filter((item) =>
        item.is_mandatory && !item.is_completed
    );

    return {
        canComplete: incompleteTasks.length === 0 && incompleteMandatoryItems.length === 0,
        incompleteTasks: incompleteTasks.length,
        incompleteMandatoryItems: incompleteMandatoryItems.length
    };
};
