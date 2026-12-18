const INTEGER = /^-?\d+$/;
const DECIMAL = /^-?\d+(\.\d+)?$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SUPPORTED_TYPES = ['string', 'number', 'integer', 'date', 'enum'];

function checkField(rule, raw) {
    const label = rule.label || rule.name;
    if (Array.isArray(raw)) {
        return { error: `${label} must be a single value.` };
    }
    const text = raw === undefined || raw === null ? '' : String(raw).trim();
    if (text === '') {
        return rule.required ? { error: `${label} is required.` } : { value: undefined };
    }
    switch (rule.type) {
        case 'string': {
        if (rule.min !== undefined && text.length < rule.min) {
            return { error: `${label} must be at least ${rule.min} characters.` };
        }
        if (rule.max !== undefined && text.length > rule.max) {
            return { error: `${label} must be at most ${rule.max} characters.` };
        }
        if (rule.pattern && !rule.pattern.test(text)) {
            return { error: rule.patternMessage || `${label} has an invalid format.` };
        }
        return { value: text };
        }
        case 'number':
        case 'integer': {
        const pattern = rule.type === 'integer' ? INTEGER : DECIMAL;
        if (!pattern.test(text)) {
            const kind = rule.type === 'integer' ? 'a whole number' : 'a number';
            return { error: `${label} must be ${kind}.` };
        }
        const value = Number(text);
        if (rule.min !== undefined && value < rule.min) {
            return { error: `${label} must be at least ${rule.min}.` };
        }
        if (rule.max !== undefined && value > rule.max) {
            return { error: `${label} must be at most ${rule.max}.` };
        }
        return { value };
        }
        case 'date': {
        if (!DATE.test(text) || Number.isNaN(Date.parse(text))) {
            return { error: `${label} must be a date in the format YYYY-MM-DD.` };
        }
        return { value: text };
        }
        case 'enum': {
        if (!rule.values.includes(text)) {
            return { error: `${label} must be one of: ${rule.values.join(', ')}.` };
        }
        return { value: text };
        }
        default:
        throw new Error(`Unknown validation type: ${rule.type}`);
    }
}
function validate(schema, options = {}) {
    for (const [name, rule] of Object.entries(schema)) {
        if (!SUPPORTED_TYPES.includes(rule.type)) {
        throw new Error(`Field ${name} has an unsupported type: ${rule.type}`);
        }
    }
    const fields = Object.entries(schema).map(([name, rule]) => ({ ...rule, name }));
    return function validateBody(req, res, next) {
        const input = req.body ?? {};
        const errors = {};
        const clean = {};
        for (const rule of fields) {
        const result = checkField(rule, input[rule.name]);
        if (result.error) {
            errors[rule.name] = result.error;
        } else if (result.value !== undefined) {
            clean[rule.name] = result.value;
        }
        }
        if (Object.keys(errors).length > 0) {
        const err = new Error('Validation failed');
        err.type = 'validation';
        err.details = errors;
        err.values = input;
        if (options.view) err.view = options.view;
        return next(err);
        }
        req.validated = clean;
        next();
    };
}

module.exports = { validate };