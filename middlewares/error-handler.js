const STATUS_BY_TYPE = {
    validation: 400,
    notFound: 404,
    conflict: 409,
    corrupted: 500,
};
const NAME_BY_STATUS = {
    400: 'ValidationError',
    404: 'NotFound',
    409: 'Conflict',
    500: 'InternalServerError',
};
function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);
    const status = STATUS_BY_TYPE[err.type] ?? 500;
    const isServerError = status >= 500;
    if (isServerError) console.error(err.stack);
    const message = isServerError
        ? 'Something went wrong. Please try again later.'
        : err.message;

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