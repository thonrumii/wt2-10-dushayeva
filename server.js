require('./lib/config.js');
const {app}=require('./app.js');
const {pool}=require('./lib/db.js');

const PORT=Number(process.env.PORT)|| 3000;

const server = app.listen(PORT, ()=>{
    console.log(`Server listening on http://localhost:${PORT}`);
});
function shutdown(signal){
    console.log(`${signal} received, shutting down...`);
    server.close(async()=>{
        await pool.end();
        console.log('Database pool closed.');
        process.exit(0);
    });
    server.closeIdleConnections();
}

process.on('SIGINT',()=> shutdown('SIGINT'));
process.on('SIGTERM', ()=>shutdown('SIGTERM'));