import {test} from 'node:test';
import {createPreferences} from '../ai-preferences.mjs';
function runChecks(){
 const bag=new Map(),storage={getItem:k=>bag.get(k)||null,setItem:(k,v)=>bag.set(k,v),removeItem:k=>bag.delete(k)};
 let a=createPreferences(storage);const mk=(provider,retention,enteredKey,makeDefault=true,allowDevice=false)=>({provider,retention,enteredKey,model:'test-model',makeDefault,allowDevice});
 const results=[];
 function check(name,condition){if(!condition)throw Error(name);results.push(name);}
 check('fresh default once',a.mode('gemini')==='once'&&a.read().defaultProvider==='none');
 a.save(mk('gemini','once','dummy-once'));check('once not persisted',!JSON.stringify([...bag]).includes('dummy-once')&&!a.key('gemini'));
 a.save(mk('gemini','session','dummy-session'));check('session retained',a.key('gemini')==='dummy-session');
 check('session not in local storage',!JSON.stringify([...bag]).includes('dummy-session'));
 check('new window loses session',createPreferences(storage).mode('gemini')==='once');
 let denied=false;try{a.save(mk('gemini','device','dummy-device'));}catch(e){denied=e.message==='consent';}
 check('device requires consent',denied&&a.key('gemini')==='dummy-session');
 a.save(mk('gemini','device','dummy-device',true,true));a=createPreferences(storage);
 check('device survives reload',a.key('gemini')==='dummy-device'&&a.mode('gemini')==='device');
 check('default and model restored',a.read().defaultProvider==='gemini'&&a.read().models.gemini==='test-model');
 check('no cross-provider key',a.key('openai')===''&&a.key('claude')==='');
 a.save(mk('openai','device','dummy-other',false,true));check('independent provider keys',a.key('gemini')==='dummy-device'&&a.key('openai')==='dummy-other');
 a.save(mk('gemini','session',''));check('downgrade removes disk key',a.key('gemini')==='dummy-device'&&!JSON.stringify([...bag]).includes('dummy-device'));
 a.save(mk('gemini','once',''));check('one request removes session',a.key('gemini')==='');
 a.disconnect('openai');check('disconnect removes saved key',!a.key('openai')&&!JSON.stringify([...bag]).includes('dummy-other'));
 a.save(mk('claude','device','dummy-all',true,true));a.clear();check('clear all removes settings',bag.size===0&&a.read().defaultProvider==='none'&&!a.key('claude'));
 const bad=createPreferences({getItem(){throw Error('blocked');}});let blocked=false;try{bad.read();}catch{blocked=true;}check('blocked storage surfaced',blocked);
 return results;
}
test('AI retention modes, provider isolation and deletion',()=>runChecks());
