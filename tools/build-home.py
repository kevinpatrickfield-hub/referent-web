#!/usr/bin/env python3
"""Make home/arrive.html, home/begin.html and home/look.html: the three practices as they live inside
the combined app (home/index.html), each with its own saved data. Inside the combined app each one runs
in a frame exactly the Light Phone's size (360 x 413), so the iPhone tests what the Light Phone will show.
Run after every change to index.html, begin/index.html or look/index.html:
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
     "#stone{width:min(94vw,440px,62vh);height:auto;overflow:visible}\nhtml.in #stone{width:288px}"),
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
])

build("begin/index.html", "begin.html", [
    ("const K='referent-begin-1';", "const K='referent-home-begin';"),
    ("localStorage.getItem('referent-begin-vol')", "localStorage.getItem('referent-home-vol')"),
    ("localStorage.setItem('referent-begin-vol','1')", "localStorage.setItem('referent-home-vol','1')"),
    HINT,
    ("  const k=Math.min(innerWidth/372,(innerHeight-40)/425);", f"  const k={EMB}?1:Math.min(innerWidth/372,(innerHeight-40)/425);"),
    ("const gap=navigator.standalone?", f"const gap=navigator.standalone&&!({EMB})?"),
    ("<body>\n", "<body>\n<script>if(window.parent!==window)document.documentElement.classList.add('in')</script>\n"),
    ("</style>", "html.in #stage{outline:none}\n</style>"),
    ("  $('name').hidden=J.closed;", f"  $('name').hidden=J.closed&&!({EMB});"),
    ("  $('name').classList.toggle('hide',J.nameHidden);", f"  $('name').classList.toggle('hide',J.nameHidden&&!({EMB}));"),
    ("$('name').addEventListener('click',()=>{", "$('name').addEventListener('click',()=>{" + HOME),
    ("let shortT=false;", "let shortT=window.parent!==window&&!!parent.referentTester;"),
])

build("look/index.html", "look.html", [
    ("const K='referent-look-1';", "const K='referent-home-look';"),
    ("indexedDB.open('referent-look',1)", "indexedDB.open('referent-home-look',1)"),
    HINT,
    ("function fit(){const k=Math.min(innerWidth/372,(innerHeight-40)/425);", f"function fit(){{const k={EMB}?1:Math.min(innerWidth/372,(innerHeight-40)/425);"),
    ("const gap=navigator.standalone?", f"const gap=navigator.standalone&&!({EMB})?"),
    ("  $('name').hidden=!(m==='none'||m==='rest'||sheet);", f"  $('name').hidden=!(m==='none'||m==='rest'||sheet)&&!({EMB});"),
    ("  $('name').classList.toggle('hide',J.nameHidden);", f"  $('name').classList.toggle('hide',J.nameHidden&&!({EMB}));"),
    ("$('name').onclick=()=>{", "$('name').onclick=()=>{" + HOME),
    # tester mode: a new journey is a quick one (7 days)
    ("try{const v=JSON.parse(localStorage.getItem(K));if(v)J=Object.assign(blank(),v)}catch(e){}\n",
     "try{const v=JSON.parse(localStorage.getItem(K));if(v)J=Object.assign(blank(),v)}catch(e){}\nif(window.parent!==window&&!!parent.referentTester&&!J.start)J.len=QUICK_DAYS;\n"),
])
