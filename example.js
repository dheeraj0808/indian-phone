import * as phone from "./src/index.js";

const samples = [
    "9876543210",
    "+91 98765 43210",
    "09876543210",
    "080 2345 6789", // Landline
    "5876543210", // Invalid start
    "987654321", // Too short
    "ABC1234567", // Letters
];

for (const input of samples) {
    const { valid, reason } = phone.parse(input);
    console.log(input, "=>", valid ? phone.format(input) : `invalid (${reason})`);
}

console.log("\nMasked:   ", phone.mask("9876543210"));
console.log("Redacted: ", phone.redact("Call 98765 43210 or +91-8876543210"));
console.log("Typing:   ", phone.formatAsYouType("+91987654"));
console.log("WhatsApp: ", phone.format("9876543210", "whatsapp"));
console.log("Extracted:", phone.extract("Call 98765 43210 or +91-8876543210"));
console.log("List:     ", phone.validateMany(["9876543210", "+919876543210", "123"]));
