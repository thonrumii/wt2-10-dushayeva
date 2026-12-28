require('../lib/config');
const fs = require('node:fs/promises');
const path = require('node:path');
const { Client } = require('pg');
async function main() {
    const url = process.env.DATABASE_URL;
    if (!url) {
        console.error('DATABASE_URL is not set. Create a .env file first.');
        process.exit(1);
    }
    const client = new Client({ connectionString: url });
    await client.connect();
    try {
        for (const file of ['schema.sql', 'seed.sql']) {
        const sql = await fs.readFile(path.join(__dirname, file), 'utf8');
        await client.query(sql);
        console.log(`Ran ${file}`);
        }
        console.log('Database is ready.');
    } finally {
        await client.end();
    }
}
main().catch((err) => {
    console.error('Database setup failed:', err.message);
    process.exit(1);
});