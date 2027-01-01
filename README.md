# referent (web)

A wordless practice of attention: three minutes, seven times a day, for twenty-one days.
Open it on a phone and add it to your home screen.

Everything you practise is stored on your own device and sent nowhere. The one exception is drop (droplet in the code), the live Sunday:
joining it sends your spoken name (heard once, never stored), what you say in the round (in the field copy it's heard by Kevin first,
then by everyone if it's shared; in the workshop it's played to everyone, with the first name you typed, which is never stored; either way it's deleted when the round ends) and
any question you type. Kevin's talk stays open until 8pm that day. The talk and the typed questions are deleted after 24 hours.
The weekly talk, in the cup, is recorded ahead: the app asks the service for it, and sends nothing about you or whether you've heard it.

The cup also holds readings: five talks by Samaneri Jayasāra, from Wisdom of the Masters, used with her permission; the rights in them stay with their owners. They're always there, under the word at the bottom, and a flow can have one, where the cup is its sign (`src/home/readings.js`; the sound is in `sounds/readings/`, once for both copies, each file with 5 seconds of silence first). They're played from this site, and what's been heard is kept only on the phone.

In the field guide, with yourself uses the laptop's camera and microphone: you gaze at yourself, speak while that gaze plays back, then watch and hear the one who spoke. Both recordings are only in the page's memory, never saved or sent, and go when they're let go of or the page is closed (`src/home/guide-self.js`). `node tools/check-self.js` checks it.

On stream's page, voting on a time for the retreat sends which times you tapped, with your phone's random id and no name. Everyone, Kevin too, sees only how many can come.

There are no notifications, with one exception that has to be asked for: someone who has said they can come to a stream or a drop can choose to get a note. For stream there's one
when the date is set and one on the day, and for a drop one on the day; if a date they know changes, they're told once. Choosing it sends the phone's push address, which is deleted
once it's no longer needed. Apple's or Google's push service carries the note and can't read it.

On drop's page, offering or joining a time with one other sends the time, the practice and your first name, with a Google Meet link if either of you adds one. Only the other person is sent the name and the link, never the list everyone sees, and the service forgets both once the time is over. With a link the two talk in Meet: the app's microphone stays off, and each phone keeps the turns and the bell, on one clock.

In the flow called wave you answer one question aloud at the start and again near the end, and hear both answers after. The recordings stay on your phone and are deleted once you press done, or if you leave the flow. Done together, nothing is recorded: you tell each other.

People can make flows of their own, from the page after the last flow, or with change on any flow's page (`src/flow/make.js`). They're kept on the phone with everything else flow saves, and go nowhere.

A flow can be set to start later. Home then shows it as one line ("dissolve, in 3 hours"), and a tap opens its page, where the time at the top right can be changed and cancel lets it go. At its time it opens by itself if home is in view; otherwise the line says ready for an hour. It never starts behind another page. `node tools/check-later.js` checks this.

In a flow, each practice waits for its start button, except that open and become begin by themselves when the one before ends, and open leads straight on. Each has its own sound as it begins and ends (`src/flow/sounds.js`): bamboo for arrive, a click for open, a lower tap for notice, a wooden drum for know, wood blocks for become, 3 wooden keys for wonder, a cup set down on a table for a reading, and a temple's wooden board for the whole flow. Before each one begins, a voice says its name (`src/home/said-names`). A flow ends at a door, the sign that ends a drop, and touching it finishes and counts the flow. Its bells are in one sound track that begins on that tap and lasts until the next place that waits (`src/home/sittrack.js`), because iPhone may keep a bell silent when the page strikes it long after the last touch.

Before anything done with someone else, in wonder or in a flow, there's one promise to agree to: nothing leaves (`src/home/away.js`). Speak, echo, drift, name, ask and pour, done alone, need the microphone, which iPhone stops when the screen goes off, so they pause when you leave and go on with one tap when you're back. Coming back, the microphone is always opened afresh, and if nothing is being recorded the page says so and waits. iPhone forgets a yes to the microphone about a minute after it closes, so between turns it's opened for a moment every 45 seconds: that way it asks once for a practice, not once for a turn. Everything else goes on with the screen off. `node tools/check-away.js` checks both.

Pour is rounds of 6 minutes. Its 3 minutes of speaking count only while you speak, and what's left of the 6 is silence. The microphone only measures how loud it is, and nothing is recorded; without it, pour goes by the clock (`HOLD_MS` and `POUR` in `src/home/practice.html`). `node tools/check-pour.js` checks it with a made-up voice.

Written, name takes a word or two at a time, and each line dissolves as it's sent. At the end they come back one by one: a tap dissolves each and shows the next, nothing brings one back, and what's unseen at the bell is gone. Nothing is saved. `node tools/check-written.js` checks it.

In notice, iPhone can hand over a camera or a microphone that says it's on and sends nothing. The page watches for that and opens it again by itself. `node tools/check-notice.js` checks it, with the faults made up.

The workshop copy adds up all practice, in flows and on its own, with a page for following one of 3 preset goals (`src/home/total.js`). It counts from the day it first ran, keeps breaks in a flow apart, and stays on the phone. The field copy has none of it. `node tools/check-total.js` checks it, with the site served on :8765.

In the field test, each finished week of arrive, become, notice and know comes back once, after the practice (`src/home/gallery.js`; how a week is drawn, `weeks.js`), and all four together after know's week. `node tools/check-gallery.js` checks it, with the site served on :8765.

Short lines are typed on the app's own small keyboard (`src/home/quietkeys.js`), which keeps the phone's from coming up: arrive's word, become's tasks, name's words, wave's answer, and in flow the names, what you'll do and a flow's own name, notice's line, a dream's lines and first names. Holding done or the space bar for a second brings up the phone's instead, and that choice is kept; a globe above the phone's goes back. To use it for another short line, add it to that page with `referentQuiet('#theInput')`. Longer writing keeps the phone's keyboard. `node tools/check-quietkeys.js` checks it, and `check-keyboard.js` each place it's used.

The app has one way up. An iPhone doesn't let a web app lock its orientation, so when a phone is on its side the whole page is turned back and stays where it was on the glass (`src/home/upright.js`). Computers and tablets are left alone. `node tools/check-upright.js` checks it, with the site served on :8765.

On home, a practice's sign changes when it's done for the day and opens again the next, also once the practice is complete. Wonder's pupil grows with each of its first five practices, and stays. Flow's never changes. Origin's sign is at the centre, its six arms reaching the six signs. Opening the app on home shows it first as the logo, then its axes grow out one at a time, each bringing in the two practices on it (`logo` in `src/home/index.html`). `node tools/check-wheel.js` checks this, and that the workshop is all open.

The Light Phone version lives in a separate repository.

## Two copies: the field copy and the workshop (Dec 23)

There are two copies of the app on the site, and they can be on different versions.

- **The field copy**, `home/`, `flow/` and `dream/` (kevinpatrickfield-hub.github.io/referent-web/home/), is where real journeys are kept. It changes only when Kevin says a version is ready.
- **The workshop**, `workshop/` (…/referent-web/workshop/home/), is where everything new is tried. It has its own saved data, its own icon (origin's sign, off-white on black), the name "origin" on the home screen, and "workshop" at the top right of its home page. Every sign is open there, in real time. To see them open week by week, as in the field test, turn "all open, real time" off in the test settings, or press "start over".

**The rule for every change:**

1. Make every change in `src/home`, `src/flow` or `src/dream`. Never edit `home/`, `flow/`, `dream/` or `workshop/` by hand.
2. Raise `VERSION` in `src/home/index.html`.
3. Run `python3 tools/build-workshop.py`, and commit `src/` and `workshop/` together. Test with `node tools/check-flash.js`, which checks `src/home` by default.
   `node tools/check-slow.js` checks a slow or broken connection: no page shows before it's there (an empty frame is white on iPhone), and home can be reached while one is waited for. A new script for home goes in `SCRIPTS`, at the top of `src/home/index.html`, never in a tag of its own.
   If the change adds or moves a place to type, add it to `tools/check-keyboard.js` and run that too. iPhone lays the keyboard over the page and tells only the app's own window, so `src/home/index.html` measures it and gives the page being written in `html.keys`, `--kb` (the keyboard's height) and `--kr` (how far down the page's 413-high box is still clear). The question, the line and its buttons must sit inside that room.
4. Only when Kevin says a version is ready, run `python3 tools/promote.py --yes`, which copies `src/` over the field copy. Commit `home/`, `flow/` and `dream/`. Run `node tools/check-flash.js home` first.

**Keep the days already done.** Saved progress lives on each phone, under the field copy's storage names (`referent-home…`, `referent-flow-1`, `referent-dream-…`). A change must never rename those names or drop what is in them. If a rule or a count changes, days already done must still count. For example, arrive keeps the number of sits each past day needed (`arrNeed`), and a practice that has opened stays open (`keptOr`). Before promoting, check that a phone with saved progress keeps it after the update, and that export and restore (`keep.js`) bring everything back.
