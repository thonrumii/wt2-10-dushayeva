function logger(req, res, next) {
    const start = process.hrtime.bigint();
    res.on('finish', () => {
        const ms = (Number(process.hrtime.bigint() - start) / 1e6).toFixed(1);
        console.log(
        `${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`
        );
    });
    next();
}

module.exports = { logger };