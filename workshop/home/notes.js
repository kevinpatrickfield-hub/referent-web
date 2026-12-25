/* notes for stream and drop (Kevin, Dec 25): the one exception to "no notifications". Only someone who has said they can come sees the
   question, on that page, and nothing is sent unless they touch it. stream: when the date is set, and on the day; drop: on the day; and once more
   if a date they know changes. A touch on the same words stops them.
   On an iPhone this works only when referent is opened from the Home Screen; where it can't work, the question isn't shown.
   What leaves the phone: its push address, made by the phone for this app alone, with the random id its vote or its yes already has.
   The service is referent-light's droplet (src/notes.js), which deletes it when it's no longer needed. notes-sw.js shows the note.
   For stream.js and drop.js: can(); ask(k,id,after), from inside the touch, after: what must reach the service first; stop(k,id). Both give back '' or what to say.
   It can always be asked again (Kevin, Dec 25: "it wouldn't let me anymore"): on(x) is false once the phone has turned them off; anew() lets go of a question
   the phone never answered; and nothing waits for longer than LONG. Once refused, a phone won't ask again by itself, so the words say where to turn it on. */
(function(){
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev';
const COPY='referent-workshop-notes'.split('-')[1],FAIL='not kept. no connection? touch it again.',LONG=20e3;
const APP=(document.querySelector('meta[name="apple-mobile-web-app-title"]')||{}).content||'referent',OFF=/iPhone|iPad/.test(navigator.userAgent)?`notifications are off. allow them for ${APP} in your phone’s settings, then touch this again.`:'notifications are off. allow them in your phone’s settings, then touch this again.';
let let_=null;const soon=p=>Promise.race([p,new Promise((_,no)=>setTimeout(no,LONG))]);
const post=async b=>{const r=await fetch(SERVER+'/notes',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({copy:COPY,...b})});if(!r.ok)throw r};
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function address(){const key=(await (await fetch(SERVER+'/notes',{cache:'no-store'})).json()).key;await navigator.serviceWorker.register('notes-sw.js');const reg=await navigator.serviceWorker.ready;
  let s=await reg.pushManager.getSubscription();if(s&&s.options&&s.options.applicationServerKey&&b64(s.options.applicationServerKey)!==key){await s.unsubscribe();s=null} /* made for another key: it could never arrive */
  if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});const j=s.toJSON();return {endpoint:j.endpoint,keys:{p256dh:j.keys.p256dh,auth:j.keys.auth}}}
window.referentNotes={
  can:()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window,
  on:x=>!!x&&(!('Notification' in window)||Notification.permission==='granted'),
  anew(){if(let_)let_(Notification.permission)}, /* a touch on the page means the phone's own question has gone */
  async ask(k,id,after){let p='';try{p=await Promise.race([Notification.requestPermission(),new Promise(ok=>let_=ok)])}catch(e){}let_=null; /* first, while the touch still counts */
    if(p!=='granted')return p==='denied'?OFF:'not turned on. touch it again to be asked again.';
    try{await soon((async()=>{const sub=await address();await after;await post({k,id,sub})})());return ''}catch(e){return FAIL}},
  async stop(k,id){try{await soon(post({k,id,sub:null}));return ''}catch(e){return FAIL}}};
/* a touch on a note opens its page. Kept for a moment, since opening may first load a newer version */
const KEY='referent-workshop-note-go',m=/^#note-(stream|drop)$/.exec(location.hash);
if(m){try{sessionStorage.setItem(KEY,m[1])}catch(e){}history.replaceState(null,'',location.pathname+location.search)}
let left='';try{left=sessionStorage.getItem(KEY)||''}catch(e){}
if(left)addEventListener('load',()=>setTimeout(()=>{try{sessionStorage.removeItem(KEY)}catch(e){}window.referentNoteGo(left)},1800));
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.note)window.referentNoteGo(e.data.note)});
})();
