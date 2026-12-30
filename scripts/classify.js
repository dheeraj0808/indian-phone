import { parsePhoneNumberFromString } from "libphonenumber-js/max";

const TYPES = {
    MOBILE: "mobile",
    FIXED_LINE: "landline",
    FIXED_LINE_OR_MOBILE: "mobile_or_landline",
};

/** Classifies a 5-digit prefix, or a 10-digit number, using libphonenumber data. */
export function classify(digits) {
    const google = parsePhoneNumberFromString(`+91${digits.padEnd(10, "0")}`)?.getType();
    if (!TYPES[google]) throw new Error(`Unexpected type ${google} for ${digits}`);
    return TYPES[google];
}
