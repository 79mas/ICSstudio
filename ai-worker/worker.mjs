import {MAX_SOURCE,requestData,output,validate} from '../ai-core.mjs';
export default {async fetch(req,env){
 const origin=req.headers.get('Origin');
 const allowed=(env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean);
 const cors=origin&&allowed.includes(origin)?{'Access-Control-Allow-Origin':origin,'Vary':'Origin'}:{};
 const res=(status,body)=>new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json','Cache-Control':'no-store'}});
 if(!origin||!allowed.includes(origin))return res(403,{error:'origin'});
 if(new URL(req.url).pathname!=='/analyze')return res(404,{error:'path'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'}});
 if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return res(405,{error:'method'});
 // CORS is not authentication. Set an edge rate limit before public deployment.
 try{
 if(!req.body)return res(400,{error:'input'});
 const reader=req.body.getReader();let size=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>140000){await reader.cancel();return res(413,{error:'large'});}chunks.push(value);}const buf=new Uint8Array(size);let offset=0;for(const c of chunks){buf.set(c,offset);offset+=c.length;}
 let input;try{input=JSON.parse(new TextDecoder().decode(buf));}catch{return res(400,{error:'input'});}
 const {provider,model,key,source,lang}=input||{};
 if(!['openai','gemini','claude'].includes(provider)||typeof model!=='string'||typeof key!=='string'||!key.trim()||key.length>512||/[\r\n]/.test(key)||typeof source!=='string'||!source.trim()||source.length>MAX_SOURCE)return res(400,{error:'input'});
 let p;try{p=requestData(provider,model,key,source,lang);}catch{return res(400,{error:'model'});}
 const r=await fetch(p.url,{method:'POST',headers:{'Content-Type':'application/json',...p.headers},body:JSON.stringify(p.body),redirect:'error',signal:AbortSignal.timeout(45000)});
 if(!r.ok)return res([401,403,429].includes(r.status)?r.status:502,{error:'provider_'+r.status});
 return res(200,validate(output(provider,await r.json()),source));
 }catch{return res(502,{error:'analysis_failed'});}
}};
