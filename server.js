const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {calculateGPA}=require('./lib/calculator');
const {validateGPAInput}=require('./lib/validate');
const {appendHistoryRecord, getHistory,clearHistory}=require('./lib/storage');
const {parseRequestUrl, escapeHtml, sendHtml, sendJson, readFormBody, parseQuery,}=require('./lib/http-utils');

const PORT=Number(process.env.PORT)|| 3000;
const PUBLIC_DIR=path.join(__dirname, 'public');
const INDEX_HTML_PATH=path.join(PUBLIC_DIR, 'index.html');
const STYLE_CSS_PATH=path.join(PUBLIC_DIR, 'style.css');
const PERSONAL_INFO={
    fullName:'Aida Dushayeva',
    studentId:'253462',
    variant: 10,
    domain:'University course platform',
};

function renderPageShell({title,bodyHtml,footerName=PERSONAL_INFO.fullName, footerId=PERSONAL_INFO.studentId}){
    return `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${escapeHtml(title)}</title>
        <link rel="stylesheet" href="/style.css" />
    </head>
    <body>
        <main class="container">
            ${bodyHtml}
        </main>
        <footer class="site-footer">
            <p>${escapeHtml(footerName)} · ID: ${escapeHtml(footerId)}</p>
        </footer>
    </body>
    </html>`;
}
const BLANK_ROWS = Array.from({ length: 5 }, () => ({ credits: '', percentage: '' }));
function renderFormPage({values={courses:BLANK_ROWS},errors={},statusHint=''}){
    const rowsHtml=values.courses.map((row, idx)=>{
        const creditKey=values.courses.length===1? 'credits':`course_${idx+1}_credits`;
        const pctKey=values.courses.length===1?'percentage':`course_${idx+1}_percentage`;
        const creditErr=errors[creditKey];
        const pctErr=errors[pctKey];
        const requiredAttr=idx===0 ? 'required':'';
        return `
        <fieldset class="course-row">
            <legend>Course ${idx + 1}</legend>
            <div class="field">
                <label for="credits-${idx}">Credits (1-10)</label>
                <input id="credits-${idx}" name="credits" type="number"
                min="1" max="10" step="any" ${requiredAttr} value="${escapeHtml(row.credits)}" />
                ${creditErr ? `<p class="error-text" role="alert">${escapeHtml(creditErr)}</p>` : ''}
            </div>
            <div class="field">
                <label for="percentage-${idx}">Percentage (0-100)</label>
                <input id="percentage-${idx}" name="percentage" type="number"
                min="0" max="100" step="any" ${requiredAttr} value="${escapeHtml(row.percentage)}" />
                ${pctErr ? `<p class="error-text" role="alert">${escapeHtml(pctErr)}</p>` : ''}
            </div>
        </fieldset>
        `;
    }).join('\n');
    const summaryErrors=Object.keys(errors).length>0 ?
    `<div class="alert alert-error" role="alert">
        <h2>Please fix the following errors:</h2>
        <ul>
            ${Object.values(errors).map((msg)=>`<li>${escapeHtml(msg)}</li>`).join('')}
        </ul>
    </div>
    ` : '';
    const bodyHtml=`
    <header class="page-header">
        <h1>AITU GPA calculator</h1>
        <p class="subtitle">Variant 10: University course platform</p>
        <nav class="nav-links">
            <a href="/">Calculator</a>
            <a href="/api/history">History(json)</a>
            <a href="/about">About</a>
        </nav>
    </header>
    ${statusHint ? `<p class="hint">${escapeHtml(statusHint)}</p>`:''}
    ${summaryErrors}
    <form method="POST" action="/calculate" class="gpa-form">
        <div id="courses-list">
        ${rowsHtml}
        </div>
        <div class="actions">
        <button type="submit" class="btn btn-primary">Calculate GPA</button>
        </div>
    </form>
    `;
    return renderPageShell({
        title:'AITU GPA calculator - Variant10',
        bodyHtml,
    });
}
function renderResultPage({record, recentHistory}){
    const coursesList=record.result.courses|| [];
    const courseItemsHtml=coursesList.map(
        (c,i)=>`
        <li> <strong>Course${i+1}:</strong> 
        ${escapeHtml(c.credits)} credits, ${escapeHtml(c.percentage)}% 
        <strong>${escapeHtml(c.letter)}</strong> ${escapeHtml(c.points)} pts
        </li>`
    ).join('');
    const historyItemsHtml=recentHistory.length ? recentHistory.map(
        (item)=>`
        <li>
        <span>GPA: <strong>${escapeHtml(item.result?.gpa ?? '')}</strong></span>
        <span>(${escapeHtml(item.result?.category ??'')})</span>
        <time>${escapeHtml(item.createdAt ??'')}</time>
        </li>
        `
    ).join('') : '<li>no history entries yet.</li>';
    const cat=escapeHtml(record.result.category);
    const bodyHtml=`
    <header class="page-header">
        <h1>GPA Calculation Result</h1>
        <nav class="nav-links">
            <a href="/">Calculate again</a>
            <a href="/about">About</a>
        </nav>
    </header>
    <section class="result-card">
        <p class="gpa-score">Credit-Weighted GPA: <strong>${escapeHtml(record.result.gpa)}</strong></p>
        <p>Total Credits: <strong>${escapeHtml(record.result.totalCredits)}</strong></p>
        <p>
            Category:
            <span class="badge badge-${cat}">${cat.toUpperCase()}</span>
        </p>
        <h2>Courses Breakdown</h2>
        <ul class="breakdown-list">
            ${courseItemsHtml}
        </ul>
    </section>
    <section class="recent-history">
        <h2>Last 10 Calculations</h2>
        <ul class="history-list">
            ${historyItemsHtml}
        </ul>
    </section>
    `;
    return renderPageShell({
        title:'Gpa result - Variant10',
        bodyHtml,
    });
}
function renderAboutPage(){
    const bodyHtml=`
    <header class="page-header">
        <h1>About This Service</h1>
        <nav class="nav-links">
            <a href="/">Calculator</a>
            <a href="/api/history">History (JSON)</a>
        </nav>
    </header>
    <section class="about-card">
        <p><strong>Student Name:</strong> ${escapeHtml(PERSONAL_INFO.fullName)}</p>
        <p><strong>Student ID:</strong> ${escapeHtml(PERSONAL_INFO.studentId)}</p>
        <p><strong>Variant:</strong> ${escapeHtml(PERSONAL_INFO.variant)}</p>
        <p><strong>Domain:</strong> ${escapeHtml(PERSONAL_INFO.domain)}</p>
    </section>
    `;
    return renderPageShell({
        title:'About - Variant10',
        bodyHtml,
    });
}
function renderNotFoundPage(pathname){
    const bodyHtml=`
    <header class="page-header">
        <h1>404 — Page Not Found</h1>
        <nav class="nav-links">
            <a href="/">Back to Calculator</a>
        </nav>
    </header>
    <p>No route matched <code>${escapeHtml(pathname)}</code>.</p>
    `;
    return renderPageShell({
        title:'404 Not found',
        bodyHtml,
    });
}
function sendErrorResponse(res, pathname, statusCode,message,details=null,extraHeaders={}){
    const isApi=pathname.startsWith('/api/');
    if(isApi){
        const payload=details
        ? {error:statusCode==400 ? 'ValidationError':'Error',message,details}:{error:message};
        return sendJson(res,statusCode,payload,extraHeaders);
    }
    const bodyHtml=`
    <header class="page-header">
        <h1>${escapeHtml(statusCode)}</h1>
        <nav class="nav-links">
            <a href="/">Back to Calculator</a>
        </nav>
    </header>
    <p>${escapeHtml(message)}</p>
    `;
    return sendHtml(res, statusCode, renderPageShell({
        title:`${statusCode} error`, bodyHtml,
    }), extraHeaders);
}
const server=http.createServer(async(req,res)=>{
    const startNs=process.hrtime.bigint();
    const parsedUrl=parseRequestUrl(req);
    const pathname=parsedUrl.pathname;
    const method=(req.method||'GET').toUpperCase();
    res.on('finish',()=>{
        const elapsedMs=(Number(process.hrtime.bigint()-startNs)/1e6).toFixed(1);
        console.log(`${new Date().toISOString()} ${method} ${pathname} ${res.statusCode} ${elapsedMs}ms`);
    });
    try{
        if(pathname==='/'){
            if(method!=='GET'){
                return sendErrorResponse(res, pathname, 405, 'Method not allowed', null, {Allow:'GET'});
            }
            try{
                const html=await fs.readFile(INDEX_HTML_PATH, 'utf8');
                return sendHtml(res, 200, html);
            } catch(err){
                if(err&&err.code==='ENOENT'){
                    return sendHtml(res,200,renderFormPage({}));
                }
                throw err;
            }
        }
        if(pathname==='/style.css'){
            if(method!=='GET'){
                return sendErrorResponse(res, pathname, 405,'Method not allowed',null,{Allow:'GET'});
            }
            const css=await fs.readFile(STYLE_CSS_PATH);
            res.writeHead(200, {
                'Content-Type': 'text/css; charset=utf-8',
                'Content-Length': css.length,
            });
            return res.end(css);
        }
        if (pathname === '/calculate') {
            if (method !== 'POST') {
                return sendErrorResponse(res, pathname, 405, 'Method not allowed', null, { Allow: 'POST' });
            }
            const { params } = await readFormBody(req);
            const validation = validateGPAInput(params);
            if (!validation.ok) {
                const html = renderFormPage({
                values: validation.values,
                errors: validation.errors,
                });
                return sendHtml(res, 400, html);
            }
            const result = calculateGPA(validation.data.courses);
            const record = await appendHistoryRecord(validation.data, result);
            const recentHistory = await getHistory({ limit: 10 });
            return sendHtml(res, 200, renderResultPage({ record, recentHistory }));
        }
        if(pathname==='/api/calculate'){
            if(method!=='GET'){
                return sendErrorResponse(res,pathname,405,'Method not allowed',null,{Allow:'GET'});
            }
            const validation=validateGPAInput(parseQuery(req));
            if(!validation.ok){
                return sendJson(res,400,{
                    error:'ValidationError',
                    details:validation.errors,
                });
            }
            const result = calculateGPA(validation.data.courses);
            const record = await appendHistoryRecord(validation.data, result);
            return sendJson(res, 200, {
                id: record.id,
                input: record.input,
                result: record.result,
                calculatedAt: record.createdAt,
            });
        }
        if (pathname === '/api/history') {
            if (method === 'GET') {
                const rawLimit = parseQuery(req).get('limit');
                let limit = 20;
                if (rawLimit !== null) {
                    if (rawLimit.trim() === '' || !/^\d+$/.test(rawLimit.trim())) {
                        return sendJson(res, 400, {
                        error: 'ValidationError',
                        details: { limit: 'limit must be an integer between 1 and 100' },
                        });
                    }
                    limit = Number(rawLimit.trim());
                    if (limit < 1 || limit > 100) {
                        return sendJson(res, 400, {
                        error: 'ValidationError',
                        details: { limit: 'limit must be between 1 and 100' },
                        });
                    }
                }
                const items = await getHistory({ limit });
                return sendJson(res, 200, items);
            }
            if (method === 'DELETE') {
                await clearHistory();
                res.writeHead(204);
                return res.end();
            }
            return sendErrorResponse(res, pathname, 405, 'Method not allowed', null, {Allow: 'GET, DELETE',
            });
        }
        if (pathname === '/about') {
            if (method !== 'GET') {
                return sendErrorResponse(res, pathname, 405, 'Method not allowed', null, { Allow: 'GET' });
            }
            return sendHtml(res, 200, renderAboutPage());
        }
        if (pathname.startsWith('/api/')) {
            return sendJson(res, 404, { error: 'not found', path: pathname });
        }
        return sendHtml(res,404,renderNotFoundPage(pathname));
    } catch(err){
        console.error('unhandled request error: ', err.message);
        const statusCode=err&&err.statusCode ? err.statusCode:500;
        const genericMsg= statusCode===413 ?'request body too large(max 10KB)': statusCode===400 ?'bad request':'internal server error';
        const extraHeaders=statusCode===413?{Connection:'close'}:{};
        return sendErrorResponse(res, pathname,statusCode,genericMsg, null, extraHeaders);
    }
});
server.listen(PORT, ()=>{
    console.log(`Server listening on http://localhost:${PORT}`);
});