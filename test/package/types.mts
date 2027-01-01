import {
    extract,
    format,
    isSuspicious,
    parse,
    redact,
    type ExtractMatch,
    type InvalidReason,
    type NumberType,
} from "indian-phone";

const plain: string[] = extract("text");
const detailed: ExtractMatch[] = extract("text", { details: true });
const suspicious: boolean = isSuspicious("9999999999");
const result = parse("9876543210");
if (result.valid) {
    const type: NumberType = result.type;
    void type;
} else {
    const reason: InvalidReason = result.reason;
    const isMulti: boolean = reason === "multiple_numbers";
    void [reason, isMulti];
}
redact("text", { replacement: (match) => match.raw });
format("9876543210", "dashed");
// @ts-expect-error "default" was removed in 2.0.0
format("9876543210", "default");
void [plain, detailed, suspicious];
