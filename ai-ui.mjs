import {MAX_SOURCE,requestData,output,validate,browserOptions,httpDiagnostic,completionDiagnostic,prompt,schema,urlRequest,urlResult} from './ai-core.mjs?v=2.4';
import {beginAuth,acceptsMessage,exchange,browserAvailable,browserLanguageOptions} from './ai-auth.mjs?v=2.2-experimental';
import {createPreferences} from './ai-preferences.mjs?v=2.2.2';
const by=id=>document.getElementById(id);
function init(){
 const source=by('sourceText');if(!source||by('ai-panel'))return;
 const panel=document.createElement('div');panel.id='ai-panel';panel.className='ics-ai';
 panel.innerHTML='<p class="hint" data-ai-lt="Pasirinkite analizės būdą." data-ai-en="Choose an analysis method."></p>'+
 '<p data-ai-lt="Naudokite savo AI paskyrą ir kreditus. Analizuojamas tik aukščiau pateiktas tekstas; Google kontaktai ir kalendorius automatiškai nesiunčiami." data-ai-en="Use your own AI account and credits. Only the source text above is analyzed; Google contacts and calendar are not sent automatically."></p>'+
 '<label for="ai-provider" data-ai-lt="AI tiekėjas" data-ai-en="AI provider"></label><select id="ai-provider"><option value="none" data-ai-lt="Be AI" data-ai-en="Without AI"></option><option value="browser" data-ai-lt="Naršyklės AI · be paskyros" data-ai-en="Browser AI · no account"></option><option value="router">OpenRouter</option><option value="advanced" data-ai-lt="Išplėstiniai nustatymai" data-ai-en="Advanced settings"></option></select><div id="ai-advanced" hidden><label for="ai-advanced-provider" data-ai-lt="Rankinis AI tiekėjas" data-ai-en="Manual AI provider"></label><select id="ai-advanced-provider"><option value="gemini">Google Gemini API</option><option value="openai">OpenAI API</option><option value="claude">Anthropic Claude API</option><option value="local">Ollama (localhost)</option><option value="chatgpt" disabled data-ai-lt="ChatGPT planas – reikia OpenAI leidimo" data-ai-en="ChatGPT plan – OpenAI approval required"></option></select></div>'+
 '<div id="ai-browser" hidden><p data-ai-lt="Vietinė analizė, be paskyros ir kreditų. Reikia suderinamo įrenginio bei naršyklės; modelis gali būti atsisiunčiamas. Lietuvių kalba oficialiai nepalaikoma, rezultatus tikrinkite ypač atidžiai." data-ai-en="Local analysis without account or credits. Requires a compatible device and browser; the model may need downloading. Lithuanian is not officially supported; review results carefully."></p><button type="button" id="ai-browser-check" class="subbutton" data-ai-lt="Patikrinti prieinamumą" data-ai-en="Check availability"></button></div><div id="ai-router" hidden><p data-ai-lt="Prisijunkite prie OpenRouter ir naudokite savo kreditus. Modelis parenkamas automatiškai; užklausa gali kainuoti. Raktas laikomas tik atvertame lange. Atjungus jį galima atšaukti OpenRouter paskyroje." data-ai-en="Sign in to OpenRouter and use your own credits. The model is selected automatically; requests may cost money. The key stays in this open window only. Revoke it in OpenRouter after disconnecting."></p><button type="button" class="subbutton" id="ai-router-login" data-ai-lt="Prisijungti prie OpenRouter" data-ai-en="Sign in with OpenRouter"></button> <a href="https://openrouter.ai/settings/keys" target="_blank" rel="noopener noreferrer" data-ai-lt="Valdyti raktus" data-ai-en="Manage keys"></a><div id="ai-router-codebox" hidden><label for="ai-router-code" data-ai-lt="Vienkartinis kodas (tik jei automatinis grįžimas neveikia)" data-ai-en="One-time code (only if automatic return fails)"></label><input id="ai-router-code" autocomplete="off" maxlength="2048"><button type="button" id="ai-router-exchange" class="subbutton" data-ai-lt="Patvirtinti kodą" data-ai-en="Confirm code"></button></div><p id="ai-router-state" role="status"></p></div><div id="ai-options" hidden><div id="ai-modelrow"><label for="ai-model" data-ai-lt="Modelio ID (pagal tiekėją)" data-ai-en="Model ID (from your provider)"></label><input id="ai-model" autocomplete="off" maxlength="120" spellcheck="false"></div><div id="ai-keyrow"><label for="ai-key" data-ai-lt="Asmeninis bandomasis API raktas" data-ai-en="Personal test API key"></label><input id="ai-key" type="password" autocomplete="off" maxlength="512" spellcheck="false"><p data-ai-lt="EKSPERIMENTINĖ FUNKCIJA. Raktas ir tekstas siunčiami tiesiogiai pasirinktam AI tiekėjui. Naršyklėje raktą gali perimti kiti scenarijai ar plėtiniai. Naudokite tik atskirą ribotų teisių ir kvotų bandomąjį raktą, be konfidencialių duomenų. Po bandymo raktą atšaukite. Pagal nutylėjimą raktas neišsaugomas. Nuolatinis režimas saugo raktą nešifruotą naršyklėje; naudokite tik patikimame asmeniniame įrenginyje." data-ai-en="EXPERIMENTAL. The key and text go directly to the chosen AI provider. Browser scripts or extensions may capture the key. Use only a separate test key with restricted permissions and quotas, without confidential data. Revoke the key after testing. By default the key is not saved. Device mode stores it unencrypted in browser storage; use only a trusted personal device."></p></div>'+
 '<div id="ai-retentionrow" hidden><label for="ai-retention" data-ai-lt="Autorizacijos galiojimas" data-ai-en="Authorization duration"></label><select id="ai-retention"><option value="once" data-ai-lt="Vienai užklausai" data-ai-en="One request"></option><option value="session" data-ai-lt="Iki programos uždarymo (ar perkrovimo)" data-ai-en="Until app closes (or reloads)"></option><option value="device" data-ai-lt="Prisiminti šiame įrenginyje" data-ai-en="Remember on this device"></option></select><p class="notice" id="ai-device-warning" hidden data-ai-lt="Raktas bus saugomas NEŠIFRUOTAS vietinėje naršyklės saugykloje. Kiti tos pačios svetainės scenarijai ir plėtiniai gali jį pasiekti. Nenaudokite bendrame įrenginyje. Išsaugokite tik ribotų teisių ir kvotų raktą." data-ai-en="The key will be stored UNENCRYPTED in local browser storage. Same-origin scripts and extensions may access it. Do not use shared devices. Save only a restricted test key."></p><p id="ai-key-state" class="hint" role="status"></p></div><div id="ai-localrow" hidden><label for="ai-localurl" data-ai-lt="Vietinio Ollama serverio adresas" data-ai-en="Local Ollama server URL"></label><input id="ai-localurl" value="http://localhost:11434" autocomplete="off"><p data-ai-lt="Užklausa siunčiama tiesiogiai; reikia leisti svetainės origin Ollama nustatymuose." data-ai-en="Requests go directly to Ollama; allow the site origin in Ollama settings."></p></div>'+
 '<div id="ai-preference-controls"><label class="check"><input type="checkbox" id="ai-default"><span data-ai-lt="Naudoti kaip numatytąjį AI" data-ai-en="Use as default AI"></span></label><button type="button" id="ai-save-settings" class="subbutton" data-ai-lt="Išsaugoti AI nustatymus" data-ai-en="Save AI settings"></button></div><button class="subbutton" type="button" id="ai-run" data-ai-lt="Analizuoti su AI" data-ai-en="Analyze with AI"></button> <button class="subbutton" type="button" id="ai-clear" data-ai-lt="Atjungti AI" data-ai-en="Disconnect AI"></button></div><button type="button" id="ai-forget-all" class="subbutton" data-ai-lt="Ištrinti visus išsaugotus AI duomenis" data-ai-en="Clear all saved AI data"></button><p id="ai-settings-status" class="hint" role="status"></p>'+
 '<p id="ai-status" role="status" aria-live="polite"></p><div id="ai-review" hidden><p data-ai-lt="Patikrinkite pasiūlymus pagal originalų tekstą. Pažymėti laukai pakeis formą. Jei data, laikas ar pabaiga nepateikti, patikrinkite likusias reikšmes. AI nesiunčia kvietimų." data-ai-en="Check proposals against the source. Selected fields replace form values. If dates, times or the end are missing, check values left in the form. AI never sends invitations."></p><div id="ai-warnings"></div><div id="ai-fields"></div><button type="button" class="subbutton" id="ai-apply" data-ai-lt="Perkelti pažymėtus laukus" data-ai-en="Apply selected fields"></button></div>';
 by('aiSettingsMount').append(panel);
 by('aiRunMount').append(by('ai-run'));
 by('aiAnalysisMount').append(by('ai-status'),by('ai-review'));
 by('ai-run').classList.add('ai-primary');
 let result=null,snapshot='',generation=0,controller=null,routerKey='',pending=null,authBusy=false,authEpoch=0;
 // Access localStorage lazily: blocked storage must not break ordinary analysis.
 const preferences=createPreferences({getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v),removeItem:k=>window.localStorage.removeItem(k)});
 const manualKeyProviders=['gemini','openai','claude'];
 const safeRead=()=>{try{return preferences.read();}catch{return {defaultProvider:'none',models:{},keys:{}};}};
 const savedMode=p=>{try{return preferences.mode(p);}catch{return 'once';}};
 const savedKey=(p,m)=>{try{return preferences.key(p,m);}catch{return '';}};
 const selected=()=>by('ai-provider').value==='advanced'?by('ai-advanced-provider').value:by('ai-provider').value;
 const lt=()=>document.documentElement.lang!=='en',tr=(a,b)=>lt()?a:b;
 const status=(a,b)=>{by('ai-status').textContent=tr(a,b);};
 const names={title:['Pavadinimas','Title'],description:['Aprašymas','Description'],location:['Vieta','Location'],url:['Įvykio nuoroda','Event URL'],startDate:['Pradžios data','Start date'],endDate:['Pabaigos data','End date'],startTime:['Pradžios laikas','Start time'],endTime:['Pabaigos laikas','End time'],zone:['Laiko juosta','Time zone'],organizer:['Organizatoriaus el. paštas','Organizer email'],allDay:['Visą dieną','All day'],durationMinutes:['Trukmė (min.)','Duration (min)']};
 const defaults={gemini:'gemini-3.5-flash-lite',openai:'gpt-4.1-mini',claude:'',local:''};
 function settingsStatus(a,b){by('ai-settings-status').textContent=tr(a,b);}
 function updateMobileState(){const p=selected(),manual=manualKeyProviders.includes(p);panel.dataset.mobileProvider=p;panel.dataset.mobileReady=String(p==='router'?!!routerKey:manual?!!(by('ai-key').value.trim()||savedKey(p,by('ai-retention').value)):p==='local'?!!by('ai-model').value.trim():false);}
 function showRetention(){
  const p=selected(),mode=by('ai-retention').value;
  by('ai-device-warning').hidden=mode!=='device';
  const stored=savedMode(p),has=!!savedKey(p,stored);
  by('ai-key-state').textContent=has?tr(stored==='device'?'Raktas išsaugotas šiame įrenginyje.':'Raktas išsaugotas šiai sesijai.',stored==='device'?'Key saved on this device.':'Key saved for this session.'):tr('Raktas neišsaugotas.','No saved key.');
  by('ai-key').placeholder=has?tr('Palikite tuščią, jei rakto nekeičiate','Leave blank to keep saved key'):'';updateMobileState();
 }
 function translate(){
  for(const el of document.querySelectorAll('[data-t=localNote]'))el.textContent=tr('Įprasta analizė vyksta naršyklėje. AI ir Google integracijos siunčia duomenis tik juos naudojant. Nuorodos skaitomos per paslaugą.','Standard extraction is local. AI and Google integrations send data only when used. URLs use a reader service.');
  for(const el of document.querySelectorAll('[data-ai-lt]'))el.textContent=lt()?el.dataset.aiLt:el.dataset.aiEn;
  for(const el of document.querySelectorAll('[data-ai-field-label]'))el.textContent=tr(...names[el.dataset.aiFieldLabel]);
  showRetention();
 }
 new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});translate();
 function clearResult(){result=null;snapshot='';by('ai-review').hidden=true;by('ai-fields').replaceChildren();by('ai-warnings').replaceChildren();}
 window.ICS_RESET_AI=()=>{cancel();by('ai-status').textContent='';};
 function cancel(){generation++;controller?.abort();controller=null;by('ai-run').disabled=false;clearResult();}
 function routerStatus(a,b){by('ai-router-state').textContent=tr(a,b);updateMobileState();}
 function closePending(){authEpoch++;if(pending?.popup&&!pending.popup.closed)try{pending.popup.close();}catch{}pending=null;by('ai-router-code').value='';by('ai-router-codebox').hidden=true;}
 function change(){cancel();by('ai-key').value='';const p=selected(),manual=by('ai-provider').value==='advanced',hasKey=manualKeyProviders.includes(p),saved=safeRead();by('ai-advanced').hidden=!manual;by('ai-browser').hidden=p!=='browser';by('ai-router').hidden=p!=='router';by('ai-options').hidden=p==='none';by('ai-modelrow').hidden=!manual;by('ai-keyrow').hidden=!hasKey;by('ai-retentionrow').hidden=!hasKey;by('ai-localrow').hidden=p!=='local';by('ai-model').value=saved.models[p]||defaults[p]||'';by('ai-default').checked=saved.defaultProvider===p&&p!=='none';by('ai-retention').value=savedMode(p);showRetention();by('ai-status').textContent='';by('ai-run').disabled=false;routerStatus(routerKey?'Prisijungta šiam langui.':'Neprisijungta.',routerKey?'Connected for this window.':'Not connected.');}
 by('ai-key').addEventListener('input',updateMobileState);by('ai-model').addEventListener('input',updateMobileState);
 by('ai-retention').addEventListener('change',()=>{showRetention();settingsStatus('Norėdami pakeisti rakto saugojimą, išsaugokite AI nustatymus.','Save AI settings to change key retention.');});
 by('ai-save-settings').onclick=()=>{
  const p=selected(),manual=manualKeyProviders.includes(p),retention=manual?by('ai-retention').value:'once',enteredKey=manual?by('ai-key').value.trim():'';
  let allowDevice=false;
  if(retention==='device'){allowDevice=confirm(tr('Saugoti API raktą NEŠIFRUOTĄ šiame įrenginyje? Jį gali perskaityti tos pačios svetainės scenarijai ar plėtiniai. Naudokite tik ribotą bandomąjį raktą.','Store this API key UNENCRYPTED on this device? Same-origin scripts or extensions may read it. Use only a restricted test key.'));if(!allowDevice)return;}
  try{preferences.save({provider:p,model:by('ai-model').value.trim(),retention,enteredKey,makeDefault:by('ai-default').checked,allowDevice});if(retention!=='once')by('ai-key').value='';showRetention();settingsStatus('AI nustatymai išsaugoti.','AI settings saved.');}
  catch(e){settingsStatus(e.message==='key'?'Įveskite API raktą.':'Nepavyko išsaugoti. Patikrinkite naršyklės saugyklos leidimus.',e.message==='key'?'Enter an API key.':'Could not save. Check browser storage permissions.');}
 };
 by('ai-forget-all').onclick=()=>{if(!confirm(tr('Ištrinti visus šiame įrenginyje išsaugotus AI raktus ir nustatymus? Tai neatšaukia rakto tiekėjo paskyroje.','Clear all saved AI keys and settings on this device? This does not revoke keys at providers.')))return;try{preferences.clear();routerKey='';closePending();by('ai-provider').value='none';change();settingsStatus('Išsaugoti AI duomenys ištrinti.','Saved AI data cleared.');}catch{settingsStatus('Nepavyko ištrinti naršyklės saugyklos. Išvalykite svetainės duomenis naršyklėje.','Could not clear storage. Clear site data in your browser.');}};
 window.addEventListener('storage',e=>{if(e.key===null||e.key==='ICSstudio.ai.preferences.v1'){by('ai-key').value='';by('ai-retention').value=savedMode(selected());showRetention();}});

 by('ai-advanced-provider').addEventListener('change',change);
 by('ai-browser-check').onclick=async()=>{const a=await browserAvailable();settingsStatus(a==='unavailable'?'Naršyklės AI šiame įrenginyje neprieinamas.':a==='available'?'Naršyklės AI paruoštas.':'Modelį reikės atsisiųsti arba jis jau siunčiamas.',a==='unavailable'?'Browser AI unavailable on this device.':a==='available'?'Browser AI ready.':'Model download may be required or in progress.');};
 by('ai-router-login').onclick=async()=>{if(authBusy)return;if(routerKey){routerStatus('Jau prisijungta. Atjunkite, jei norite keisti paskyrą.','Already connected. Disconnect to change accounts.');return;}closePending();const epoch=authEpoch;const popup=window.open('about:blank','ics-router-auth','popup,width=560,height=760');if(!popup){routerStatus('Naršyklė blokavo prisijungimo langą. Leiskite iššokančius langus.','Popup blocked. Allow popups.');return;}try{const next=await beginAuth(new URL('./ai-callback.html',location.href).href,popup);if(epoch!==authEpoch){popup.close();return;}pending=next;by('ai-router-codebox').hidden=false;routerStatus('Patvirtinkite prisijungimą OpenRouter lange.','Authorize in the OpenRouter window.');}catch{popup.close();routerStatus('Nepavyko pradėti autorizacijos.','Could not start authorization.');}};
 async function finishAuth(code){if(!pending||authBusy)return;const current=pending,epoch=authEpoch;authBusy=true;by('ai-router-exchange').disabled=true;try{const key=await exchange(code,current);if(epoch!==authEpoch)return;routerKey=key;closePending();change();routerStatus('Prisijungta šiam langui.','Connected for this window.');}catch(e){if(epoch===authEpoch)routerStatus('Autorizacija nepavyko. Pradėkite iš naujo.','Authorization failed. Start again.');}finally{authBusy=false;by('ai-router-exchange').disabled=false;}}
 window.addEventListener('message',e=>{if(acceptsMessage(e,pending,location.origin))finishAuth(e.data.code);});
 by('ai-router-exchange').onclick=()=>finishAuth(by('ai-router-code').value);
 by('ai-provider').addEventListener('change',change);by('ai-clear').onclick=()=>{const p=selected();try{preferences.disconnect(p);}catch{settingsStatus('Nepavyko pašalinti išsaugotų duomenų. Išvalykite svetainės duomenis naršyklėje.','Could not remove saved data. Clear site data in your browser.');return;}routerKey='';closePending();by('ai-provider').value='none';change();settingsStatus('AI atjungtas. Vietinis raktas pašalintas; tiekėjo paskyroje jis neatšauktas.','AI disconnected. Local key removed; it has not been revoked at the provider.');};
 const initial=safeRead().defaultProvider;
 if([...manualKeyProviders,'local'].includes(initial)){by('ai-provider').value='advanced';by('ai-advanced-provider').value=initial;}else if(['browser','router'].includes(initial)){by('ai-provider').value=initial;}
 change();
 by('sourceUrl').addEventListener('input',()=>{cancel();});
 source.addEventListener('input',()=>{cancel();by('ai-status').textContent='';});
 by('newEvent')?.addEventListener('click',()=>{cancel();by('ai-status').textContent='';});
 by('openProject')?.addEventListener('change',cancel);
 for(const id of ['sourceFile','parseUrl','parseText'])by(id)?.addEventListener(id==='sourceFile'?'change':'click',cancel);
 function render(){
  by('ai-review').hidden=false;by('ai-fields').replaceChildren();by('ai-warnings').replaceChildren();
  const warnings=[...result.warnings];
  if(result.fields.zone&&!Array.from(by('zone').options).some(o=>o.value===result.fields.zone)){delete result.fields.zone;warnings.push(tr('Laiko juosta nepalaikoma formoje – pasirinkite rankiniu būdu.','Time zone not supported by the form – select manually.'));}
  if(!result.fields.startDate)warnings.push(tr('Nėra pradžios datos – įveskite ją rankiniu būdu.','Start date missing – enter it manually.'));
  if(!result.fields.startTime&&result.fields.allDay!==true)warnings.push(tr('Pradžios laikas nepatvirtintas.','Start time not confirmed.'));
  if(!result.fields.endTime&&!result.fields.durationMinutes&&result.fields.allDay!==true)warnings.push(tr('Pabaiga nepatvirtinta – patikrinkite trukmę.','End not confirmed – check duration.'));
  if(!result.fields.zone)warnings.push(tr('Laiko juosta nepatvirtinta – patikrinkite formoje.','Time zone not confirmed – check the form.'));
  for(const w of warnings){const p=document.createElement('p');p.textContent=w;by('ai-warnings').append(p);}
  for(const [k,v] of Object.entries(result.fields)){const label=document.createElement('label');label.className='ics-ai-field';const check=document.createElement('input');check.type='checkbox';check.checked=true;check.dataset.aiField=k;const content=document.createElement('span'),name=document.createElement('strong'),value=document.createElement('span');name.dataset.aiFieldLabel=k;name.textContent=tr(...names[k]);value.textContent=typeof v==='boolean'?(v?tr('Taip','Yes'):tr('Ne','No')):String(v);content.append(name,value);label.append(check,content);by('ai-fields').append(label);}
  by('ai-apply').disabled=!Object.keys(result.fields).length;
 }
 by('geminiReadUrl').onclick=()=>runAnalysis(true);
 by('ai-run').onclick=()=>runAnalysis(false);
 async function runAnalysis(linkMode){
  if(selected()==='none'||(selected()==='router'&&!routerKey)){window.ICS_MOBILE_OPEN_SETTINGS?.();by('aiSettings').scrollIntoView({block:'start'});by(selected()==='none'?'ai-provider':'ai-router-login').focus({preventScroll:true});settingsStatus('Pirmiausia pasirinkite AI būdą arba prisijunkite.','Choose an AI method or sign in first.');return;}
  const text=linkMode?by('sourceUrl').value.trim():source.value,provider=selected(),model=provider==='router'?'openrouter/auto':by('ai-model').value.trim(),key=provider==='router'?routerKey:by('ai-key').value.trim()||savedKey(provider,by('ai-retention').value);
  if(linkMode&&provider!=='gemini'){window.ICS_MOBILE_OPEN_SETTINGS?.();by('aiSettings').scrollIntoView();settingsStatus('Nuorodoms pasirinkite Google Gemini API.','Select Google Gemini API for links.');return;}
  if(!text.trim()||text.length>MAX_SOURCE)return status('Reikia 1–30 000 simbolių šaltinio teksto.','Enter 1–30,000 source characters.');
  if(provider==='router'&&!key)return status('Pirmiausia prisijunkite prie OpenRouter.','Sign in to OpenRouter first.');
  if(provider!=='browser'&&(!model||(provider!=='local'&&!key))){window.ICS_MOBILE_OPEN_SETTINGS?.();by('aiSettings').scrollIntoView({block:'start'});by(!model?'ai-model':'ai-key').focus({preventScroll:true});settingsStatus('Įveskite modelio ID ir (jei reikia) API raktą.','Enter a model ID and API key if required.');return;}
  if(!['gemini','openai','claude','local','browser','router'].includes(provider))return status('Pasirinkite AI tiekėją.','Select an AI provider.');
  if(!confirm(linkMode?tr('Siųsti viešą nuorodą Gemini nuskaitymui? Gali būti naudojami jūsų kreditai.','Send public URL to Gemini for retrieval? This may consume credits.'):provider==='browser'?tr('Analizuoti vietoje naršyklėje? Lietuvių kalbos rezultatai eksperimentiniai.','Analyze locally in the browser? Lithuanian results are experimental.'):provider==='router'?tr('Siųsti tekstą OpenRouter? Užklausa gali naudoti jūsų kreditus.','Send source to OpenRouter? This may consume your credits.'):provider==='local'?tr('Siųsti tekstą į vietinį Ollama serverį?','Send text to your local Ollama server?'):tr('EKSPERIMENTINĖ AI analizė. Raktas naršyklėje gali būti perimtas. Naudokite tik ribotą bandomąjį raktą. Tekstas perduodamas AI tiekėjui, gali būti naudojami jūsų kreditai. Tęsti?','EXPERIMENTAL AI analysis. A browser key may be captured. Use only a restricted test key. The source goes to your AI provider and may consume your credits. Continue?')))return;
  by('ai-key').value='';updateMobileState();
  cancel();const run=generation;controller=new AbortController();const signal=controller.signal;const timer=setTimeout(()=>{if(run===generation)controller?.abort();},provider==='browser'?300000:60000);by('ai-run').disabled=true;status('Analizuojama…','Analyzing…');
  let phase='setup',httpStatus=null;
  try{let data,r;
   const decode=async response=>{httpStatus=response.status;phase='response';let payload;try{payload=await response.json();}catch{if(!response.ok)throw Error(httpDiagnostic(response.status,null));throw Error('response_json');}if(!response.ok)throw Error(httpDiagnostic(response.status,payload));let content;try{content=output(provider,payload);}catch{throw Error(completionDiagnostic(provider,payload));}phase='validation';try{return validate(content,text);}catch{throw Error('invalid_event');}};
   if(linkMode){const req=urlRequest(model,key,text,lt()?'lt':'en');phase='network';r=await fetch(req.url,browserOptions('gemini',req,signal));httpStatus=r.status;phase='response';const payload=await r.json();if(!r.ok)throw Error(httpDiagnostic(r.status,payload));data=urlResult(payload,new URL(text).href);}
   else if(provider==='browser'){
    const available=await browserAvailable();if(available==='unavailable')throw Error('browser_unavailable');
    const session=await globalThis.LanguageModel.create({...browserLanguageOptions,signal,monitor(m){m.addEventListener('downloadprogress',e=>{if(run===generation)status('Modelio atsisiuntimas: '+Math.round(e.loaded*100)+' %','Model download: '+Math.round(e.loaded*100)+' %');});}});
    try{const content=await session.prompt(prompt(lt()?'lt':'en')+'\nSource data: '+JSON.stringify({source:text}),{responseConstraint:schema,signal});phase='validation';try{data=validate(content,text);}catch{throw Error('invalid_event');}}finally{session.destroy();}
   }
   else if(provider==='local'){const u=new URL(by('ai-localurl').value);if(!['http:','https:'].includes(u.protocol)||!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('local');const p=requestData(provider,model,'',text,lt()?'lt':'en');phase='network';r=await fetch(u.origin+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p.body),redirect:'error',signal});data=await decode(r);}
   else{const p=requestData(provider,model,key,text,lt()?'lt':'en');phase='network';r=await fetch(p.url,browserOptions(provider,p,signal));data=await decode(r);}
   if(run!==generation)return;if((linkMode?by('sourceUrl').value.trim():source.value)!==text){status('Šaltinis pasikeitė. Analizuokite iš naujo.','Source changed. Analyze again.');return;}result=data;snapshot=source.value;render();status('Analizė baigta. Rezultatas dar neperkeltas.','Analysis finished. Nothing applied yet.');
   }catch(e){if(run!==generation)return;
   const messages={
    invalid_url:['Įveskite tinkamą viešą HTTPS nuorodą.','Enter a valid public HTTPS URL.'],
    url_unread:['Gemini nepatvirtino puslapio nuskaitymo. Įklijuokite tekstą arba pasirinkite kitą modelį.','Gemini did not confirm retrieval. Paste the text or choose another model.'],
    quota:['Nepakanka AI API kreditų arba pasiektas išlaidų limitas.','Insufficient AI API credits or spending limit reached.'],
    browser_unavailable:['Naršyklės AI neprieinamas šiame įrenginyje. Pasirinkite OpenRouter.','Browser AI unavailable on this device. Choose OpenRouter.'],
    rate:['Viršytas užklausų dažnio limitas. Bandykite vėliau.','Rate limit exceeded. Try later.'],
    limit:['Pasiektas tiekėjo užklausų arba kreditų limitas.','Provider rate or quota limit reached.'],
    bad_request:['AI tiekėjas atmetė užklausos parametrus. Patikrinkite modelį ir API suderinamumą.','Provider rejected request parameters. Check model and API compatibility.'],
    authentication:['API raktas nepriimtas.','API key not accepted.'],
    permission:['Tiekėjas nesuteikė prieigos. Patikrinkite rakto ir projekto leidimus.','Provider denied access. Check key and project permissions.'],
    model_not_found:['Modelis arba API adresas nerastas. Patikrinkite modelio ID.','Model or API endpoint not found. Check model ID.'],
    provider_server:['AI tiekėjo serverio klaida.','AI provider server error.'],
    timeout:['Baigėsi užklausos laukimo laikas.','Request timed out.'],
    truncated:['AI atsakymas nutrūko pasiekus išvesties limitą.','AI response was truncated at its output limit.'],
    blocked:['AI tiekėjas užblokavo arba atsisakė pateikti atsakymą.','AI provider blocked or refused the response.'],
    incomplete:['AI tiekėjas nepateikė užbaigto atsakymo.','AI provider did not return a complete response.'],
    response_json:['Tiekėjo atsakymas nėra tinkamas JSON.','Provider response is not valid JSON.'],
    invalid_event:['AI atsakymas neatitinka kalendoriaus įvykio formato.','AI response does not match the calendar event format.'],
    model:['Netinkamas modelio ID formatas.','Invalid model ID format.'],
    local:['Netinkamas vietinio Ollama serverio adresas.','Invalid local Ollama server address.'],
    http_other:['AI tiekėjas grąžino HTTP klaidą.','AI provider returned an HTTP error.'],
    network:['Naršyklei nepavyko gauti atsakymo. Galimas CORS, tinklo arba naršyklės apribojimas.','Browser could not receive a response. Possible CORS, network or browser restriction.'],
    unknown:['AI analizės vidinė klaida.','Internal AI analysis error.']
   };
   const code=signal.aborted?'timeout':Object.hasOwn(messages,e.message)?e.message:phase==='network'?'network':'unknown';
   const suffix=' ['+provider+' / '+code+(httpStatus===null?'':' / HTTP '+httpStatus)+']';
   status(messages[code][0]+' Forma nepakeista.'+suffix,messages[code][1]+' Form unchanged.'+suffix);
  }finally{clearTimeout(timer);if(run===generation){controller=null;by('ai-run').disabled=false;}}
 };
 by('ai-apply').onclick=()=>{
  if(!result||source.value!==snapshot){clearResult();return status('Šaltinis pasikeitė.','Source changed.');}
  const fields={};for(const c of by('ai-fields').querySelectorAll('input:checked'))fields[c.dataset.aiField]=result.fields[c.dataset.aiField];if(!Object.keys(fields).length)return;
  if(!confirm(tr('Pakeisti pažymėtus laukus? Prieš eksportą patikrinkite visą įvykį.','Replace selected fields? Review the entire event before export.')))return;
  try{if(typeof window.ICS_AI_APPLY!=='function')throw Error('bridge');window.ICS_AI_APPLY(fields);clearResult();status('Laukai perkelti. Patikrinkite visą formą.','Fields applied. Review the entire form.');}catch{status('Nepavyko perkelti laukų. Patikrinkite datas, laiką ir formą.','Could not apply fields. Check dates, times and form.');}
 };
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
