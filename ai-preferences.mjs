/* Optional device-local credentials. Device keys are plaintext in origin storage; no security by obscurity. */
export function createPreferences(storage){
 const namespace='ICSstudio.ai.preferences.v1';
 const manual=['gemini','openai','claude'];
 const validProviders=['none','browser','router','local',...manual];
 const memory=Object.create(null);
 function read(){
  const raw=storage.getItem(namespace);
  if(!raw)return {defaultProvider:'none',models:{},keys:{}};
  const v=JSON.parse(raw);
  if(!v||typeof v!=='object'||Array.isArray(v))throw Error('storage');
  const models={},keys={};
  for(const p of [...manual,'local'])if(typeof v.models?.[p]==='string'&&v.models[p].length<=120)models[p]=v.models[p];
  for(const p of manual)if(typeof v.keys?.[p]==='string'&&v.keys[p].length<=512&&v.keys[p].trim())keys[p]=v.keys[p];
  return {defaultProvider:validProviders.includes(v.defaultProvider)?v.defaultProvider:'none',models,keys};
 }
 function write(v){storage.setItem(namespace,JSON.stringify(v));}
 function mode(p){if(!manual.includes(p))return 'once';if(memory[p])return 'session';return read().keys[p]?'device':'once';}
 function key(p,m=mode(p)){
  if(!manual.includes(p))return '';
  return m==='session'?(memory[p]||''):m==='device'?(read().keys[p]||''):'';
 }
 function save({provider,model,retention,enteredKey,makeDefault,allowDevice=false}){
  if(!validProviders.includes(provider)||!['once','session','device'].includes(retention))throw Error('settings');
  const v=read();
  if(manual.includes(provider)){
   if(retention==='device'&&!allowDevice)throw Error('consent');
   if(typeof enteredKey!=='string'||enteredKey.length>512||/[\r\n]/.test(enteredKey))throw Error('key');
   const value=enteredKey.trim()||key(provider);
   if(retention!=='once'&&!value)throw Error('key');
   delete v.keys[provider];
   if(retention==='device')v.keys[provider]=value;
   if(typeof model==='string'&&model.length<=120)v.models[provider]=model;
   if(makeDefault)v.defaultProvider=provider;else if(v.defaultProvider===provider)v.defaultProvider='none';
   write(v);
   delete memory[provider];
   if(retention==='session')memory[provider]=value;
  }else{
   if(provider==='local'&&typeof model==='string'&&model.length<=120)v.models.local=model;
   if(makeDefault)v.defaultProvider=provider;else if(v.defaultProvider===provider)v.defaultProvider='none';
   write(v);
  }
  return {retention:mode(provider),defaultProvider:v.defaultProvider};
 }
 function disconnect(provider){const v=read();if(manual.includes(provider))delete v.keys[provider];if(v.defaultProvider===provider)v.defaultProvider='none';write(v);delete memory[provider];}
 function clear(){storage.removeItem(namespace);for(const p of manual)delete memory[p];}
 return {read,mode,key,save,disconnect,clear};
}
