/* Keep installed apps current without deleting local progress or portrait cache. */
(() => {
  const current = document.querySelector('meta[name="app-version"]')?.content || '3.2';
  const supported = 'serviceWorker' in navigator && window.isSecureContext;
  const root = new URL('./',location.href);
  let registration, checking = false, lastCheck = 0, reloading = false;
  const numeric = v => /^\d+(?:\.\d+)*$/.test(v) ? v.split('.').map(Number) : [];
  function newer(candidate,base){
    const a=numeric(candidate),b=numeric(base);
    if(!a.length||!b.length)return false;
    for(let i=0;i<Math.max(a.length,b.length);i++){const n=(a[i]||0)-(b[i]||0);if(n)return n>0}
    return false;
  }
  function refresh(version) {
    if (reloading || document.visibilityState === 'hidden') return;
    // A CDN may publish the manifest before HTML. Avoid a refresh loop and retry later.
    try {
      const key='marvelatlas.update.attempt';
      const prior=JSON.parse(sessionStorage.getItem(key)||'null');
      if(prior?.version===version && Date.now()-prior.time<60000)return;
      sessionStorage.setItem(key,JSON.stringify({version,time:Date.now()}));
    } catch (_) {}
    reloading=true;
    location.reload();
  }
  async function check(force=false) {
    if (document.visibilityState==='hidden'||checking||reloading||navigator.onLine===false) return;
    if(!force&&Date.now()-lastCheck<6000)return;
    checking=true;lastCheck=Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),8000);
    try {
      const url=new URL('version.json',root);
      url.searchParams.set('_',String(Date.now()));
      const result=await fetch(url,{cache:'no-store',credentials:'same-origin',signal:controller.signal});
      if(!result.ok)return;
      const manifest=await result.json(),latest=String(manifest.version||'');
      if(newer(latest,current)){
        // Network-first HTML and versioned CSS/JS ensure a coherent revision on reload.
        if(registration)registration.update().catch(()=>{});
        refresh(latest);
      } else if(registration) registration.update().catch(()=>{});
    } catch (_) { /* Offline: keep the existing version and all local data. */ }
    finally { clearTimeout(timeout); checking=false; }
  }
  if(supported){
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
      .then(reg=>{registration=reg;check(true);}).catch(()=>{check(true);});
    navigator.serviceWorker.addEventListener('controllerchange',()=>check(true));
  }
  check(true);
  window.addEventListener('pageshow',()=>check(true));
  window.addEventListener('focus',()=>check());
  window.addEventListener('online',()=>check(true));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check(true)});
  window.setInterval(()=>check(),120000);
})();
