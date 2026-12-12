import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validate,requestData,output,browserOptions,httpDiagnostic,completionDiagnostic} from '../ai-core.mjs';
function cases(){
 const source="2027-01-16 14:00–18:00. https://example.com/event info@example.com UTC";
 const checks=[
 ["valid fields",()=>validate({fields:{title:"Meeting",startDate:"2027-01-16",startTime:"14:00",url:"https://example.com/event",organizer:"info@example.com",zone:"UTC"},warnings:[]},source).fields.startTime==="14:00"],
 ["invalid calendar date",()=>!("startDate" in validate({fields:{startDate:"2027-02-29"},warnings:[]},source).fields)],
 ["missing fields stay missing",()=>Object.keys(validate({fields:{title:null},warnings:["Missing date"]},source).fields).length===0],
 ["invalid URL rejected",()=>!("url" in validate({fields:{url:"javascript:alert(1)"},warnings:[]},source).fields)],
 ["invented URL rejected",()=>!("url" in validate({fields:{url:"https://example.com/other"},warnings:[]},source).fields)],
 ["invented email rejected",()=>!("organizer" in validate({fields:{organizer:"other@example.com"},warnings:[]},source).fields)],
 ["invented zone rejected",()=>!("zone" in validate({fields:{zone:"Europe/Vilnius"},warnings:[]},source).fields)],
 ["invalid end rejected",()=>!("endTime" in validate({fields:{startTime:"14:00",endTime:"13:00"},warnings:[]},source).fields)],
 ["negative duration rejected",()=>!("durationMinutes" in validate({fields:{durationMinutes:-1},warnings:[]},source).fields)],
 ["all day conflict flagged",()=>!("allDay" in validate({fields:{allDay:true,startTime:"14:00"},warnings:[]},source).fields)],
 ["OpenAI uses user key",()=>requestData("openai","gpt-4.1-mini","user-key",source,"lt").headers.Authorization==="Bearer user-key"],
 ["Gemini key not in URL",()=>!requestData("gemini","gemini-2.5-flash","user-key",source,"lt").url.includes("user-key")],
 ["Claude uses personal key",()=>requestData("claude","test-model","user-key",source,"en").headers["x-api-key"]==="user-key"],
 ["local request no key",()=>!JSON.stringify(requestData("local","test-model","user-key",source,"en")).includes("user-key")],
 ["reject traversal model",()=>{try{requestData("gemini","../bad","x",source,"lt");return false;}catch{return true;}}],
 ["reject incomplete response",()=>{try{output("openai",{choices:[{finish_reason:"length"}]});return false;}catch{return true;}}],
 ["reject malformed JSON",()=>{try{validate("not JSON",source);return false;}catch{return true;}}],
 ["reject unsupported provider",()=>{try{requestData("unknown","model","x",source,"lt");return false;}catch{return true;}}]
 ];
 return checks;
}
for(const [name,check] of cases())test(name,()=>assert.ok(check()));

test("browser direct fixed provider origin and omitted credentials",()=>{const p=requestData("openai","gpt-4.1-mini","test","source","en");const o=browserOptions("openai",p);assert.equal(o.credentials,"omit");assert.equal(o.redirect,"error");assert.equal(o.cache,"no-store");assert.equal(o.headers.Authorization,"Bearer test");assert.throws(()=>browserOptions("openai",{...p,url:"https://example.com/"}));});
test("Anthropic direct browser opt-in",()=>{const p=requestData("claude","test-model","test","source","en");assert.equal(browserOptions("claude",p).headers["anthropic-dangerous-direct-browser-access"],"true");});
test("Gemini key remains header only",()=>{const p=requestData("gemini","gemini-2.5-flash","test-key","source","en");assert.equal(browserOptions("gemini",p).headers["x-goog-api-key"],"test-key");assert.ok(!p.url.includes("test-key"));});

test("quota and rate errors separated",()=>{assert.equal(httpDiagnostic(429,{error:{code:"insufficient_quota"}}),"quota");assert.equal(httpDiagnostic(429,{error:{code:"rate_limit_exceeded"}}),"rate");assert.equal(httpDiagnostic(429,{}),"limit");});
test("HTTP errors never echo raw message",()=>{assert.equal(httpDiagnostic(400,{error:{message:"secret"}}),"bad_request");assert.equal(httpDiagnostic(404,null),"model_not_found");assert.equal(httpDiagnostic(503,null),"provider_server");});
test("finish reason classified",()=>{assert.equal(completionDiagnostic("gemini",{candidates:[{finishReason:"MAX_TOKENS"}]}),"truncated");assert.equal(completionDiagnostic("gemini",{promptFeedback:{blockReason:"SAFETY"}}),"blocked");assert.equal(completionDiagnostic("openai",{choices:[{finish_reason:"length"}]}),"truncated");});

test("OpenRouter auto request uses structured output",()=>{const p=requestData("router","openrouter/auto","test","source","en");assert.equal(p.url,"https://openrouter.ai/api/v1/chat/completions");assert.equal(p.body.model,"openrouter/auto");assert.equal(p.body.provider.require_parameters,true);assert.equal(browserOptions("router",p).credentials,"omit");});
test("OpenRouter completion and credits",()=>{assert.equal(output("router",{choices:[{finish_reason:"stop",message:{content:"{}"}}]}),"{}");assert.equal(httpDiagnostic(402,{}),"quota");});
