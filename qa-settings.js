/* Shared application settings; date/time display is separate from ISO form values. */
(()=>{
 const $=id=>document.getElementById(id),tr=(a,b)=>document.documentElement.lang==='en'?b:a,mq=matchMedia('(max-width:720px)');
 const stored=(k,f)=>{try{return localStorage.getItem('ics-settings-'+k)||f;}catch{return f;}};
 const save=(k,v)=>{try{localStorage.setItem('ics-settings-'+k,v);}catch{}};
 const ids=['dateFormat','timeFormat','defaultZone','settingsZoneMode','settingsDurationMode','settingsGap'];
 $('defaultZone').replaceChildren(...Array.from($('zone').options).map(o=>o.cloneNode(true)));
 const defaults=['ymd','24','Europe/Vilnius','wall','elapsed','skip'];
 ids.forEach((id,i)=>{const el=$(id),v=stored(id,defaults[i]);el.value=Array.from(el.options).some(o=>o.value===v)?v:defaults[i];el.addEventListener('change',()=>{save(id,el.value);if(id==='dateFormat'||id==='timeFormat')refresh(true);});});
 function dateDisplay(v){if(!v)return '';const [y,m,d]=v.split('-');return {ymd:[y,m,d],dmy:[d,m,y],mdy:[m,d,y]}[$('dateFormat').value].join('/');}
 function dateParse(v){const f=$('dateFormat').value,p=v.trim().split(/[/-]/);if(p.length!==3)return '';let y,m,d;if(f==='ymd')[y,m,d]=p;else if(f==='dmy')[d,m,y]=p;else [m,d,y]=p;const raw=y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0');try{return Engine.dateValid(raw);}catch{return '';}}
 function timeDisplay(v){if(!v||$('timeFormat').value==='24')return v;const [h,m]=v.split(':');return (Number(h)%12||12)+':'+m+' '+(Number(h)<12?'AM':'PM');}
 function timeParse(v){v=v.trim();if($('timeFormat').value==='24'){const x=v.match(/^([01]?\d|2[0-3]):([0-5]\d)$/);return x?x[1].padStart(2,'0')+':'+x[2]:'';}const x=v.match(/^(0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM)$/i);return x?String(Number(x[1])%12+(x[3].toUpperCase()==='PM'?12:0)).padStart(2,'0')+':'+x[2]:'';}
 for(const radio of document.querySelectorAll('[name=repeatEndChoice]'))radio.addEventListener('change',()=>{if(radio.checked){$('repeatEnd').value=radio.value;$('repeatEnd').dispatchEvent(new Event('change',{bubbles:true}));}});
 const proxies=[];
 for(const id of ['startDate','endDate','until','startTime','endTime']){
  const native=$(id),isDate=id.endsWith('Date')||id==='until',input=document.createElement('input');input.type='text';input.className='format-proxy';input.id=id+'Display';input.autocomplete='off';input.inputMode='text';input.setAttribute('aria-label',native.getAttribute('aria-label')||id);native.tabIndex=-1;native.setAttribute('aria-hidden','true');native.after(input);native.classList.add('format-native');const wrap=document.createElement('span');wrap.className='format-wrap';input.before(wrap);wrap.append(input);const picker=document.createElement('button');picker.type='button';picker.className='subbutton format-picker';picker.textContent=isDate?'▦':'◷';picker.setAttribute('aria-label',isDate?'Calendar / Kalendorius':'Clock / Laikrodis');picker.onclick=()=>{try{native.showPicker();}catch{input.focus();}};wrap.append(picker);
  const lbl=document.querySelector('label[for="'+id+'"]');if(lbl)lbl.htmlFor=input.id;
  const parse=()=>isDate?dateParse(input.value):timeParse(input.value);
  const commit=()=>{if(input.disabled)return;const value=parse();input.setCustomValidity(value?'':tr('Neteisingas formatas.','Invalid format.'));if(value&&value!==native.value){native.value=value;native.dispatchEvent(new Event('change',{bubbles:true}));}};
  input.addEventListener('input',()=>{input.setCustomValidity(parse()?'':tr('Neteisingas formatas.','Invalid format.'));invalidate();});
  input.addEventListener('change',commit);input.addEventListener('blur',()=>{commit();if(parse())input.value=isDate?dateDisplay(native.value):timeDisplay(native.value);});
  proxies.push({native,input,isDate,wrap,picker});
 }
 window.ICS_FORMAT_DATE=dateDisplay;window.ICS_FORMAT_TIME=timeDisplay;
 let recurrenceKey='',recurrenceTimer;
 function refresh(force=false){
  for(const {native,input,isDate,wrap,picker} of proxies){input.disabled=native.disabled;input.hidden=native.hidden;wrap.hidden=native.hidden;picker.disabled=native.disabled;input.required=native.required&&!native.disabled;input.placeholder=isDate?({ymd:'YYYY/MM/DD',dmy:'DD/MM/YYYY',mdy:'MM/DD/YYYY'}[$('dateFormat').value]):$('timeFormat').value==='24'?'HH:MM':'h:mm AM/PM';if(force||document.activeElement!==input&&!input.validationMessage){input.value=isDate?dateDisplay(native.value):timeDisplay(native.value);input.setCustomValidity('');}}
  $('previewWhen').textContent=dateDisplay($('startDate').value)+' · '+($('allDay').checked?tr('Visą dieną','All day'):timeDisplay($('startTime').value))+' — '+dateDisplay($('endDate').value)+($('allDay').checked?'':' · '+timeDisplay($('endTime').value));
  const f=$('frequency').value,n=Number($('interval').value),sing=n%10===1&&n%100!==11,pl=n%10>=2&&n%10<=9&&!(n%100>=11&&n%100<=19);
  const lt={DAILY:sing?'dieną':pl?'dienas':'dienų',WEEKLY:sing?'savaitę':pl?'savaites':'savaičių',MONTHLY:sing?'mėnesį':pl?'mėnesius':'mėnesių',YEARLY:sing?'metus':'metų'};
  $('repeatIntervalUnit').textContent=tr('Kas '+n+' '+(lt[f]||''),'Every '+n+' '+({DAILY:'day',WEEKLY:'week',MONTHLY:'month',YEARLY:'year'}[f]||'')+(n===1?'':'s'));
  $('repeatIntervalLabel').textContent=tr('Kartoti kas','Repeat every');
  const summary=$('repeatSummary');const recurring=$('advanced').checked&&f;
  if(recurring){let event;try{event=read();}catch(err){summary.textContent=tr('Patikrinkite įvykio trukmę.','Check event duration.');return;}const key=JSON.stringify({...event,title:'preview',description:'',location:'',url:'',organizer:'',attendees:'',eventColor:'',lang:document.documentElement.lang,dateFormat:$('dateFormat').value});if(key!==recurrenceKey){recurrenceKey=key;clearTimeout(recurrenceTimer);summary.textContent=tr('Skaičiuojama…','Calculating…');recurrenceTimer=setTimeout(()=>{try{const result=Engine.expand({...event,title:'preview'}),dates=result.occ;summary.textContent=tr('Iš viso ','Total ')+dates.length+tr(' įvykių · ',' events · ')+dateDisplay(dates[0].date)+' — '+dateDisplay(dates.at(-1).date);$('periodEndHint').textContent=event.repeatEnd==='period'?tr('Laikotarpis iki ','Period through ')+dateDisplay(Engine.periodUntil(event.startDate,event.repeatLength,event.repeatUnit)):'';}catch(err){summary.textContent=words['error_'+err.message]?t('error_'+err.message):tr('Patikrinkite pasikartojimo nustatymus.','Check recurrence settings.');}},150);}}
  else{clearTimeout(recurrenceTimer);recurrenceKey='';summary.textContent='';}
  $('repeatEnd').querySelector('[value="window"]').hidden=$('repeatEnd').value!=='window';for(const radio of document.querySelectorAll('[name=repeatEndChoice]')){radio.checked=radio.value===$('repeatEnd').value;radio.disabled=$('repeatEnd').disabled;}
  for(const button of $('eventColorPalette').children){button.setAttribute('aria-pressed',String(button.dataset.color===$('eventColor').value));button.setAttribute('aria-label',$('eventColor').options[Number(button.dataset.color)].textContent);}
 }
 window.ICS_QA_REFRESH=()=>refresh();window.ICS_QA_FORCE=()=>refresh(true);
 window.ICS_APPLY_DEFAULTS=(before)=>{if(before){$('zone').value=$('defaultZone').value;return;}$('zoneMode').value=$('settingsZoneMode').value;$('gap').value=$('settingsGap').value;if($('settingsDurationMode').value==='calendar'&&!$('allDay').checked){$('durationMode').value='calendar';$('durationUnit').value='1440';$('duration').value=1;updateEnd();}else $('durationMode').value='elapsed';};
 $('applyTimeDefaults').onclick=()=>{if(!confirm(tr('Taikyti numatytąsias laiko taisykles ir šiam įvykiui? Patikrinkite jo laiką.','Apply default time rules to this event? Check its time.')))return;const old=$('zone').value;$('zoneMode').value=$('settingsZoneMode').value;$('gap').value=$('settingsGap').value;$('zone').value=$('defaultZone').value;oldZone=old;sync('zone');if(!$('allDay').checked){$('durationMode').value=$('settingsDurationMode').value;sync('durationMode');}invalidate();visibility();preview();home();};
 function desktop(on){if(mq.matches)return;document.body.classList.toggle('desktop-settings',on);window.scrollTo(0,0);}
 window.ICS_DESKTOP_SETTINGS=desktop;
 function home(){if(mq.matches)window.ICS_MOBILE_HOME?.();else desktop(false);}
 $('desktopSettings').addEventListener('click',ev=>{ev.preventDefault();desktop(true);});for(const id of ['mobileGoogleStatus','mobileAIStatus'])$(id).addEventListener('click',()=>{if(!mq.matches)desktop(true);});
 $('settingsBack').onclick=home;$('homeBrand').addEventListener('click',home);
 $('backTop').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
 // Keep settings separate on desktop, with one shared form and no reload.
 mq.addEventListener('change',()=>{if(mq.matches)document.body.classList.remove('desktop-settings');});
 const jump=$('integrations').querySelector('a[href="#googleIntegration"]');jump.addEventListener('click',()=>{if(!mq.matches){desktop(false);requestAnimationFrame(()=>$('googleIntegration').scrollIntoView());}});
 const colors=['#7986cb','#33b679','#8e24aa','#e67c73','#f6bf26','#f4511e','#039be5','#616161','#3f51b5','#0b8043','#d50000'];
 colors.forEach((color,i)=>{const b=document.createElement('button');b.type='button';b.dataset.color=String(i+1);b.style.background=color;b.setAttribute('aria-label',$('eventColor').options[i+1].textContent);b.onclick=()=>{$('eventColor').value=b.dataset.color;$('eventColor').dispatchEvent(new Event('change',{bubbles:true}));};$('eventColorPalette').append(b);});
 // A contact can also be added by email without invoking People API.
 const search=$('searchContacts'),orig=search.onclick;
 search.onclick=async()=>{const v=$('contactQuery').value.trim();if(/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(v)){const list=$('attendees').value.split(/[\s,;]+/).filter(Boolean);if(!list.includes(v))list.push(v);$('attendees').value=list.join('\n');$('contactsStatus').textContent=tr('Dalyvis pridėtas.','Attendee added.');$('contactQuery').value='';invalidate();preview();return;}await orig();};
 $('contactQuery').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();search.click();}});
 // Dismiss messages independently; successful generic notices time out.
 function attachMessages(){for(const id of ['feedback','googleStatus','contactsStatus','ai-status','importStatus','ai-settings-status']){
  const el=$(id);if(!el||el.dataset.dismissAttached)continue;el.dataset.dismissAttached='1';const close=document.createElement('button');close.type='button';close.className='message-close subbutton';close.textContent='×';close.setAttribute('aria-label','Uždaryti / Close');close.hidden=true;el.after(close);let timer;
  const update=()=>{clearTimeout(timer);close.hidden=!el.textContent.trim();if(el.classList.contains('success'))timer=setTimeout(()=>{el.textContent='';},5000);};close.onclick=()=>{el.textContent='';};new MutationObserver(update).observe(el,{childList:true,subtree:true,characterData:true});update();
 }}attachMessages();new MutationObserver(attachMessages).observe($('aiSettingsMount'),{childList:true,subtree:true});new MutationObserver(attachMessages).observe($('aiAnalysisMount'),{childList:true});
 $('zone').value=$('defaultZone').value;oldZone=$('zone').value;initialize();window.ICS_APPLY_DEFAULTS(false);visibility();preview();refresh(true);
})();
