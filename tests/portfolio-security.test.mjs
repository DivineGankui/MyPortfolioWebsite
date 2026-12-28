// Run with Node.js 20+ using node --test tests/portfolio-security.test.mjs
// Synthetic data only. No network calls or real account credentials.
import test, { beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as chat from '../netlify/functions/chat.mjs';

const source = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const browser = source('script.js');
const originalKey = process.env.OPENAI_API_KEY;
const originalFetch = globalThis.fetch;
let sent;
const demoKey = 'local-test-only';
beforeEach(() => {
    sent = [];
    process.env.OPENAI_API_KEY = demoKey;
    globalThis.fetch = async (url, options) => {
        sent.push({ url, headers: options.headers, payload: JSON.parse(options.body) });
        return Response.json({output:[{content:[{type:'output_text',text:'Welcome.'}]}]});
    };
});
afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalKey;
});
const local = 'https://portfolio.invalid/api/portfolio-chat';
function ask(data, headers = {}) {
    return chat.default(new Request(local, {
        method:'POST', headers:{'Content-Type':'application/json', ...headers},
        body:JSON.stringify(data)
    }));
}

test('The homepage and browser script do not reference the server key variable', () => {
    assert.doesNotMatch(browser + source('index.html'), /OPENAI_API_KEY/);
});
test('Chat text and testimonial quotes use the plain-text DOM API', () => {
    assert.match(browser, /paragraph\.textContent\s*=\s*line/);
    assert.match(browser, /querySelector\("blockquote"\)\.textContent\s*=/);
});
test('GET does not call the AI provider', async () => {
    assert.equal((await chat.default(new Request(local))).status,405);
    assert.equal(sent.length,0);
});
test('Empty and over-limit messages are rejected before processing', async () => {
    for (const message of ['  ', 'x'.repeat(2001)]) {
        assert.equal((await ask({message})).status,400);
    }
    assert.equal(sent.length,0);
});
test('Missing server configuration stops processing', async () => {
    delete process.env.OPENAI_API_KEY;
    const r = await ask({message:'Hello'});
    assert.ok(r.status >= 500);
    assert.equal(sent.length,0);
});
test('A valid question returns only the answer and keeps provider credentials on the server', async () => {
    const r = await ask({message:'What do you design?'});
    assert.equal(r.status,200);
    assert.deepEqual(await r.json(),{reply:'Welcome.'});
    assert.equal(sent.length,1);
    assert.equal(sent[0].headers.Authorization, 'Bearer ' + demoKey);
    assert.equal(sent[0].payload.max_output_tokens,400);
});
test('Only the most recent eight visitor and assistant messages are sent for context', async () => {
    const history=Array.from({length:10},(_,i)=>({role:i%2?'assistant':'user',content:String(i)}));
    const r = await ask({message:'Thanks', history});
    assert.equal(r.status,200);
    assert.deepEqual(sent[0].payload.input.slice(0,-1),history.slice(-8));
});

test('The browser uses the rate-limited function path', () => {
    assert.equal(chat.config.path,new URL(local).pathname);
    assert.ok(browser.includes('const API_URL = "' + chat.config.path + '"'));
    assert.deepEqual(chat.config.rateLimit, {
        windowSize:60, windowLimit:12, aggregateBy:['ip','domain']
    });
});
test('Static response headers are included in the Netlify configuration', () => {
    const config = source('netlify.toml');
    for(const setting of ['[[headers]]','X-Content-Type-Options = "nosniff"',
        'X-Frame-Options = "DENY"', "frame-ancestors 'none'", "object-src 'none'",
        'Referrer-Policy = "strict-origin-when-cross-origin"', 'Permissions-Policy']) {
        assert.ok(config.includes(setting),setting);
    }
});
test('Homepage policy retains local scripts and the existing EmailJS integration', () => {
    const html = source('index.html');
    const policy = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/)[1];
    assert.ok(policy.includes("script-src 'self' https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"));
    assert.ok(policy.includes("connect-src 'self' https://api.emailjs.com"));
    assert.ok(!policy.includes("'unsafe-inline'"));
    assert.ok(!policy.includes("'unsafe-eval'"));
    assert.ok(html.indexOf(policy)<html.indexOf('<script'));
});
test('The chat response has private caching and content handling rules',async()=>{
    for (const message of ['Hello','']) {
        const r=await ask({message});
        assert.equal(r.headers.get('cache-control'),'no-store');
        assert.equal(r.headers.get('x-content-type-options'),'nosniff');
        assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);
    }
});
test('The handler accepts JSON only and checks browser fetch metadata', async()=>{
    assert.equal((await ask({message:'Hello'},{'Content-Type':'text/plain'})).status,415);
    assert.equal((await ask({message:'Hello'},{'Sec-Fetch-Site':'cross-site'})).status,403);
    assert.equal(sent.length,0);
    assert.equal((await ask({message:'Hello'},{'Content-Type':'application/json; charset=utf-8','Sec-Fetch-Site':'same-origin'})).status,200);
});
test('Invalid JSON and incorrect history types get a 400 response',async()=>{
    const r=await chat.default(new Request(local,{method:'POST',headers:{'Content-Type':'application/json'},body:'{'}));
    assert.equal(r.status,400);
    assert.equal((await ask({message:'Hello',history:42})).status,400);
    assert.equal(sent.length,0);
});
test('Body size is bounded even without a declared length', async()=>{
    assert.equal((await ask({message:'Hello',history:[{role:'user',content:'a'.repeat(65536)}]})).status,413);
    assert.equal(sent.length,0);
});
test('History keeps only permitted roles and bounded plain text',async()=>{
    const history = [null,{role:'other',content:'example'}, {role:'user',content:'notes',ignored:'extra'}, {role:'assistant',content:'a'.repeat(2100)}];
    assert.equal((await ask({message:'Hello',history})).status,200);
    assert.deepEqual(sent[0].payload.input,[
        {role:'user',content:'notes'}, {role:'assistant',content:'a'.repeat(2000)}, {role:'user',content:'Hello'}
    ]);
    assert.equal(sent[0].payload.store,false);
});
test('Upstream errors and timeouts do not disclose request or provider details', async()=>{
    const messages=[];
    const oldWarn=console.warn,oldError=console.error;
    console.warn=console.error=(...args)=>messages.push(args);
    try{
        globalThis.fetch=async()=>Response.json({error:'private-test-detail'},{status:502});
        const r=await ask({message:'private-test-question'});
        assert.equal(r.status,502);
        globalThis.fetch=async()=>{throw new DOMException('private-test-detail','TimeoutError')};
        const timeout=await ask({message:'private-test-question'});
        assert.equal(timeout.status,504);
        assert.doesNotMatch([await r.text(),await timeout.text(),JSON.stringify(messages)].join(' '), /private-test|local-test-only/);
    }finally{
        console.warn=oldWarn;console.error=oldError;
    }
});
