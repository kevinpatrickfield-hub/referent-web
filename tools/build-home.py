#!/usr/bin/env python3
"""Make home/arrive.html: arrive as they live inside
the combined app (home/index.html), each with its own saved data. Inside the combined app each one runs
in a frame exactly the Light Phone's size (360 x 413), so the iPhone tests what the Light Phone will show.
Run after every change to index.html:
    python3 tools/build-home.py
"""
import pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
out = root / "home"
out.mkdir(exist_ok=True)

EMB = "window.parent!==window"

def build(src, dst, swaps):
    s = (root / src).read_text()
    for a, b, *n in swaps:
        n = n[0] if n else 1
        if s.count(a) != n:
            sys.exit(f"build-home ({src}): expected {n} of {a!r}, found {s.count(a)}")
        s = s.replace(a, b)
    (out / dst).write_text(s)
    print("home/" + dst + " written")

# shared by all three: no add-to-home-screen or volume pop-ups inside (home shows them once),
# and the corner name takes you home (it stands in for the Light Phone's back)
HINT = ("  if(ios&&!standalone){", f"  if({EMB}){{}}else if(ios&&!standalone){{")
HOME = "if({e}){{parent.referentHome();return}}".format(e=EMB)

build("index.html", "arrive.html", [
    ("K='referent-web-1'", "K='referent-home-arrive'"),
    ("localStorage.getItem('referent-vol')", "localStorage.getItem('referent-home-vol')"),
    ("localStorage.setItem('referent-vol','1')", "localStorage.setItem('referent-home-vol','1')"),
    ("localStorage.removeItem('referent-vol')", "localStorage.removeItem('referent-home-vol')"),
    HINT,
    # the stone at the Light Phone's size: its ring is 288 dp across there (stone 128 dp x 2.25)
    ("#stone{width:min(94vw,440px,62vh);height:auto;overflow:visible}",
     "#stone{width:min(94vw,440px,62vh);height:auto;overflow:visible}\nhtml.in #stone{width:288px;transform:translateY(-26.5px)}\nhtml.in #how{bottom:0;left:2px;padding:8px 12px}html.in #how span{width:22px;height:26px;font-size:24px}html.in #name{bottom:0;right:2px;padding:12px}html.in #name span{font-size:12px}"),
    ("<body>\n", "<body>\n<script>if(window.parent!==window)document.documentElement.classList.add('in')</script>\n"),
    # the name is always there (outside a sit), so home is always a tap away
    ("$('name').hidden=sitting||!!noteFor||!$('review').hidden||!(!J.start||countToday()>=SITS);$('name').classList.toggle('off',!!J.nameHidden);",
     "$('name').hidden=sitting||!!noteFor||!$('review').hidden||(!(" + EMB + ")&&!(!J.start||countToday()>=SITS));$('name').classList.toggle('off',!(" + EMB + ")&&!!J.nameHidden);"),
    ("$('name').onclick=()=>{", "$('name').onclick=()=>{" + HOME),
    # arrive's sign in the family is the open circle (Dec 14): the window's dot becomes a ring, dark grey, white once the day is complete
    ('<circle id="winLine" cx="${WX}" cy="${WY}" r="${DOTR}" fill="var(--soft)" stroke="none" style="transition:opacity .9s ease,fill .9s ease"/>',
     '<circle id="winLine" cx="${WX}" cy="${WY}" r="${DOTR}" fill="none" stroke="#4a4845" stroke-width="3.4" style="transition:opacity .9s ease,stroke .9s ease"/>'),
    ("$('winLine').style.fill=full?'var(--ink)':'var(--soft)';", "$('winLine').style.stroke=full?'var(--ink)':'#4a4845';"),
    # tester mode (the combined app's default): quick test and 10-second sits; the buttons live in the bar under the screen
    ("\nJ.short=false;\n", "\nJ.short=false;\nif(window.parent!==window&&!!parent.referentTester){J.quick=true;J.short=true}\n"),
    ("</style>\n</head>", "html.in #quick{display:none!important}\n</style>\n</head>"),
    # the open circle: bigger than the old dot (Dec 14), with a thicker line
    ("DOTR=WR*.63,", "DOTR=WR*.86,"),
    # the hold draws around the open circle itself (not a second ring outside it), and the breath stays inside it
    ("CIRC=2*Math.PI*(WR-1.4);", "CIRC=2*Math.PI*DOTR;"),
    ('<circle id="wHold" cx="${WX}" cy="${WY}" r="${WR-1.4}" fill="none" stroke="var(--ink)" stroke-width="3"',
     '<circle id="wHold" cx="${WX}" cy="${WY}" r="${DOTR}" fill="none" stroke="var(--ink)" stroke-width="3.8"'),
    ('<circle id="wBreath" cx="${WX}" cy="${WY}" r="${WR-4}"', '<circle id="wBreath" cx="${WX}" cy="${WY}" r="${DOTR-3}"'),
    # the tester's 'play the sign'
    ("\nrender();\n}\n</script>", "\n/* the tester's 'play the sign': the hold's animation on its own, then back */\nwindow.demoSign=()=>{const t0=performance.now();const step=()=>{const p=Math.min(1,(performance.now()-t0)/3000);(p=>{if(!sitting)setHold(p)})(p);if(p<1)requestAnimationFrame(step);else setTimeout(()=>{if(!sitting)setHold(0)},1400)};requestAnimationFrame(step)};\n" + "render();\n}\n</script>"),
    # the tester's 'play the opening'
    ("\nrender();\n}\n</script>", "\n/* the tester's 'play the opening': the hold that begins a journey, then the opening. A journey under way is set aside for it and put back afterwards */\nconst runP=(ms,f,done)=>{const t0=performance.now();const st=()=>{const p=Math.min(1,(performance.now()-t0)/ms);f(p);if(p<1)requestAnimationFrame(st);else done&&done()};requestAnimationFrame(st)};\nwindow.demoOpening=()=>{if(starting||sitting)return;const keep=J.start?JSON.stringify(J):null;J=Object.assign(blank(),{seenHow:true,quick:J.quick,short:J.short,m61:true});render();runP(BEGIN_HOLD,p=>setHold(p),()=>{setHold(1);beginAnim();if(keep)setTimeout(()=>{J=Object.assign(blank(),JSON.parse(keep));save();render()},19000)})};\n" + "render();\n}\n</script>"),
    # --- matching the Light tester 0.12-0.13 (Dec 15) ---
    # no writing after a sit (noticing belongs to glimpse now): the screen goes to black and the stone comes back
    ("  setTimeout(openNote,2200);\n", "  if(" + EMB + ")setTimeout(()=>closeNote(false),1400);else setTimeout(openNote,2200);\n"),
    # no fade after a pause (Kevin, Dec 16): the stone stays, and the pause's circle fills in
    ("  noteFor={k:kd,m};hideOne=true;veiled=true;\n",
     "  if(" + EMB + "){hideOne=true;render();const n=countToday(),fresh=n>lastCount;lastCount=n;"
     "setTimeout(()=>{hideOne=false;render();if(J.closed||!fresh||n>SITS)return;const c=$('s'+(n-1));c.style.transformBox='fill-box';c.style.transformOrigin='center';"
     "c.style.transition='none';c.style.transform='scale(0)';void c.getBoundingClientRect();c.style.transition='transform 1.4s cubic-bezier(.3,.6,.3,1)';c.style.transform='scale(1)';"
     "setTimeout(()=>{c.style.transition='';c.style.transform=''},1500);if(n===SITS&&!(revealing&&vis===0))setTimeout(celebrate,1200)},900);return}\n"
     "  noteFor={k:kd,m};hideOne=true;veiled=true;\n"),
    # Kevin's sounds (Dec 18): his bell after each pause, his 7th bell when the day is complete; a missed bell repeats every 9 s so it rings out
    ("function audio(){", "const SNDS=['bell','arrive-day'];\n" + '/* Kevin\'s sounds (Dec 18), from the Nord. Played as plain audio, the way music plays, not through Web Audio (v0.97: Web Audio\n   sounded distorted on Kevin\'s iPhone). AAC where the browser has it, else MP3. The first touch starts and stops each one,\n   so iOS lets it play later on its own; until then the old synthesized sound plays */\nconst SND={},SNDB=/\\/(home|colour)\\//.test(location.pathname)?\'../sounds/\':\'sounds/\',SNDX=(()=>{try{return document.createElement(\'audio\').canPlayType(\'audio/mp4; codecs="mp4a.40.2"\')?\'.m4a\':\'.mp3\'}catch(e){return \'.mp3\'}})();\nfunction loadSnd(){if(loadSnd.on)return;loadSnd.on=1;SNDS.forEach(n=>{try{const a=new Audio(SNDB+n+SNDX);a.preload=\'auto\';a.setAttribute(\'playsinline\',\'\');SND[n]=a;const p=a.play();a.pause();a.currentTime=0;if(p&&p.catch)p.catch(()=>{})}catch(e){}})}\nfunction playSnd(n){const a=SND[n];if(!a||a.readyState<2)return false;try{a.pause();a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){return false}return true}\n' + "function audio(){loadSnd();"),
    ("function bell(){if(!ac)return;", "function bell(n){if(playSnd(n||'bell'))return;if(!ac)return;"),
    ("save();bell();buzz(400);if(!J.quick)ringUntilTouched();", "save();const dayDone=countToday()>=SITS;bell(dayDone?'arrive-day':'bell');buzz(400);if(!J.quick)ringUntilTouched(dayDone?'arrive-day':'bell');"),
    ("function ringUntilTouched(){stopRing();let n=0;ringT=setInterval(()=>{if(document.hidden)return;if(++n>20){stopRing();return}bell();buzz(300)},3000)}",
     "function ringUntilTouched(snd){stopRing();let n=0;ringT=setInterval(()=>{if(document.hidden)return;if(++n>6){stopRing();return}bell(snd);buzz(300)},9000)}"),
    # the corner shows just the practice's word
    ("<span>referent · arrive</span>", "<span>arrive</span>"),
    # let go of a hold and its white line winds back round the circle
    ("function setHold(p){", "let holdP=0;\nfunction windBack(){const from=holdP,t0=performance.now();const f=t=>{if(holding)return;const e=Math.min(1,(t-t0)/(500*from+80));setHold(from*(1-e*(2-e)));if(e<1)requestAnimationFrame(f)};requestAnimationFrame(f)}\nfunction setHold(p){holdP=p;"),
    ("cancelAnimationFrame(holdRaf);setHold(sitting||starting?1:0);", "cancelAnimationFrame(holdRaf);if(sitting||starting)setHold(1);else windBack();"),
    # the opening inside home: the 21 days aren't shown (none before the first week, 7 after), so the seven fade back
    # straight away instead of staying lit through an unseen wave of days (Kevin, Dec 16: "the 7 small circles stay lit")
    ("const t0=performance.now()+400,IN=3600,P=200,C=9600,H=600,F=3400,W=3.2;", "const t0=performance.now()+400,IN=3600,P=200,C=(" + EMB + ")?(willIntro()?1:4200):9600,H=600,F=3400,W=3.2;"),
    # the ? pages: no tab titles; one page, how this works
    ("</style>\n</head>", "html.in .tabs{display:none}\n</style>\n<script src=\"words.js\"></script>\n</head>"),
    ("const PAGES=[['paneHow',0],['paneHow2',1],['paneWhat',2],['paneLadder',2]];", "const PAGES=[['paneHow',0],['paneTips',0]];"), # a second page of tips, swiped to (Kevin, Dec 17); only how this works: by design, what this is and ma moved to arrive's lesson under orient (Kevin, Dec 16)
    ("const sib=PAGES.filter(p=>p[1]===tab);", "const sib=" + EMB + "?PAGES:PAGES.filter(p=>p[1]===tab);"),
    ('  </div>\n  <div class="dots" id="dots"></div>', '  <div class="pane" id="paneWord" hidden style="position:relative;flex:1;min-height:300px"></div>\n  </div>\n  <div class="dots" id="dots"></div>'),
    ("\nrender();\n}\n</script>", "\nreferentWord($('paneWord'),'ma');\nrender();\n}\n</script>"),
    # no grey circle before a journey: the hold that begins it draws the white one (Kevin, Dec 15)
    ("$('winLine').style.opacity=sitting||J.stone?0:1;", "$('winLine').style.opacity=sitting||J.stone||(" + EMB + "&&!J.start)?0:1;"),
    # the ? pages fit the Light-sized screen without scrolling (Kevin, Dec 15)
    (".about p{font-size:18px;line-height:1.6;margin:0 0 14px;color:var(--soft)}\n.about .w{color:var(--ink)}\n</style>",
     ".about p{font-size:18px;line-height:1.6;margin:0 0 14px;color:var(--soft)}\n.about .w{color:var(--ink)}\n"
     "html.in .panes{overflow:hidden}html.in .bar{height:40px}html.in .bar button{height:40px}\n"
     "html.in .steps{padding:4px 24px 0;display:flex;flex-direction:column;justify-content:center;flex:1}"
     "html.in .steps p.plain{font-size:15px;line-height:1.5;margin:0 0 18px;color:var(--soft)}html.in .steps p.undo{font-size:12px;opacity:.75;margin:0}html.in .steps h3{font-size:15px;margin:0 0 1px}html.in .steps p{font-size:13px;margin:0 0 12px;line-height:1.4}\n"
     "html.in .about{padding:0 24px 8px}html.in .about p{font-size:13px;line-height:1.45;margin:0 0 9px}\n"
     "html.in .about .word{font-size:18px;margin:14px 0 2px}html.in .about .def{font-size:14px;margin:0 0 10px}\n"
     "html.in .about .ladder{width:44%}html.in .about .tri{width:58%;margin:4px auto 12px}\n"
     "html.in .why{padding:0 24px}html.in .why p{font-size:13px;margin:0 0 12px}html.in .about .head{font-size:18px;margin:0 0 12px}\n"
     "html.in .ver{font-size:10px;padding:2px 0 6px}html.in .dots{margin:4px 0 2px}\n</style>"),
    # checkpoints (Kevin, Dec 16): 7 complete days in a row; a missed day starts the current 7 again, keeping the
    # checkpoints passed. J.cp counts them (the first unlocks become on the home)
    ("function checkEnd(){if(!J.start||J.closed)return;",
     "function checkpoint(){if(!(" + EMB + ")||!J.start||J.closed)return;const r=referentRebase({start:J.start,today:key(today()),maps:[J.sits,J.notes],complete:d=>(J.sits[d]||[]).length>=SITS});"
     "let ch=false;if(r.moved){J.start=r.start;ch=true}if(r.cp>(J.cp||0)){J.cp=r.cp;ch=true}if(ch)save()}\n"
     "window.completeDay=()=>{if(!J.start)return;const d=key(today());J.sits[d]=Array.from({length:SITS},(_,i)=>Date.now()-i*1000);save();render()};\n"
     "function checkEnd(){checkpoint();if(!J.start||J.closed)return;"),
    # the first journey begins with a single day, to learn how it works (Kevin, Dec 16): no ring that day, only the stone.
    # Once that day is complete the first 7 days fade in, day 1 white; each checkpoint (7 complete days in a row) brings
    # the next 7. J.learned is false during that first day (a journey from before this has none, and counts as learned);
    # J.wk is this journey's checkpoints; vis is how many days show
    ("function checkpoint(){",
     "let vis=-1,revealing=false;\nconst willIntro=()=>" + EMB + "&&(J.learned===false||(J.learned===undefined&&!(J.number>1)));\n"
     "const visTarget=()=>!(" + EMB + ")?DAYS:!J.start||J.learned===false?0:Math.min(DAYS,((J.wk||0)+1)*7);\n"
     "function revealDays(from,to){const t0=performance.now(),N=to-from,W=3.2,T=1400+N*230;const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};"
     "const f=t=>{const p=Math.min(1,(t-t0)/T);for(let i=from;i<to;i++){const o=sm((p*(N+W-1)-(i-from))/W).toFixed(3);$('d'+i).setAttribute('opacity',o);$('g'+i).setAttribute('opacity',o)}"
     "if(p<1)requestAnimationFrame(f);else{vis=to;revealing=false;for(let i=0;i<DAYS;i++)$('g'+i).removeAttribute('opacity');render()}};requestAnimationFrame(f)}\n"
     "function syncVis(){const t=visTarget();if(vis<0||t<vis){vis=t;return}if(t>vis&&!revealing&&!veiled&&!starting){const from=vis;revealing=true;setTimeout(()=>revealDays(from,t),from===0?2200:5200)}}\n"
     # the ? says only the next step, and changes as you go (Kevin's wording, instructions doc, Dec 17)
     # the "?" turns white whenever its line has changed since it was last opened (J.howAt; Kevin, Dec 17)
     "const anySit=()=>!!J.start&&Object.values(J.sits).some(a=>a&&a.length);\n"
     "const howStage=()=>!anySit()?0:J.learned===false?1:J.number>1?3:2;\n"
     "function howText(){const p=$('paneHow');if(!p)return;"
     "const t=['To begin, press and hold the stone for your first 3-minute moment.','7 moments in one day.','Arrive 7 times a day, 3&nbsp;weeks in a row. Miss a day, and that week resets.','Arrive 7 times a day, 21&nbsp;days in a row. Miss a day, and the journey resets.'][howStage()];"
     "p.innerHTML='<p class=\"plain\">'+t+'</p>';"
     "if(J.seenHow&&J.howAt!==undefined)document.body.classList.toggle('fresh',J.howAt!==howStage())}\n"
     "function checkpoint(){"),
    ("let ch=false;if(r.moved){J.start=r.start;ch=true}", "let ch=false;if(r.moved){J.start=r.start;ch=true}if(r.cp!==J.wk){J.wk=r.cp;ch=true}"),
    ("  checkEnd();\n  const n=shownToday(),full=n>=SITS;",
     "  checkEnd();\n  if(" + EMB + "){if(J.learned===false&&J.start&&shownAt(0)>=SITS&&!veiled){J.learned=true;save()}syncVis();howText()}\n  const n=shownToday(),full=n>=SITS;"),
    ("for(let i=0;i<DAYS;i++)$('d'+i).setAttribute('opacity',pre);",
     "for(let i=0;i<DAYS;i++){const h=" + EMB + "&&i>=vis;$('d'+i).setAttribute('opacity',h?'0':pre);if(h){$('g'+i).setAttribute('opacity','0');$('t'+i).setAttribute('opacity','0')}}"),
    ("      d.setAttribute('opacity',shown.toFixed(3));\n", "      const solo=!(" + EMB + ")||i<(willIntro()?0:7)?1:0;d.setAttribute('opacity',(shown*solo).toFixed(3));\n"),
    ("g.setAttribute('opacity',(shown*(1-out)).toFixed(3))", "g.setAttribute('opacity',(shown*(1-out)*solo).toFixed(3))"),
    ("    if(n===SITS)setTimeout(celebrate,1200);", "    if(n===SITS&&!(revealing&&vis===0))setTimeout(celebrate,1200);"),
    # no hold to begin the first journey: closing the ? pages the first time plays the opening (Kevin, Dec 16)
    ("$('howBack').onclick=()=>{$('howPage').hidden=true;if(!J.seenHow){J.seenHow=true;save();render()}};",
     "$('howBack').onclick=()=>{$('howPage').hidden=true;if(!J.seenHow)firstSeen()};\n"
     # Dec 17 (Kevin): no white ring or opening wave on closing; the grey dot simply appears, ready for the first hold
     "function firstSeen(){J.seenHow=true;save();render();"
     "if(" + EMB + "&&!J.start&&!starting&&!sitting){if(willIntro())J.learned=false;J.start=key(today());J.closed=false;J.wk=0;vis=willIntro()?0:7;save();lastCount=0;render()}}"),
    ("J.start=key(today());J.closed=false;save();lastCount=0;starting=false;render()};",
     "if(willIntro())J.learned=false;J.start=key(today());J.closed=false;J.wk=0;vis=willIntro()?0:7;save();lastCount=0;starting=false;render()};"),
    # Dec 17 (Kevin): on the first journey's first day the 7 small circles stay hidden until the first sit is done,
    # then fade in with the first one filling (the usual return after a sit). Not in the opening wave either.
    ("for(let i=0;i<SITS;i++)$('s'+i).setAttribute('opacity',pre)",
     "const sp=" + EMB + "&&J.learned===false&&!anySit()?'0':pre;for(let i=0;i<SITS;i++)$('s'+i).setAttribute('opacity',sp)"),
    ("sdot($('s'+i),shown*(1-out),shown)", "{const so=" + EMB + "&&willIntro()?0:1;sdot($('s'+i),shown*(1-out)*so,shown*so)}"),
    # opening the ? records which line it showed
    ("$('how').onclick=()=>{if(qOpened){qOpened=false;return}showPage(0);",
     "$('how').onclick=()=>{if(qOpened){qOpened=false;return}if(" + EMB + "&&parent.referentLesson){parent.referentLesson('arrive');return}if(" + EMB + "){J.howAt=howStage();save();document.body.classList.remove('fresh')}showPage(0);"),
    # the 7 small circles a little bigger (Kevin, Dec 17): 3.2 to 3.7 open, 4 to 4.6 filled
    ("r=\"4\"/>`}).join('')}", "r=\"4.6\"/>`}).join('')}"),
    ("if(i<Math.min(n,SITS)){d.setAttribute('r','4');", "if(i<Math.min(n,SITS)){d.setAttribute('r','4.6');"),
    ("else{d.setAttribute('r','3.2');", "else{d.setAttribute('r','3.7');"),
    ("d.setAttribute('r',(3.2+.8*lit).toFixed(2));", "d.setAttribute('r',(3.7+.9*lit).toFixed(2));"),
    # Dec 17 (Kevin): after the very first moment the 7 circles appear slowly, one after another, then the first fills in
    ("hideOne=true;render();const n=countToday(),fresh=n>lastCount;lastCount=n;setTimeout(()=>{hideOne=false;render();",
     "hideOne=true;render();const n=countToday(),fresh=n>lastCount;lastCount=n;const fw=J.learned===false&&n===1&&fresh;"
     "if(fw)for(let i=0;i<SITS;i++){const s=$('s'+i);s.style.transition='none';s.style.opacity='0';void s.getBoundingClientRect();s.style.transition='opacity 1.6s ease '+(.6+i*.45)+'s';s.style.opacity='1'}"
     "setTimeout(()=>{if(fw)for(let i=0;i<SITS;i++){$('s'+i).style.transition='';$('s'+i).style.opacity=''}hideOne=false;render();"),
    (",900);return}", ",fw?5200:900);return}"),
    # tips, a second page of the ?, swiped to (Kevin, Dec 17): the undo, with its context
    ('  <div class="steps pane" id="paneHow">',
     '  <div class="steps pane" id="paneTips" hidden><p class="plain undo" style="margin-bottom:10px">tips</p><p class="plain">Interrupted? Hold the stone again during a moment to undo it. It won\'t count.</p></div>\n  <div class="steps pane" id="paneHow">'),
    # the doorway (Kevin, Dec 17): the ? opens arrive's lesson in orient, which holds the how-to and tips. Orient reads
    # them here and marks the stage it showed (referent-home-seen-arrive); reading that back turns the ? grey, and the
    # first time, once this page is showing, starts quietly as closing the ? used to
    ("\nrender();\n}\n</script>",
     "\nwindow.referentHowNow=()=>({stage:howStage(),text:[['To begin, press and hold the stone for your first 3-minute moment.','7 moments in one day.','Arrive 7 times a day, 3&nbsp;weeks in a row. Miss a day, and that week resets.','Arrive 7 times a day, 21&nbsp;days in a row. Miss a day, and the journey resets.'][howStage()]],"
     "tips:['Interrupted? Hold the stone again during a moment to undo it. It won\\'t count.']});\n"
     "function lessonSync(full){if(window.parent===window)return;let v=null;try{v=localStorage.getItem('referent-home-seen-arrive')}catch(e){}\n"
     "  if(v==null)return;J.howAt=+v;save();if(!J.seenHow){if(full)firstSeen()}else if(full)render()}\n"
     "window.referentShown=()=>lessonSync(true);\nlessonSync(false);\nrender();\n}\n</script>"),
])

# become (was begin) and glimpse (was look) were generated from begin/index.html and look/index.html until Dec 15.
# They've since been reworked to match the Light tester (0.12-0.13), so home/begin.html and home/look.html are now
# edited by hand and no longer built here.

