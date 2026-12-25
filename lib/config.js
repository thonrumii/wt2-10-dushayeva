require('dotenv').config();
module.exports = {
    DATABASE_URL: process.env.DATABASE_URL,
    PORT: Number(process.env.PORT) || 3000,
};