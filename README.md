# referent (web)

A wordless practice of attention: three minutes, seven times a day, for twenty-one days.
Open it on a phone and add it to your home screen.

Everything you practise is stored on your own device and sent nowhere. The one exception is droplet, the live Sunday:
joining it sends your spoken name (heard once, never stored), what you say in the round (in the field copy it's heard by Kevin first,
then by everyone if it's shared; in the workshop it's played to everyone, with the first name you typed, which is never stored; either way it's deleted when the round ends) and
any question you type. Kevin's talk stays open until 8pm that day. The talk and the typed questions are deleted after 24 hours.

The Light Phone version lives in a separate repository.

## Two copies: the field copy and the workshop (Dec 23)

There are two copies of the app on the site, and they can be on different versions.

- **The field copy**, `home/`, `flow/` and `dream/` (kevinpatrickfield-hub.github.io/referent-web/home/), is where real journeys are kept. It changes only when Kevin says a version is ready.
- **The workshop**, `workshop/` (…/referent-web/workshop/home/), is where everything new is tried. It has its own saved data, a black-on-white icon, the name "workshop" on the home screen, and "workshop" at the top right of its home page.

**The rule for every change:**

1. Make every change in `src/home`, `src/flow` or `src/dream`. Never edit `home/`, `flow/`, `dream/` or `workshop/` by hand.
2. Raise `VERSION` in `src/home/index.html`.
3. Run `python3 tools/build-workshop.py`, and commit `src/` and `workshop/` together. Test with `node tools/check-flash.js`, which checks `src/home` by default.
4. Only when Kevin says a version is ready, run `python3 tools/promote.py --yes`, which copies `src/` over the field copy. Commit `home/`, `flow/` and `dream/`. Run `node tools/check-flash.js home` first.

**Keep the days already done.** Saved progress lives on each phone, under the field copy's storage names (`referent-home…`, `referent-flow-1`, `referent-dream-…`). A change must never rename those names or drop what is in them. If a rule or a count changes, days already done must still count. For example, arrive keeps the number of sits each past day needed (`arrNeed`), and a practice that has opened stays open (`keptOr`). Before promoting, check that a phone with saved progress keeps it after the update, and that export and restore (`keep.js`) bring everything back.

## Putting it live (from the move to a private repository on)

The working code is private. The live app is a separate public repository that holds only what `tools/publish.js` makes: the pages the app needs, without our notes. Never edit it by hand, and never push this repository's branches to it.

- **After a merge**, `.github/workflows/publish.yml` publishes the new version by itself. If it can't run, `tools/publish.sh` does the same from any thread.
- **To go back**, run `tools/publish.sh --back` (the version before) or `tools/publish.sh --back <commit in the public repository>`. Then undo the change here too, or the next publish brings it back.
- **A new page or folder outside** `home/`, `flow/`, `dream/` and `workshop/` stays private until it's added to `KEEP` in `tools/publish.js`.
