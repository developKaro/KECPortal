/**
 * Generates a unique Event Code.
 * Format:
 * EVT202607150001
 *
 * Example:
 * EVT202607150001
 * EVT202607150002
 */

export const generateEventCode = () => {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(now.getMonth() + 1).padStart(2, "0");

    const day = String(now.getDate()).padStart(2, "0");

    const datePart = `${year}${month}${day}`;

    const randomPart = Math.floor(Math.random() * 9000 + 1000);

    return `EVT${datePart}${randomPart}`;

};