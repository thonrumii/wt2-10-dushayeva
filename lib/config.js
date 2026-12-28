require('dotenv').config();
module.exports = {
    DATABASE_URL: process.env.DATABASE_URL,
    PORT: Number(process.env.PORT) || 3000,
    OPENLIBRARY_BASE_URL: process.env.OPENLIBRARY_BASE_URL || 'https://openlibrary.org',
};