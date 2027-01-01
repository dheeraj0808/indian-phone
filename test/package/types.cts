import phone = require("indian-phone");

const formatted: string | null = phone.format("9876543210");
const suspicious: boolean = phone.isSuspicious("9999999999");
const parsed = phone.parse("9812345670, 9123456789");
if (!parsed.valid) {
    const reason: phone.InvalidReason = parsed.reason;
    const isMulti: boolean = reason === "multiple_numbers";
    void [reason, isMulti];
}
void [formatted, suspicious];
