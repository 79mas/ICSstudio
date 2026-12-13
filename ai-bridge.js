/* Loaded after app.js; integrates with existing validation and preview. */
window.ICS_AI_APPLY=function(fields){
 if(typeof saving!=='undefined'&&saving)throw Error('busy');
 const own=k=>Object.prototype.hasOwnProperty.call(fields,k);
 const ids=['title','description','location','url','organizer','zone','startDate','startTime','endDate','endTime','startFold','endFold','durationMode','durationUnit','duration'];
 const before=Object.fromEntries(ids.map(k=>[k,$(k).value]));
 const beforeAll=$('allDay').checked;
 try{
 for(const k of ['title','description','location','url','organizer'])if(own(k))$(k).value=fields[k];
 const temporal=['zone','startDate','startTime','endDate','endTime','allDay','durationMinutes'].some(own);
 if(temporal){
  if(own('zone')){if(!Array.from($('zone').options).some(o=>o.value===fields.zone))throw Error('zone');$('zone').value=fields.zone;}
  if(own('allDay'))$('allDay').checked=fields.allDay;else if(own('startTime')||own('endTime')||own('durationMinutes'))$('allDay').checked=false;
  if($('allDay').checked&&(own('startTime')||own('endTime')||own('durationMinutes')))throw Error('allDay');
  if(beforeAll!==$('allDay').checked){$('duration').value=1;$('durationUnit').value=$('allDay').checked?'1440':'60';$('durationMode').value='elapsed';}
  if(own('startDate'))$('startDate').value=fields.startDate;
  if(own('startTime'))$('startTime').value=fields.startTime;
  if(own('durationMinutes')){$('durationMode').value='elapsed';$('durationUnit').value='1';$('duration').value=fields.durationMinutes;}
  if(['startDate','startTime','zone','allDay','durationMinutes'].some(own)||beforeAll!==$('allDay').checked)updateEnd();
  if(own('endDate'))$('endDate').value=fields.endDate;
  if(own('endTime'))$('endTime').value=fields.endTime;
  if(own('endDate')||own('endTime'))durationFromEnd();
 }
 }catch(err){for(const [k,v] of Object.entries(before))$(k).value=v;$('allDay').checked=beforeAll;visibility();foldField('start');foldField('end');preview();throw err;}
 timeError='';$('timeFeedback').textContent='';imported=true;oldZone=$('zone').value;invalidate();visibility();foldField('start');foldField('end');preview();window.ICS_QA_FORCE?.();
};
