function notFound(req, res, next) {
    const err = new Error(`No page matches ${req.originalUrl}.`);
    err.type = 'notFound';
    next(err);
}
module.exports = { notFound };