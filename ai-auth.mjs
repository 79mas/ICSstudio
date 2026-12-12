// OpenRouter PKCE: no client secret and no persistent API key.
const base64url=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const random=()=>base64url(crypto.getRandomValues(new Uint8Array(32)));
export function authURL(callback,state,challenge){
 const cb=new URL(callback);cb.searchParams.set('state',state);
 const url=new URL('https://openrouter.ai/auth');
 url.searchParams.set('callback_url',cb.href);
 url.searchParams.set('code_challenge',challenge);
 url.searchParams.set('code_challenge_method','S256');
 return url.href;
}
export async function beginAuth(callback,popup){
 const verifier=random(),state=random();
 const challenge=base64url(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
 popup.location.href=authURL(callback,state,challenge);
 return {verifier,state,popup,expires:Date.now()+10*60*1000};
}
export function acceptsMessage(event,pending,origin){
 return !!pending&&Date.now()<pending.expires&&event.origin===origin&&event.source===pending.popup&&event.data?.type==='ics-openrouter'&&event.data.state===pending.state&&typeof event.data.code==='string'&&event.data.code.length>0&&event.data.code.length<2048;
}
export async function exchange(code,pending){
 if(!pending||Date.now()>=pending.expires||typeof code!=='string'||!code.trim()||code.length>2048)throw Error('expired');
 const r=await fetch('https://openrouter.ai/api/v1/auth/keys',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:code.trim(),code_verifier:pending.verifier,code_challenge_method:'S256'}),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('auth_'+r.status);
 const data=await r.json();if(typeof data.key!=='string'||!data.key||data.key.length>1024)throw Error('auth_response');return data.key;
}
export const browserLanguageOptions={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
export async function browserAvailable(){
 const api=globalThis.LanguageModel;if(!api?.availability||!api?.create)return 'unavailable';
 try{return await api.availability(browserLanguageOptions);}catch{return 'unavailable';}
}
