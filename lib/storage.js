const fs=require('node:fs/promises');
const path=require('node:path');
const crypto=require('node:crypto');
const DATA_DIR=path.join(__dirname,'..','data');
const HISTORY_FILE=path.join(DATA_DIR, 'history.json');

class CorruptedHistoryError extends Error {
    constructor(message='History storage file is corrupted'){
        super(message);
        this.name='CorruptedHistoryError';
        this.statusCode=500;
    }
}

let writeQueue=Promise.resolve();

function enqueueWrite(task){
    const nextTask=writeQueue.then(task,task);
    writeQueue=nextTask.catch(()=>{});
    return nextTask;
}
async function ensureStorageReady(){
    await fs.mkdir(DATA_DIR,{recursive:true});
    try{
        await fs.access(HISTORY_FILE);
    } catch(err){
        if(err&&err.code==='ENOENT'){
            await fs.writeFile(HISTORY_FILE,'[]\n','utf8');
        }else{
            throw err;
        }
    }
}
async function readAllHistory(){
    await ensureStorageReady();
    const raw=await fs.readFile(HISTORY_FILE,'utf8');
    if(raw.trim()===''){
        return [];
    }
    let parsed;
    try{
        parsed=JSON.parse(raw);
    }catch(err){
        console.error('failed to parse data/history.json: ', err.message);
        throw new CorruptedHistoryError();
    }
    if(!Array.isArray(parsed)){
        console.error('data/history.json root is not an array');
        throw new CorruptedHistoryError();
    }
    return parsed;
}
async function appendHistoryRecord(input, result){
    return enqueueWrite(async ()=>{
        const existing=await readAllHistory();
        const record={
            id:crypto.randomUUID(),
            input,
            result,
            createdAt: new Date().toISOString(),
        };
        const updated=[...existing, record];
        await fs.writeFile(HISTORY_FILE, `${JSON.stringify(updated, null, 2)}\n`, 'utf8');
        return record;
    });
}
async function getHistory({limit=20}={}){
    const items=await readAllHistory();
    const newestFirst=[...items].reverse();
    return newestFirst.slice(0, limit);
}
async function clearHistory(){
    return enqueueWrite(async ()=>{
        await ensureStorageReady();
        await fs.writeFile(HISTORY_FILE,'[]\n','utf8');
    });
}
module.exports={HISTORY_FILE, CorruptedHistoryError, readAllHistory, appendHistoryRecord, getHistory, clearHistory,};