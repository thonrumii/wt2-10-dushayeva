const {OPENLIBRARY_BASE_URL}=require('../lib/config');
const TIMEOUT_MS=5000;
const CACHE_TTL_MS=10*60*1000;
const MAX_BOOKS=5;

const cache=new Map();
function fail(type, message){
    const err=new Error(message);
    err.type=type;
    return err;
}
function normalizeSubject(raw){
    return String(raw??'').trim().toLowerCase().replace(/\s+/g,'_');
}
function isValidSubject(subject){
    return /^[a-z0-9_]{2,50}$/.test(subject);
}
async function fetchSubject(subject){
    const url=`${OPENLIBRARY_BASE_URL}/subjects/${subject}.json?limit=${MAX_BOOKS}`;
    let response;
    try{
        response=await fetch(url,{signal:AbortSignal.timeout(TIMEOUT_MS)});
    }catch(err){
        if(err.name==='TimeoutError'){
            throw fail('gatewayTimeout','The book service did not answer in time.');
        }
        throw fail('badGateway','The book service could not be reached.');
    }
    if(response.status===404) throw fail('notFound',`No books found for "${subject}".`);
    if(!response.ok){
        throw fail('badGateway', `The book service answered with status ${response.status}`);
    }
    try{
        return await response.json();
    }catch(err){
        if(err.name==='TimeoutError'){
            throw fail('gatewayTimeout','the book service did not answer in time.');
        }
        throw fail('badGateway','The book service sent an invalid response.')
    }
}
function clean(subject,json){
    const works=Array.isArray(json.works)? json.works : [];
    if(works.length===0) throw fail('notFound', `No books found for "${subject}".`);
    const currentYear=new Date().getFullYear();
    const books=works.slice(0, MAX_BOOKS).map((w)=>{
        const year = Number.isInteger(w.first_publish_year) ? w.first_publish_year : null;
        return {
            title: w.title,
            author: Array.isArray(w.authors) && w.authors[0] ? w.authors[0].name : null,
            firstPublishYear: year,
            ageYears: year === null ? null : currentYear - year,
        };
    });
    return {
        subject,
        booksFound: typeof json.work_count === 'number' ? json.work_count : works.length,
        books,
    };
}
async function getBooksForSubject(rawSubject) {
    const subject = normalizeSubject(rawSubject);
    if (!isValidSubject(subject)) {
        throw fail('validation', 'The subject must be 2 to 50 letters, digits or underscores.');
    }
    const hit = cache.get(subject);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
        console.log(`[external cache hit] ${subject}`);
        return hit.value;
    }
    const value = clean(subject, await fetchSubject(subject));
    cache.set(subject, { at: Date.now(), value });
    return value;
}

module.exports = { getBooksForSubject };