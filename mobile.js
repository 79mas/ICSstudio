/* 2.3 mobile app layout: one shared event form, no duplicate inputs or save handlers. */
(()=>{
 const $=id=>document.getElementById(id),mq=matchMedia('(max-width: 720px)');
 const icons={"event":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M7 3v4m10-4v4M3 10h18m-9 3v5m-2.5-2.5h5\"/>","drafts":"<path d=\"M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3z\"/>","settings":"<path d=\"M10 3h4l.6 2.4 2 .9 2.2-1.2 2.1 3.6-1.8 1.8v2.9l1.8 1.8-2.1 3.6-2.2-1.2-2 .9-.6 2.5h-4l-.6-2.5-2-.9-2.2 1.2-2.1-3.6 1.8-1.8v-2.9L3.1 8.7l2.1-3.6 2.2 1.2 2-.9z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","arrow":"<path d=\"m9 18 6-6-6-6\"/>","back":"<path d=\"m15 18-6-6 6-6\"/>","spark":"<path d=\"m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8L12 2z\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 6v6l4 2\"/>","bell":"<path d=\"M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9zm-8 12h4\"/>","people":"<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5\"/>","sliders":"<path d=\"M4 5h16M4 12h16M4 19h16\"/><circle cx=\"9\" cy=\"5\" r=\"2\" fill=\"currentColor\"/><circle cx=\"15\" cy=\"12\" r=\"2\" fill=\"currentColor\"/><circle cx=\"9\" cy=\"19\" r=\"2\" fill=\"currentColor\"/>","file":"<path d=\"M7 3h7l5 5v13H7zM14 3v5h5\"/>","link":"<path d=\"m10 13 4-4M8 16l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m2 0 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0\" transform=\"translate(1 1) scale(.9)\"/>"};
 const tr=(lt,en)=>document.documentElement.lang==='en'?en:lt;
 const svg=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
 const sections=[
  ['eventDetailsSection','event','Įvykio informacija','Event information'],
  ['eventTimeSection','clock','Data ir laikas','Date and time'],
  ['eventReminderSection','bell','Priminimai','Reminders'],
  ['eventPeopleSection','people','Dalyviai ir kalendorius','Attendees and calendar'],
  ['eventAdvancedSection','sliders','Papildomos parinktys','Additional options']
 ];
 let screen='event',sourceExtra='',invalidPending=false;
 function setScreen(next,{scroll=true}={}){
  if(!mq.matches)return;
  if($('event-form').inert)return;
  screen=next;document.body.dataset.mobileScreen=next;
  for(const [id,value] of [['mobileTabEvent','event'],['mobileTabDrafts','drafts'],['mobileTabSettings','settings']]){
   const active=(next==='review'?'event':next)===value;
   $(id).classList.toggle('active',active);
   if(active)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
  }
  refresh();
  if(scroll)window.scrollTo(0,0);
 }
 function openSection(el){
  if(!el)return;
  el.classList.add('is-open');el.querySelector(':scope > .mobile-fold-toggle')?.setAttribute('aria-expanded','true');
 }
 function initFolds(){
  for(const [id,icon,lt,en] of sections){
   const el=$(id);el.classList.add('mobile-fold');
   const b=document.createElement('button');b.type='button';b.className='mobile-only mobile-fold-toggle';b.setAttribute('aria-expanded','false');
   b.innerHTML=svg(icon)+'<span class="mobile-fold-copy"><strong></strong><small></small></span><span class="mobile-chevron">'+svg('arrow')+'</span>';
   b.onclick=()=>{const open=el.classList.toggle('is-open');b.setAttribute('aria-expanded',String(open));};
   el.prepend(b);
  }
 }
 function toggleSource(which){
  sourceExtra=sourceExtra===which?'':which;
  $('sourceFileBlock').classList.toggle('mobile-extra-open',sourceExtra==='file');
  $('sourceUrlBlock').classList.toggle('mobile-extra-open',sourceExtra==='url');
  $('mobileFile').setAttribute('aria-expanded',String(sourceExtra==='file'));
  $('mobileURL').setAttribute('aria-expanded',String(sourceExtra==='url'));
 }
 function value(id){return $(id)?.value||'';}
 function refresh(){
  const googleConnected=!$('googleFields').hidden;
  $('mobileGoogleStatus').classList.toggle('ready',googleConnected);
  $('mobileGoogleLabel').textContent=googleConnected?'Google · '+tr('prisijungta','connected'):'Google · '+tr('neprijungta','not connected');
  const panel=$('ai-panel'),provider=panel?.dataset.mobileProvider||'none',ready=panel?.dataset.mobileReady==='true';
  const names={none:'AI',browser:tr('Naršyklės AI','Browser AI'),router:'OpenRouter',gemini:'Gemini AI',openai:'OpenAI',claude:'Claude',local:'Ollama'};
  const ai=names[provider]||'AI';
  $('mobileAIStatus').classList.toggle('ready',ready);
  $('mobileAILabel').textContent=provider==='none'?tr('AI · išjungta','AI · off'):ai+' · '+(ready?tr('paruošta','ready'):tr('pasirinkta','selected'));
  $('mobileAnalysisMethod').textContent=provider==='none'?tr('Be AI · vietinė analizė','Without AI · local extraction'):ai+' · '+tr('eksperimentinė analizė','experimental analysis');
  $('mobileAnalyze').disabled=provider==='none'?$('parseText').disabled:!!$('ai-run')?.disabled;
  const reminders=$('reminders').children.length;
  const details=value('title')||tr('Pavadinimas, vieta, aprašymas','Title, location, description');
  const time=value('startDate')?(window.ICS_FORMAT_DATE?.(value('startDate'))||value('startDate'))+($('allDay').checked?' · '+tr('Visą dieną','All day'):' · '+(window.ICS_FORMAT_TIME?.(value('startTime'))||value('startTime'))):'—';
  const attendees=value('attendees').split(/[\s,;]+/).filter(Boolean).length;
  const calendar=googleConnected?($('calendar').selectedOptions[0]?.textContent||'Google Calendar'):tr('Be Google kalendoriaus','No Google calendar');
  const summary=[details,time,reminders?tr('Priminimų: ','Reminders: ')+reminders:tr('Be priminimo','No reminders'),calendar+' · '+tr('Dalyviai: ','Attendees: ')+attendees,$('advanced').checked?tr('Įjungtos','Enabled'):tr('Pasikartojimas, privatumas','Recurrence, privacy')];
  for(let i=0;i<sections.length;i++){
   const [id,,lt,en]=sections[i],b=$(id).querySelector(':scope > .mobile-fold-toggle');
   b.querySelector('strong').textContent=tr(lt,en);b.querySelector('small').textContent=summary[i];
  }
  $('sourceText').placeholder=tr('Įklijuokite renginio informaciją…','Paste event information…');
  $('mobileInstall').hidden=$('installApp').hidden;
  $('mobileInstallHint').textContent=$('installHint').hidden?'':$('installHint').textContent;
  $('mobileReview').disabled=$('event-form').inert;
  if(screen==='review'&&mq.matches)renderReview();
 }
 function renderReview(){
  const rows=[
   [tr('Aprašymas','Description'),value('description')],
   [tr('Nuoroda','Link'),value('url')],
   [tr('Organizatorius','Organizer'),value('organizer')],
   [tr('Dalyviai','Attendees'),value('attendees')],
   [tr('Kalendorius','Calendar'),!$('googleFields').hidden?$('calendar').selectedOptions[0]?.textContent:''],
   [tr('Privatumas','Privacy'),$('advanced').checked?$('privacy').selectedOptions[0]?.textContent:tr('Viešas','Public')],
   [tr('Rodyti kaip','Show as'),$('advanced').checked?$('busy').selectedOptions[0]?.textContent:tr('Užimtas','Busy')],
   [tr('Įvykio būsena','Event status'),$('advanced').checked?$('status').selectedOptions[0]?.textContent:tr('Patvirtintas','Confirmed')]
  ];
  const container=$('mobileReviewDetails');container.replaceChildren();
  for(const [name,v] of rows){if(!v)continue;const div=document.createElement('div'),small=document.createElement('small'),span=document.createElement('span');small.textContent=name;span.textContent=v;div.append(small,span);container.append(div);}
 }
 function init(){
  initFolds();
  $('mobileFile').setAttribute('aria-expanded','false');$('mobileURL').setAttribute('aria-expanded','false');
  $('sourceSection').open=mq.matches||$('sourceSection').open;
  document.body.classList.add('mobile-app-ready');
  if(mq.matches)setScreen('event',{scroll:false});
  mq.addEventListener('change',()=>{if(mq.matches){$('sourceSection').open=true;setScreen(screen,{scroll:false});}else delete document.body.dataset.mobileScreen;});
  for(const [id,target] of [['homeBrand','event'],['mobileHeaderSettings','settings'],['mobileGoogleStatus','settings'],['mobileAIStatus','settings'],['mobileTabEvent','event'],['mobileTabDrafts','drafts'],['mobileTabSettings','settings'],['mobileReview','review'],['mobileBack','event']])$(id).onclick=()=>setScreen(target);
  window.ICS_MOBILE_OPEN_SETTINGS=()=>{if(mq.matches)setScreen('settings');else window.ICS_DESKTOP_SETTINGS?.(true);};
  window.ICS_MOBILE_HOME=()=>{if(mq.matches)setScreen('event');};
  window.ICS_MOBILE_EVENT_READY=()=>{if(mq.matches){setScreen('event');openSection($('eventDetailsSection'));}};
  $('mobileNew').onclick=()=>$('newEvent').click();
  $('mobileSaveDraft').onclick=()=>{$('saveProject').click();};
  $('mobileInstall').onclick=()=>$('installApp').click();
  $('mobileFile').onclick=()=>toggleSource('file');
  $('mobileURL').onclick=()=>toggleSource('url');
  $('mobileAnalyze').onclick=()=>{
   const provider=$('ai-panel')?.dataset.mobileProvider||'none';
   if(sourceExtra==='url'&&$('sourceUrl').value.trim())$('geminiReadUrl').click();else if(provider==='none')$('parseText').click();else $('ai-run')?.click();
  };
  $('integrations').querySelector('a[href="#googleIntegration"]').addEventListener('click',e=>{if(!mq.matches)return;e.preventDefault();setScreen('event');openSection($('eventPeopleSection'));$('eventPeopleSection').scrollIntoView({block:'start'});});
  $('event-form').addEventListener('invalid',e=>{
   if(!mq.matches||invalidPending)return;
   invalidPending=true;queueMicrotask(()=>{invalidPending=false;});
   setScreen('event',{scroll:false});
   openSection(e.target.closest('.mobile-fold'));
   if($('sourceSection').contains(e.target)){$('sourceSection').open=true;if($('sourceUrlBlock').contains(e.target)&&sourceExtra!=='url')toggleSource('url');}
  },true);
  // Opening a different screen is navigation, never an implicit save or invitation.
  $('event-form').addEventListener('input',refresh);
  $('event-form').addEventListener('change',refresh);
  const observer=new MutationObserver(refresh);
  for(const id of ['previewTitle','previewWhen','previewReminder','googleFields','calendar','installApp','installHint','reminders','identityStatus','feedback','event-form'])observer.observe($(id),{attributes:true,childList:id!=='event-form',subtree:id!=='event-form',characterData:id!=='event-form'});
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  const aiMount=$('aiSettingsMount');const observeAI=()=>{const p=$('ai-panel');if(!p)return;observer.observe(p,{attributes:true,attributeFilter:['data-mobile-provider','data-mobile-ready']});const r=$('ai-run');if(r)observer.observe(r,{attributes:true,attributeFilter:['disabled']});refresh();};
  if($('ai-panel'))observeAI();else {const m=new MutationObserver(()=>{if($('ai-panel')){m.disconnect();observeAI();}});m.observe(aiMount,{childList:true});}
  observer.observe($('parseText'),{attributes:true,attributeFilter:['disabled']});
  // Feedback from existing draft handlers remains accessible while the form is on another screen.
  const feedbackObserver=new MutationObserver(()=>{if(screen==='drafts')$('mobileDraftFeedback').textContent=$('feedback').textContent;});
  feedbackObserver.observe($('feedback'),{childList:true,subtree:true,characterData:true});
  refresh();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
