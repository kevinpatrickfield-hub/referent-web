/* notes from stream and drop, on this phone (Kevin, Dec 25): registered only when someone asks for them (notes.js), and it does nothing else;
   it never touches how the app loads. A note says which it is, what happened and when; the words are made here, in the phone's own time zone. */
const hour=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(':00','').replace(/\s/g,'');
const day=t=>{const d=new Date(t),n=new Date();if(d.toDateString()===n.toDateString())return 'today';n.setDate(n.getDate()+1);return d.toDateString()===n.toDateString()?'tomorrow':d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}).toLowerCase()};
const SAY={stream:{set:'the date is set: ',moved:'the date has changed: ',day:''},drop:{set:'the next one is set: ',moved:'the next one has moved: ',day:''}};
self.addEventListener('push',e=>{let m={};try{m=e.data.json()}catch(_){}
  const k=m.k==='drop'?'drop':'stream',s=SAY[k][m.what],again=k==='drop'&&m.what!=='day'; /* a drop's new time needs a new yes */
  const body=s==null||!m.at?'there’s news.':s+day(m.at)+', '+hour(m.at)+'.'+(again?' can you still come?':'');
  e.waitUntil(self.registration.showNotification(k==='drop'?'drop':'stream',{body,tag:'referent-'+k,icon:'icon-192.png',data:{k}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const k=e.notification.data&&e.notification.data.k||'stream';
  e.waitUntil((async()=>{const l=await self.clients.matchAll({type:'window',includeUncontrolled:true}),c=l.find(x=>x.url.startsWith(self.registration.scope));
    if(c){try{await c.focus()}catch(_){}c.postMessage({note:k});return}
    await self.clients.openWindow('./#note-'+k)})())});
