const STATUS_BY_TYPE = {
    validation: 400,
    notFound: 404,
    conflict: 409,
    badGateway: 502,
    gatewayTimeout: 504,
};
const NAME_BY_STATUS = {
    400: 'ValidationError',
    404: 'NotFound',
    409: 'Conflict',
    502: 'BadGateway',
    504: 'GatewayTimeout',
    500: 'InternalServerError',
};
const PG_RULES = {
    '23001': {
        status: 409,
        message: 'This record is used by other records and cannot be changed or removed.',},
    '23503': { status: 400, message: 'A referenced record does not exist.' },
    '23505': { status: 409, message: 'A record with this value already exists.' },
    '23514': { status: 400, message: 'One of the values is outside the allowed range.' },
    '22P02': { status: 400, message: 'The ID or a value has an invalid format.' },
    '22001': { status: 400, message: 'A value is too long.' },
};
const BODY_PARSER_ERRORS = {
    'entity.parse.failed': { status: 400, message: 'The request body is not valid JSON.' },
    'entity.too.large': { status: 413, message: 'The request body is too large.' },
};
function mapError(err) {
    if (BODY_PARSER_ERRORS[err.type]) return BODY_PARSER_ERRORS[err.type];
    if (PG_RULES[err.code]) return PG_RULES[err.code];
    if (STATUS_BY_TYPE[err.type]) {
        return { status: STATUS_BY_TYPE[err.type], message: err.message };
    }
    if (err.expose && Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
        return { status: err.status, message: err.message };
    }
    return null;
}
function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);
    const mapped =mapError(err);
    const status = mapped ? mapped.status: 500;
    const message=mapped ? mapped.message:'Something went wrong. Please try again later.';
    if(status>=500||err.code){
        console.error(`[${status}] ${err.code ?? ''} ${err.message}`, err.detail ??'');
    }
    if(status>=500) console.error(err.stack);
    if (req.originalUrl.startsWith('/api/')) {
        const body = { error: NAME_BY_STATUS[status] ?? 'Error', message };
        if (err.details) body.details = err.details;
        return res.status(status).json(body);
    }
    if (err.view) {
        return res.status(status).render(err.view, {
        message,
        errors: err.details ?? {},
        values: err.values ?? {},
        });
    }
    return res.status(status).render('error', { status, message });
}

module.exports = { errorHandler };