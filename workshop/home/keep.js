/* keep (Dec 22): save everything this copy of referent holds on this phone into one file the person keeps, and read it back.
   Everything: the saved journeys and settings (localStorage) and the photos and recordings (IndexedDB), with nothing sent anywhere.
   The names below are this copy's own; the workshop copy's build rewrites them, so the two copies never mix.
   A file from the other copy can be restored here too: its names are mapped onto this copy's. */
(function(){
const LS=['referent-workshop-gather-','referent-workshop-flow-1','referent-workshop-dream-','referent-workshop-timer-','referent-workshop','referent-wonder-mode']; /* key prefixes. A file is read back by each one's place here, so add only at the end */
const DBS=['referent-workshop-look','referent-workshop-ft-look','referent-workshop-research','referent-workshop-gather-letters','referent-workshop-dream','referent-workshop-ft-rest-said'];
const COPY=LS[4]; /* names this copy: referent-home, or referent-workshop */
const mine=k=>LS.some(p=>k.startsWith(p));

/* blobs inside stored values become base64, and back */
const b64=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]||'');f.readAsDataURL(b)});
async function pack(v){if(v instanceof Blob)return {__blob:await b64(v),type:v.type};
  if(v instanceof ArrayBuffer)return {__ab:await b64(new Blob([v]))};
  if(Array.isArray(v)){const o=[];for(const x of v)o.push(await pack(x));return o}
  if(v&&typeof v==='object'&&!(v instanceof Date)){const o={};for(const k in v)o[k]=await pack(v[k]);return o}return v}
function unpack(v){if(Array.isArray(v))return v.map(unpack);
  if(v&&typeof v==='object'){if(typeof v.__blob==='string'){const s=atob(v.__blob),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:v.type||''})}
    if(typeof v.__ab==='string'){const s=atob(v.__ab),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer}
    const o={};for(const k in v)o[k]=unpack(v[k]);return o}return v}

const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function exists(name){if(indexedDB.databases){try{return (await indexedDB.databases()).some(d=>d.name===name)}catch(e){}}return true}
async function dumpDB(name){if(!(await exists(name)))return null;
  const db=await new Promise((ok,no)=>{const r=indexedDB.open(name);let fresh=false;r.onupgradeneeded=()=>{fresh=true};r.onsuccess=()=>ok(fresh?null:r.result);r.onerror=()=>no(r.error)});
  if(!db){indexedDB.deleteDatabase(name);return null} /* it didn't exist: opening made an empty one, so take it away again */
  const out={version:db.version,stores:{}};
  for(const s of db.objectStoreNames){const st=db.transaction(s).objectStore(s),rows=[];
    await new Promise((ok,no)=>{const c=st.openCursor();c.onsuccess=()=>{const cur=c.result;if(!cur){ok();return}rows.push([cur.primaryKey,cur.value]);cur.continue()};c.onerror=()=>no(c.error)});
    const packed=[];for(const [k,v] of rows)packed.push([k,await pack(v)]);
    out.stores[s]={keyPath:st.keyPath,auto:st.autoIncrement,indexes:[...st.indexNames].map(n=>{const i=st.index(n);return [n,i.keyPath,{unique:i.unique,multiEntry:i.multiEntry}]}),rows:packed}}
  db.close();return out}
async function loadDB(name,d){ /* clears and refills the stores in place, so a page that has the database open doesn't block it */
  let db=await req(indexedDB.open(name));const missing=Object.keys(d.stores).filter(x=>!db.objectStoreNames.contains(x));
  if(missing.length){const v=db.version+1;db.close();db=await new Promise((ok,no)=>{const r=indexedDB.open(name,v);r.onupgradeneeded=()=>{const x=r.result;
    missing.forEach(n=>{const o=d.stores[n],st=x.createObjectStore(n,o.keyPath!=null?{keyPath:o.keyPath,autoIncrement:!!o.auto}:{autoIncrement:!!o.auto});(o.indexes||[]).forEach(([m,kp,opt])=>st.createIndex(m,kp,opt))})};
    r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error('blocked'))})}
  for(const s of db.objectStoreNames){const o=d.stores[s];const tx=db.transaction(s,'readwrite'),st=tx.objectStore(s);st.clear();
    if(o)o.rows.forEach(([k,v])=>{if(o.keyPath!=null)st.put(unpack(v));else st.put(unpack(v),k)});await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})}
  db.close()}
async function clearDB(name){if(!(await exists(name)))return;const db=await req(indexedDB.open(name));
  for(const s of db.objectStoreNames){const tx=db.transaction(s,'readwrite');tx.objectStore(s).clear();await new Promise(ok=>{tx.oncomplete=ok;tx.onerror=ok})}db.close()}

async function snapshot(){const ls={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(mine(k))ls[k]=localStorage.getItem(k)}
  const idb={};for(const n of DBS){const d=await dumpDB(n);if(d)idb[n]=d}
  return {app:'referent',copy:COPY,names:{ls:LS,dbs:DBS},saved:new Date().toISOString(),ls,idb}}
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};

/* save: share the file where the phone can (Save to Files, Mail, AirDrop), or download it */
async function save(){const s=await snapshot();const name='referent '+(COPY==='referent-workshop'?'':'workshop ')+stamp()+'.json';
  const file=new File([JSON.stringify(s)],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:name});return 'shared'}catch(e){if(e&&e.name==='AbortError')return 'cancelled'}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return 'downloaded'}

/* restore: replaces what this copy holds on this phone with the file's. A file from the other copy is mapped onto this one's names */
function mapper(s){const L=(s.names&&s.names.ls)||['referent-workshop-gather-','referent-workshop-flow-1','referent-workshop-dream-','referent-workshop-timer-','referent-workshop'],D=(s.names&&s.names.dbs)||DBS;
  return {ls:k=>{const i=L.findIndex(p=>k.startsWith(p));return i<0?null:LS[i]+k.slice(L[i].length)},db:n=>{const i=D.indexOf(n);return i<0?null:DBS[i]}}}
async function restore(file){let s;try{s=JSON.parse(await file.text())}catch(e){s=null}if(!s||s.app!=='referent'||!s.ls)throw new Error('not a referent file');
  const m=mapper(s);
  Object.keys(localStorage).filter(mine).forEach(k=>localStorage.removeItem(k));
  for(const k in s.ls){const n=m.ls(k);if(n)localStorage.setItem(n,s.ls[k])}
  for(const n of DBS){const f=Object.keys(s.idb||{}).find(x=>m.db(x)===n);if(f)await loadDB(n,s.idb[f]);else await clearDB(n)}
  return s.saved}

window.referentKeep={save,restore,snapshot,copy:COPY};
})();
