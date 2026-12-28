// Local regression checks only. No Google or EmailJS requests are made.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const js = readFileSync(new URL("../script.js", import.meta.url), "utf8");
const helper = js.slice(js.indexOf("function createDGContactGuard()"));

function fixture({key="example-public-site-key", width=360, blocked=false, storage=true}={}) {
    const elements = {};
    const document = {
        getElementById(id) {
            assert.ok(html.includes('id="' + id + '"'), id);
            return elements[id] ??= {
                hidden:true, value:"", textContent:"", clientWidth:width,
                dataset:{sitekey:key}, scrollIntoView() {}
            };
        },
        createElement() { return { remove() {} }; },
        head:{ append(script) { document.loader = script; } }
    };
    const state = { time:100000, resets:0 };
    const window = {};
    const sandbox = {
        window, document,
        Date:{now:()=>state.time},
        setTimeout(fn) { state.timeout=fn; return 1; },
        clearTimeout() { state.timeout=null; }
    };
    if (storage) sandbox.sessionStorage = {
        setItem(k,v){state.saved=v;},getItem(){return state.saved;}
    };
    const create = vm.runInNewContext(helper+"\ncreateDGContactGuard",sandbox);
    const guard = create();
    function ready() {
        window.grecaptcha = {
            render(_el,opts) { state.opts=opts; return 0; },
            reset(id) { assert.equal(id,0); state.resets++; }
        };
        window.dgCaptchaReady();
    }
    if (key && !blocked) ready();
    return {guard,state,document,elements,ready};
}

test("The CSP permits the intended reCAPTCHA origins and keeps script restrictions",()=>{
    const policy = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/)[1];
    assert.match(policy,/script-src [^;]*https:\/\/www.google.com\/recaptcha\/ https:\/\/www.gstatic.com\/recaptcha\//);
    assert.match(policy,/frame-src https:\/\/www.google.com\/recaptcha\/ https:\/\/recaptcha.google.com\/recaptcha\//);
    assert.match(policy,/connect-src 'self' https:\/\/api.emailjs.com https:\/\/www.google.com\/recaptcha\//);
    assert.doesNotMatch(policy,/unsafe-inline|unsafe-eval/);
});
test("All four modes use the same checked payload before sending",()=>{
    for(const mode of ['message','quote','meeting','feedback'])assert.ok(html.includes('data-dg-mode="'+mode+'"'));
    const submit=js.slice(js.indexOf('const guard = createDGContactGuard();'));
    assert.match(submit,/guard\.check\(payload\)[\s\S]*?if \(warning\)[\s\S]*?return;[\s\S]*?await sendPortfolioEnquiry\(payload\)/);
    assert.match(submit,/finally\s*\{[^}]*guard\.reset\(\)/);
});
test("Before registration no widget is requested and the spam field is active",()=>{
    const {guard,document,elements}=fixture({key:""});
    const payload={};
    assert.equal(guard.check(payload),"");
    assert.equal(document.loader,undefined);
    assert.deepEqual(payload,{});
    elements["dg-contact-extra"].value="sample";
    assert.ok(guard.check(payload));
});
test("The widget adapts to the form width and requires a response",()=>{
    const {guard,state}=fixture();
    assert.equal(state.opts.size,"normal");
    assert.equal(state.opts.theme,"dark");
    assert.equal(fixture({width:280}).state.opts.size,"compact");
    assert.ok(guard.check({}));
    const payload={};
    state.opts.callback("local-example");
    assert.equal(guard.check(payload),"");
    assert.equal(payload["g-recaptcha-response"],"local-example");
});
test("Expired and previously used responses cannot be reused by the form",()=>{
    const {guard,state}=fixture();
    state.opts.callback("local-example");
    state.opts["expired-callback"]();
    assert.match(guard.check({}),/expired/);
    state.opts.callback("another-example");
    guard.reset();
    assert.equal(state.resets,1);
    assert.ok(guard.check({}));
});
test("Successful sends start a 30-second per-tab cooldown, even without storage",()=>{
    for (const storage of [true,false]) {
        const {guard,state}=fixture({key:"",storage});
        guard.sent();
        assert.match(guard.check({}),/30 seconds/);
        state.time+=30000;
        assert.equal(guard.check({}),"");
    }
});
test("Loader failure, timeout and retry preserve the verification requirement",()=>{
    const {guard,state,document,elements,ready}=fixture({blocked:true});
    assert.ok(guard.check({}));
    document.loader.onerror();
    assert.match(guard.check({}),/unavailable/);
    elements['dg-captcha-retry'].onclick();
    state.timeout();
    assert.match(guard.check({}),/unavailable/);
    elements['dg-captcha-retry'].onclick();
    ready();
    state.opts.callback("local-example");
    assert.equal(guard.check({}),"");
    state.opts["error-callback"]();
    assert.ok(guard.check({}));
});

// Local EmailJS transport tests. No mail is sent.
function transportFixture(reply) {
    const calls = [];
    let timer, delay;
    const context = {
        DG_EMAIL_PUBLIC_KEY: "example-public-key",
        AbortController,
        setTimeout(fn, ms) { timer = fn; delay = ms; return 1; },
        clearTimeout() { timer = null; },
        fetch(url, init) { calls.push({url, init}); return reply(init.signal); }
    };
    const start = js.indexOf("async function sendPortfolioEnquiry(");
    const end = js.indexOf('document.addEventListener("DOMContentLoaded", initPortfolioEnquiries)',start);
    assert.ok(start >= 0 && end > start);
    const send = vm.runInNewContext(js.slice(start,end)+"\nsendPortfolioEnquiry", context);
    return {send, calls, expire() { assert.equal(delay,20000); timer(); }, cleared:()=>timer === null};
}

test("A delayed request is cancelled after 20 seconds without an automatic retry",async()=>{
    const f=transportFixture(signal=>new Promise((resolve,reject)=>{
        signal.addEventListener("abort",()=>reject(new Error("aborted")));
    }));
    const pending=f.send({message:"example"});
    f.expire();
    await assert.rejects(pending,/20 seconds/);
    assert.equal(f.calls.length,1);
    assert.ok(f.calls[0].init.signal.aborted);
    assert.ok(f.cleared());
});
test("Successful sending passes the CAPTCHA and form fields to EmailJS once",async()=>{
    const f=transportFixture(async()=>new Response("OK"));
    const payload={name:"Example",email:"x@example.org",message:"Test","g-recaptcha-response":"local-example"};
    await f.send(payload);
    assert.equal(f.calls.length,1);
    assert.equal(f.calls[0].url,"https://api.emailjs.com/api/v1.0/email/send");
    assert.equal(f.calls[0].init.method,"POST");
    assert.deepEqual(JSON.parse(f.calls[0].init.body),{
        user_id:"example-public-key",service_id:"service_xe8s6dd",template_id:"template_b8neoeq",template_params:payload
    });
    assert.ok(f.cleared());
});
test("Browser failures are distinct from server rejections and error details stay private",async()=>{
    const failed=transportFixture(async()=>{throw new Error("internal test data");});
    await assert.rejects(failed.send({}),/connection or browser settings/);
    for (const [status,reason,pattern] of [[400,"CAPTCHA","CAPTCHA"],[403,"origin","website address"],[429,"","Too many"],[422,"recipient","recipient"],[503,"","server error"]]) {
        const f=transportFixture(async()=>new Response(reason+" internal test data",{status}));
        await assert.rejects(f.send({}),e=>e.contactStatus===status&&e.message.includes(pattern)&&!e.message.includes("internal test data"));
        assert.equal(f.calls.length,1);
        assert.ok(f.cleared());
    }
});
