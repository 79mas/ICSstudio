(()=>{
 let deferred=null,registration=null,updateRequested=false,checking=false;
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const tr=(a,b)=>document.documentElement.lang==='en'?b:a;
 function init(){
  const $=id=>document.getElementById(id),b=$('installApp'),hint=$('installHint'),notice=$('pwaUpdateNotice'),message=$('pwaUpdateText'),apply=$('pwaApplyUpdate');
  if(!b||!notice)return;
  let timer;const show=(a,c,canApply=false)=>{clearTimeout(timer);notice.hidden=false;message.textContent=tr(a,c);apply.hidden=!canApply;if(!canApply)timer=setTimeout(()=>{notice.hidden=true;},5000);};$('pwaDismiss').onclick=()=>{clearTimeout(timer);notice.hidden=true;};
  const updateInstall=()=>{b.hidden=standalone();};updateInstall();
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;updateInstall();});
  window.addEventListener('appinstalled',()=>{deferred=null;b.hidden=true;hint.hidden=true;});
  b.onclick=async()=>{if(deferred){const p=deferred;deferred=null;await p.prompt();await p.userChoice;updateInstall();}else{hint.hidden=false;hint.textContent=tr('Chrome: ⋮ → Pridėti prie pagrindinio ekrano / Įdiegti programą. Safari: Bendrinti → Pridėti prie pagrindinio ekrano.','Chrome: ⋮ → Add to Home screen / Install app. Safari: Share → Add to Home Screen.');}};
  const waiting=()=>{if(registration?.waiting&&navigator.serviceWorker.controller){show('Yra nauja ICS Studio versija. Išsaugokite pradėtą įvykį prieš atnaujindami.','A new ICS Studio version is available. Save your current event before updating.',true);return true;}return false;};
  async function check(manual=false){
   if(checking)return;
   if(!registration){if(manual)show('Atnaujinimų tikrintuvas neprieinamas. Perkraukite programą.','Update checker unavailable. Reload the app.');return;}
   checking=true;
   try{await registration.update();if(!waiting()&&manual)show(registration.installing?'Nauja versija siunčiama.':'Naujesnės versijos nerasta.',registration.installing?'Downloading update.':'No newer version found.');}
   catch{if(manual)show('Nepavyko patikrinti atnaujinimų. Patikrinkite interneto ryšį.','Could not check for updates. Check your connection.');}
   finally{checking=false;}
  }
  $('checkUpdate').onclick=() => check(true);$('mobileCheckUpdate').onclick=()=>check(true);
  apply.onclick=()=>{
   if(!registration?.waiting)return;
   if(!confirm(tr('Atnaujinti dabar? Neišsaugoti įvykio duomenys bus prarasti. API raktai ir nustatymai liks.','Update now? Unsaved event data will be lost. Saved API keys and settings will remain.')))return;
   updateRequested=true;apply.disabled=true;registration.waiting.postMessage({type:'ICS_ACTIVATE_UPDATE'});
  };
  if('serviceWorker'in navigator){
   navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updateRequested){location.reload();}else if(registration){show('Programos atnaujinimas paruoštas. Išsaugokite įvykį ir iš naujo atverkite programą.','App update ready. Save your event and reopen the app.');}});
   navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
    registration=reg;waiting();
    const track=worker=>worker?.addEventListener('statechange',()=>{if(worker.state==='installed')waiting();});
    track(reg.installing);reg.addEventListener('updatefound',()=>track(reg.installing));
    check();
   }).catch(()=>{});
   document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check();});
   window.addEventListener('online',()=>check());
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();