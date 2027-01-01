/* readings (Kevin, Dec 31): talks by Samaneri Jayasāra, from Wisdom of the Masters, used with her permission. In the cup, under the word readings,
   and in a flow, where the cup is their sign. The sound is in sounds/readings, once for every copy of the app, exactly as she published it, not compressed again (5.05: Kevin heard the difference); each file begins with 5 seconds
   of silence (LEAD), so in a flow the opening bells ring first. s: how long the reading is, in seconds, without that silence.
   referentReadings.LIST; get(id); tag(id): its short name, WotM #3 (Kevin, Jan 1); mins(id): whole minutes a flow gives it, the silence included; url(id);
   say(id, at, fail): play from at seconds into the file, on a touch, as iPhone requires; stop(); playing(); at(); el(): the one player */
(function(){
const LEAD=5,LIST=[
  {id:'nisargadatta',n:5,t:'effortlessly, just be',by:'Nisargadatta',s:780},
  {id:'siddharameshwar',n:4,t:'reality does not come and go',by:'Siddharameshwar',s:1450},
  {id:'attar',n:3,t:'the dream of this world',by:'Attar',s:662},
  {id:'anandamayi',n:2,t:'the supreme quest',by:'Anandamayi Ma',s:806},
  {id:'khenpo',n:1,t:'understanding emptiness',by:'Khenpo Tsultrim Gyamtso',s:1080}]; /* newest first; n: its number, from the oldest, so a new one takes the next and the others keep theirs */
const BASE=location.pathname.replace(/(\/(src|workshop))?\/(home|flow)\/[^/]*$/,'')+'/sounds/readings/';
const get=id=>LIST.find(x=>x.id===id)||LIST[0];
let el=null,cur='',want=null;
/* the place is set once the file says how long it is: before that iPhone ignores it */
function seek(){if(want==null||!el||!el.readyState)return;const t=want();want=null;if(t<el.duration&&Math.abs(el.currentTime-t)>.4)el.currentTime=t}
window.referentReadings={LIST,LEAD,get,tag:id=>'WotM #'+get(id).n,url:id=>BASE+get(id).id+'.mp3',mins:id=>Math.ceil((get(id).s+LEAD)/60),
  el(){if(!el){el=document.createElement('audio');el.id='rdA';el.setAttribute('playsinline','');el.preload='none';el.addEventListener('loadedmetadata',seek);document.body.appendChild(el)}return el},
  say(id,at,fail){const a=this.el(),u=this.url(id),clock=typeof at==='function';try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    if(cur!==u||a.error){a.src=u;cur=u}want=clock?at:()=>at||0;seek();
    try{if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:get(id).t,artist:'Samaneri Jayasāra'})}catch(e){}
    const q=a.play();if(q&&q.catch)q.catch(e=>{if(e.name!=='AbortError'&&fail)fail(e)})},
  stop(){want=null;if(el&&!el.paused)el.pause()},playing:()=>!!el&&!el.paused&&!el.ended,at:()=>el?want?want():el.currentTime:0};
})();
