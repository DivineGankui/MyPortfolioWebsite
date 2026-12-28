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
    assert.match(submit,/guard\.check\(payload\)[\s\S]*?if \(warning\)[\s\S]*?return;[\s\S]*?await emailjs\.send\([^)]*payload\)/);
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
