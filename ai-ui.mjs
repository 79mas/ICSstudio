import {MAX_SOURCE,requestData,output,validate,browserOptions,httpDiagnostic,completionDiagnostic} from './ai-core.mjs?v=2.1-experimental.3';
const by=id=>document.getElementById(id);
function init(){
 const source=by('sourceText');if(!source||by('ai-panel'))return;
 const panel=document.createElement('details');panel.id='ai-panel';panel.className='ics-ai';
 panel.innerHTML='<summary data-ai-lt="Išmanioji AI analizė · EKSPERIMENTINĖ" data-ai-en="Smart AI analysis · EXPERIMENTAL"></summary>'+
 '<p data-ai-lt="Naudokite savo AI paskyrą ir kreditus. Analizuojamas tik aukščiau pateiktas tekstas; Google kontaktai ir kalendorius automatiškai nesiunčiami." data-ai-en="Use your own AI account and credits. Only the source text above is analyzed; Google contacts and calendar are not sent automatically."></p>'+
 '<label for="ai-provider" data-ai-lt="AI tiekėjas" data-ai-en="AI provider"></label><select id="ai-provider"><option value="none" data-ai-lt="Be AI" data-ai-en="Without AI"></option><option value="gemini">Google Gemini API</option><option value="openai">OpenAI API</option><option value="claude">Anthropic Claude API</option><option value="local">Ollama (localhost)</option><option value="chatgpt" disabled data-ai-lt="ChatGPT planas – reikia OpenAI leidimo" data-ai-en="ChatGPT plan – OpenAI approval required"></option></select>'+
 '<div id="ai-options" hidden><label for="ai-model" data-ai-lt="Modelio ID (pagal tiekėją)" data-ai-en="Model ID (from your provider)"></label><input id="ai-model" autocomplete="off" maxlength="120" spellcheck="false"><div id="ai-keyrow"><label for="ai-key" data-ai-lt="Asmeninis bandomasis API raktas (vienai užklausai)" data-ai-en="Personal test API key (one request)"></label><input id="ai-key" type="password" autocomplete="off" maxlength="512" spellcheck="false"><p data-ai-lt="EKSPERIMENTINĖ FUNKCIJA. Raktas ir tekstas siunčiami tiesiogiai pasirinktam AI tiekėjui. Naršyklėje raktą gali perimti kiti scenarijai ar plėtiniai. Naudokite tik atskirą ribotų teisių ir kvotų bandomąjį raktą, be konfidencialių duomenų. Po bandymo raktą atšaukite. Programa jo neišsaugo." data-ai-en="EXPERIMENTAL. The key and text go directly to the chosen AI provider. Browser scripts or extensions may capture the key. Use only a separate test key with restricted permissions and quotas, without confidential data. Revoke the key after testing. The app does not persist it."></p></div>'+
 '<div id="ai-localrow" hidden><label for="ai-localurl" data-ai-lt="Vietinio Ollama serverio adresas" data-ai-en="Local Ollama server URL"></label><input id="ai-localurl" value="http://localhost:11434" autocomplete="off"><p data-ai-lt="Užklausa siunčiama tiesiogiai; reikia leisti svetainės origin Ollama nustatymuose." data-ai-en="Requests go directly to Ollama; allow the site origin in Ollama settings."></p></div>'+
 '<button class="subbutton" type="button" id="ai-run" data-ai-lt="Analizuoti su AI" data-ai-en="Analyze with AI"></button> <button class="subbutton" type="button" id="ai-clear" data-ai-lt="Atjungti AI" data-ai-en="Disconnect AI"></button></div>'+
 '<p id="ai-status" role="status" aria-live="polite"></p><div id="ai-review" hidden><p data-ai-lt="Patikrinkite pasiūlymus pagal originalų tekstą. Pažymėti laukai pakeis formą. Jei data, laikas ar pabaiga nepateikti, patikrinkite likusias reikšmes. AI nesiunčia kvietimų." data-ai-en="Check proposals against the source. Selected fields replace form values. If dates, times or the end are missing, check values left in the form. AI never sends invitations."></p><div id="ai-warnings"></div><div id="ai-fields"></div><button type="button" class="subbutton" id="ai-apply" data-ai-lt="Perkelti pažymėtus laukus" data-ai-en="Apply selected fields"></button></div>';
 source.closest('details').append(panel);
 let result=null,snapshot='',generation=0,controller=null;
 const lt=()=>document.documentElement.lang!=='en',tr=(a,b)=>lt()?a:b;
 const status=(a,b)=>{by('ai-status').textContent=tr(a,b);};
 const names={title:['Pavadinimas','Title'],description:['Aprašymas','Description'],location:['Vieta','Location'],url:['Įvykio nuoroda','Event URL'],startDate:['Pradžios data','Start date'],endDate:['Pabaigos data','End date'],startTime:['Pradžios laikas','Start time'],endTime:['Pabaigos laikas','End time'],zone:['Laiko juosta','Time zone'],organizer:['Organizatoriaus el. paštas','Organizer email'],allDay:['Visą dieną','All day'],durationMinutes:['Trukmė (min.)','Duration (min)']};
 const defaults={gemini:'gemini-3.5-flash-lite',openai:'gpt-4.1-mini',claude:'',local:''};
 function translate(){
  for(const el of document.querySelectorAll('[data-t=localNote]'))el.textContent=tr('Įprasta analizė vyksta naršyklėje. AI ir Google integracijos siunčia duomenis tik juos naudojant. Nuorodos skaitomos per paslaugą.','Standard extraction is local. AI and Google integrations send data only when used. URLs use a reader service.');
  for(const el of panel.querySelectorAll('[data-ai-lt]'))el.textContent=lt()?el.dataset.aiLt:el.dataset.aiEn;
  for(const el of panel.querySelectorAll('[data-ai-field-label]'))el.textContent=tr(...names[el.dataset.aiFieldLabel]);
 }
 new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});translate();
 function clearResult(){result=null;snapshot='';by('ai-review').hidden=true;by('ai-fields').replaceChildren();by('ai-warnings').replaceChildren();}
 function cancel(){generation++;controller?.abort();controller=null;by('ai-run').disabled=false;clearResult();}
 function change(){cancel();by('ai-key').value='';const p=by('ai-provider').value;by('ai-options').hidden=p==='none';by('ai-keyrow').hidden=p==='local';by('ai-localrow').hidden=p!=='local';by('ai-model').value=defaults[p]||'';by('ai-status').textContent='';}
 by('ai-provider').addEventListener('change',change);by('ai-clear').onclick=()=>{by('ai-provider').value='none';change();};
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
 by('ai-run').onclick=async()=>{
  const text=source.value,provider=by('ai-provider').value,model=by('ai-model').value.trim(),key=by('ai-key').value.trim();
  if(!text.trim()||text.length>MAX_SOURCE)return status('Reikia 1–30 000 simbolių šaltinio teksto.','Enter 1–30,000 source characters.');
  if(!model||(provider!=='local'&&!key))return status('Įveskite modelio ID ir (jei reikia) API raktą.','Enter a model ID and API key if required.');
  if(!['gemini','openai','claude','local'].includes(provider))return status('Pasirinkite AI tiekėją.','Select an AI provider.');
  if(!confirm(provider==='local'?tr('Siųsti tekstą į vietinį Ollama serverį?','Send text to your local Ollama server?'):tr('EKSPERIMENTINĖ AI analizė. Raktas naršyklėje gali būti perimtas. Naudokite tik ribotą bandomąjį raktą. Tekstas perduodamas AI tiekėjui, gali būti naudojami jūsų kreditai. Tęsti?','EXPERIMENTAL AI analysis. A browser key may be captured. Use only a restricted test key. The source goes to your AI provider and may consume your credits. Continue?')))return;
  by('ai-key').value='';
  cancel();const run=generation;controller=new AbortController();const signal=controller.signal;const timer=setTimeout(()=>{if(run===generation)controller?.abort();},60000);by('ai-run').disabled=true;status('Analizuojama…','Analyzing…');
  let phase='setup',httpStatus=null;
  try{let data,r;
   const decode=async response=>{httpStatus=response.status;phase='response';let payload;try{payload=await response.json();}catch{if(!response.ok)throw Error(httpDiagnostic(response.status,null));throw Error('response_json');}if(!response.ok)throw Error(httpDiagnostic(response.status,payload));let content;try{content=output(provider,payload);}catch{throw Error(completionDiagnostic(provider,payload));}phase='validation';try{return validate(content,text);}catch{throw Error('invalid_event');}};
   if(provider==='local'){const u=new URL(by('ai-localurl').value);if(!['http:','https:'].includes(u.protocol)||!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('local');const p=requestData(provider,model,'',text,lt()?'lt':'en');phase='network';r=await fetch(u.origin+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p.body),redirect:'error',signal});data=await decode(r);}
   else{const p=requestData(provider,model,key,text,lt()?'lt':'en');phase='network';r=await fetch(p.url,browserOptions(provider,p,signal));data=await decode(r);}
   if(run!==generation)return;if(source.value!==text){status('Šaltinis pasikeitė. Analizuokite iš naujo.','Source changed. Analyze again.');return;}result=data;snapshot=text;render();status('Analizė baigta. Rezultatas dar neperkeltas.','Analysis finished. Nothing applied yet.');
   }catch(e){if(run!==generation)return;
   const messages={
    quota:['Nepakanka OpenAI API kreditų arba pasiektas išlaidų limitas.','Insufficient OpenAI API credits or spending limit reached.'],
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
