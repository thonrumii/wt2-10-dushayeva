const {Pool}=require('pg');
const {DATABASE_URL}=require('./config');
if (!DATABASE_URL) {
    throw new Error('DATABASE_URL is not set. Create a .env file first.');
}
const pool = new Pool({ connectionString: DATABASE_URL, max: 10 });
pool.on('error', (err) => {
    console.error('Unexpected error on an idle database client:', err.message);
});
module.exports = { pool };