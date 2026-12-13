const MAX_BODY_BYTES =10*1024 //10KB cap

function parseRequestUrl(req){
    return new URL(req.url || '/', 'http://localhost');
}

function parseQuery(req){
    return parseRequestUrl(req).searchParams;
}

function escapeHtml(value){
    return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'",'&#39;');
}

function sendHtml(res, statusCode, html, extraHeaders={}){
    const body=Buffer.from(String(html), 'utf8');
    res.writeHead(statusCode, {
        'Content-Type':'text/html; charset=utf-8',
        'Content-Length':body.length,
        ...extraHeaders,
    });
    res.end(body);
}

function sendJson(res, statusCode, payload, extraHeaders={}){
    const body= Buffer.from(JSON.stringify(payload), 'utf8');
    res.writeHead(statusCode, {
        'Content-Type':'application/json; charset=utf-8',
        'Content-Length':body.length,
        ...extraHeaders,
    });
    res.end(body);
}

function readFormBody(req, maxBytes=MAX_BODY_BYTES){
    return new Promise((resolve, reject)=>{
        const chunks=[];
        let totalBytes=0;
        let settled=false;
        const fail = (err)=>{
            if(settled) return;
            settled=true;
            reject(err);
        };
        req.on('data', (chunk)=>{
            if (settled) return;
            const buf=Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
            totalBytes+=buf.length;
            if(totalBytes>maxBytes){
                const err= new Error('request body exceeds 10 KB limit');
                err.statusCode=413;
                settled=true;
                reject(err);
                return;
            }
            chunks.push(buf);
        });
        req.on('end', ()=>{
            if (settled) return;
            settled=true;
            const rawText=Buffer.concat(chunks).toString('utf8');
            const params=new URLSearchParams(rawText);
            resolve({rawText, params});
        });
        req.on('error', (err)=>{
            fail(err);
        });
        req.on('aborted', ()=>{
            const err= new Error('request stream aborted');
            err.statusCode=400;
            fail(err);
        });
    });
}
module.exports={
    MAX_BODY_BYTES,
    parseRequestUrl,
    parseQuery,
    escapeHtml,
    sendHtml,
    sendJson,
    readFormBody,
};