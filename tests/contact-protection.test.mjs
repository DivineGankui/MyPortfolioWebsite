// Local regression checks only. No Google or EmailJS requests are made.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const js = readFileSync(new URL("../script.js", import.meta.url), "utf8");

test("The homepage submits without a challenge or a client-side countdown", () => {
    assert.doesNotMatch(html + js + readFileSync(new URL("../style.css", import.meta.url), "utf8"),
        /recaptcha|dg-captcha|data-sitekey|dgContactSentAt|createDGContactGuard/i);
    assert.match(html, /connect-src 'self' https:\/\/api\.emailjs\.com/);
});

test("All four enquiry types retain validation and duplicate-click protection", () => {
    for (const mode of ["message", "quote", "meeting", "feedback"]) {
        assert.ok(html.includes('data-dg-mode="' + mode + '"'));
    }
    const handler = js.slice(js.indexOf("function initPortfolioEnquiries()"));
    assert.ok(handler.includes("if (busy || !validate()) return;"));
    assert.match(handler, /busy = true;[\s\S]*await sendPortfolioEnquiry\(payload\);[\s\S]*finally[\s\S]*busy = false;/);
    assert.ok(handler.includes('if (value("dg-contact-extra"))'));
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
test("Successful sending passes the three form fields to EmailJS once",async()=>{
    const f=transportFixture(async()=>new Response("OK"));
    const payload={name:"Example",email:"x@example.org",message:"Test"};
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
    for (const [status,reason,pattern] of [[403,"origin","website address"],[429,"","Too many"],[422,"recipient","recipient"],[503,"","server error"]]) {
        const f=transportFixture(async()=>new Response(reason+" internal test data",{status}));
        await assert.rejects(f.send({}),e=>e.contactStatus===status&&e.message.includes(pattern)&&!e.message.includes("internal test data"));
        assert.equal(f.calls.length,1);
        assert.ok(f.cleared());
    }
});
