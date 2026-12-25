require('./lib/config.js');
const {app}=require('./app.js');

const PORT=Number(process.env.PORT)|| 3000;

app.listen(PORT, ()=>{
    console.log(`Server listening on http://localhost:${PORT}`);
});