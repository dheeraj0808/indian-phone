const sanitize = require("./sanitize");
const parse = require("./parser");
const { isValid, validateMany } = require("./validator");
const { format, mask } = require("./formatter");
const extract = require("./extractor");

module.exports = {
    isValid,
    sanitize,
    format,
    mask,
    parse,
    extract,
    validateMany,
};
