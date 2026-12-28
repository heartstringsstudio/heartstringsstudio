# Heartstrings Studio — project notes

## The site's address (changed 12 November 2026)

- **The site lives at `https://heartstringswv.com/`.** The owner bought the
  domain at Namecheap; its DNS has four A records to GitHub Pages and a
  `www` CNAME to `heartstringsstudio.github.io`.
- **Never delete the root `CNAME` file.** GitHub created it when the domain
  was set; without it the site drops back to the old address.
- The old address, `https://heartstringsstudio.github.io/heartstringsstudio/`,
  forwards to the new one page for page, so links already posted still work.
  Don't use it in new markup.
- **Keepsakes and the Jukebox did not move.** They are still under
  `https://heartstringsstudio.github.io/keepsakes/…` and `/jukebox/`.
  Delivered keepsakes hardcode those addresses, and the old studio address
  for their banner and link home; the forwarding is what keeps them working.
- Every absolute address in `index.html`, `memorial/index.html`, `404.html`,
  `sitemap.xml`, `robots.txt`, the keepsake builder and the tests uses the
  new domain.

## What the live site publishes

- GitHub Pages serves every file in this repo unless `_config.yml` excludes it.
  This file, `PRODUCT.md`, `KEEPSAKE-OPERATIONS.md`, `docs/`, `tests/`,
  `tools/` and `package.json` are excluded; add any new notes file to that
  list. A test checks it.
- **The repository itself is public.** Never write visitor counts, lead counts,
  conversion rates or other Analytics figures in any file here, this one
  included. Describe what was learned, not the numbers.

## Editing `index.html`

- **Do not use the "upload index.html" path in the GitHub web UI.** It replaces
  the whole file with whatever local copy is picked. This has now cost the site
  twice: commit `7b1e359` reverted all the `/intake/` links and restored the old
  inline order form, and the September 2026 rebuild (`3f95ba3`, `c7697c8`,
  pushed straight to `main`) dropped the entire `<head>` — Google Analytics, all
  Open Graph/Twitter/canonical tags, and the JSON-LD structured data went with
  it and had to be rebuilt by hand. Make changes via commits/PRs that build on
  the current file instead.
- Run `npm test` before pushing. The suite covers the keepsake builder and, in
  `tests/seo.test.mjs`, the site's structured data, analytics wiring, and the
  commission CTA rules below.
- **Bump the `?v=` on the `style.css` link whenever you change `style.css`.**
  The tag reads `<link rel="stylesheet" href="style.css?v=50-somebodys-name">`; returning
  visitors cache that exact URL, so a CSS-only change under an unchanged query
  string never reaches them — not even on a hard refresh, since phone browsers
  reload the HTML but reuse cached subresources. This bit the mobile hero
  eyebrow fix (`#113`), which looked broken on the live site until `#114` bumped
  the number. Use a short descriptive suffix, e.g. `?v=5-pricing`.
  Bump `script.js?v=`, and the memorial page's `memorial.css?v=` and
  `memorial.js?v=`, the same way whenever those files change.

## The home page: "Somebody's Name" (December 2026)

The owner chose this design on 27 December 2026 from three directions. It
replaced the walnut/amber home page completely. **The idea: a wall of real
people, each one a name as wide as the page, then "Who's yours?"** Everything
else stays plain so the names carry it. To go back, revert its merge; the last
version of the old design is commit `14a59b1`.

- `index.html` holds **everything a visitor reads**: songs, questions, prices.
  With scripts off, songs are plain YouTube links and every contact link works.
- `script.js` only adds the in-page player, the name fitting, the "Who's
  yours?" box, the pinned phone bar and the Analytics events.
- `style.css` is this page's alone. The memorial page has its own quieter
  stylesheet, `memorial/memorial.css`.
- **One typeface, Besley**, served from `assets/fonts/` (its licence sits
  beside it). No Google Fonts request. Nothing is set below 16px; a test
  checks it.
- **Colour belongs to people.** Page tokens are in `:root`: oxblood `#64161b`,
  gold `#f4b73f`, bone `#fbf5e8`, ink `#1d1310`, and quiet green `#10201d` for
  the memorial section only. Each person's pair is set on their own section as
  `--bg` / `--fg`: Tina gold and oxblood, Chief `#17453a` / `#bfe0c4`, Jeffrey
  & Nadalee `#f7dcc6` / `#64161b`, Lenay `#4b1c3f` / `#ffc9a3`, Eddie Wayne
  `#1d3a5c` / `#ffd98a`. Check any new pair for 4.5:1 contrast.
- **One piece of motion:** a name slides into line as it arrives. It stands
  down under `prefers-reduced-motion`. Don't add more.
- **Cut on purpose:** eyebrow labels, the header button, the porch statement,
  fireflies, the drawer of other songs (the jukebox does that), stars with no
  source, and the separate callback section.

### Order, and the job of each section

`tests/seo.test.mjs` pins it.

1. Hero: what I do, the price, Message me. On a phone Tina's play button is on
   the first screen; keep it there.
2. The wall (`#listen`): five people and their songs
3. New this week (`#weekly-song`): one slim row
4. "Who's yours?" (`#yours`): turns the feeling into a started message
5. What people said (`#reviews`), one quote big, plus the WBOY segment
6. $150 and what happens after you message me (`#process`, card `#pricing`)
7. Memorials (`#memorial`): the page goes quiet
8. Tim (`#meet-tim`)
9. Straight answers (`#faq`), six questions
10. Closing (`#closing`), with the callback line (`#callback`)

Keep the ids `listen`, `weekly-song`, `memorial`, `process`, `pricing`,
`callback`, `meet-tim` and `faq`: posts, search and the jukebox link to them.

### Changing the weekly song

Edit only what sits between `<!-- WEEKLY SONG.` and `<!-- END WEEKLY SONG -->`
in `index.html`: the picture, the title (twice: visible and `data-title`), the
sentence and the YouTube link. It is deliberately not in the search data, so
nothing else changes. New cover: put the 1280×720 WebP in `assets/` as
`<name>-youtube.webp`, run `python3 tools/build-song-thumbs.py`, and point the
picture at the `-800` copy. Update the jukebox's `songs.json` spotlight in the
same pass. The weekly song never goes in the hero.

### Adding or changing a person on the wall

- Copy a whole `<section class="row song">`. Change the id, the colours, the
  name, the line, the title, the picture, the link and `data-title`. The name
  sizes itself; `--k` is only a first guess that stops the page jumping (put
  roughly what the browser settles on).
- Pictures are 400×400 WebP in `assets/wall/`. Crop so no lettering is cut.
- Update the matching `ItemList` entry in the head; a test compares them.
- **Real clients only, and only with the family's yes.** On 27 December 2026
  the owner confirmed approval for every song in use, his own included. Ask
  again for anyone new. The design needs at least four names.

### How songs play

- Every `.play` is a real YouTube link inside a `.song` that also holds an
  `.art`. A tap swaps the `.art` for the `youtube-nocookie` player, one at a
  time, with an "Open on YouTube" link always under it. Escape or Stop puts it
  back. Nothing from YouTube loads until a tap. The WBOY segment and my own
  song use the same mechanism.
- **MP3s are ready to switch on.** Add `data-file="assets/songs/tina.mp3"` to a
  `.play` link and it plays that file, falling back to YouTube if the file
  won't load. It also turns on the `song_30s` event. The files haven't been
  supplied yet. YouTube shows an "AI" label on some players; files avoid it.

### The name box

- What someone types shows at full size, fills the closing headline, and starts
  their message: "Hi Tim, I’d like to talk about a song for Dad."
- **The name must never reach Analytics.** Google's tag can read links and
  button text, so the name is added to the Messenger or text address only at
  the moment of the tap, and events carry fixed labels. `name_typed` says only
  that the box was used. A test guards this.
- The owner checked song playback and the Messenger prefill (`?text=` on m.me)
  on a real phone before launch and both worked. If the prefill ever fails for
  someone, take it out and keep the plain link.

### Pictures (added 27 December 2026)

Made in Muse from prompts the owner approved; the originals are in the
Studio Drive. There are only a few on purpose: the names carry the page, so
don't add pictures to the hero, "Who's yours?", the reviews or the closing.

- `what-you-get.webp` (`.got`): beside the $150 on wide screens, between the
  steps and the price card on phones. Its ground is the page's gold, `#f4b73f`,
  with faded edges, so it must be redone if that colour changes. The phone shows
  a real keepsake-builder page and the sheet shows a chorus, both from the
  owner's own song, "The Choice Is Mine". That page was built only for this
  picture and isn't published. **Never put a client's keepsake in it.**
- `memorial-dusk-wide.webp` and `memorial-dusk-tall.webp`: along the bottom of
  the memorial section, faded into `--quiet` at the top. The tall one is for
  phones, where extra bottom padding keeps the words above it.
- `wall/jeffrey.webp` is a pizza shop scene, not their song cover.

### Files

- `assets/`: `tim-hero.webp` (the portrait in About), `tim-face.webp` (the
  small round one at the top), `tim.jpeg` (the source of both), `studio.webp`
  (second share image and search data), `porch.webp` (no page here or the
  jukebox uses it since December 2026), `logo.png`. The root `logo.png` and `favicon.png` are still used by
  `404.html` and `keepsake-builder.html`, so don't delete them. `assets/logo.png` is the tab icon.
  `assets/share-card.jpg` (home) and `assets/share-card-memorial.jpg` (memorial
  page) are the 1200×630 cards a shared link shows. `banner.jpeg` no longer serves this page
  at all, but **don't delete it and don't resize it** — it is still the
  keepsake builder's no-art-yet fallback, `tests/keepsake-builder.test.mjs`
  asserts it by name, and keepsake pages already sent to clients hardcode both
  that URL and its 1920×600 dimensions. Redraw it in place instead; that is
  what carried the current mark onto keepsakes that shipped months ago.
  `timphoto-new.jpeg` and
  `timphoto-avatar.jpg` are unused.

## The memorial page (`memorial/`, redesigned 28 December 2026)

`https://heartstringswv.com/memorial/` is the page to link from memorial posts:
a grieving visitor lands on something that speaks only to them. It is the home
page's memorial section given a page of its own, and it matches its share card.
The owner asked for less bold, more serene and more comforting. The November
walnut/amber version is in git at `e799811`.

- **The idea: one dusk-green evening, top to bottom.** Ground `#10201d`, words
  `#dfe9e4`, second voice `#b7cac2`. **The only warm colour is light:** the
  window on the hill, the lantern, the play marks and the Message me button
  (`--light`, `#ecc88f`). Don't use it for headings or words.
- **Quiet on purpose:** Besley at 400 to 600 only, centred, no wide names, no
  boxes or cards, no eyebrow labels, no stars, no motion, no pinned bar.
  Nothing below 16px. Tests check the weights, the sizes and the motion.
- **Files:** `memorial/index.html`, `memorial/memorial.css` (the whole
  stylesheet; the old `base.css` is gone) and `memorial/memorial.js` (the
  in-place player and the contact tracking). The home page's `style.css` and
  `script.js` are not loaded there. Bump `?v=` when either file changes.
- **Order:** opening with the dusk hills along its foot, three songs, three
  steps, two reviews, the price, and the closing with the lantern.
- **Promise line:** "Ready in 24 hours · $150 flat · Never a rush fee". The
  page never prices rush and never mentions 48–72 hours; a test checks both.
- **Same commission path** as the home page: Message me, Book a callback as the
  outlined button, and text/call under them.
- **Songs** are three real `youtu.be` links (so they work with scripts off)
  that `memorial.js` upgrades to the in-place nocookie player. Pick memorial
  or celebration-of-life songs only. Pictures are the 400×400 ones in
  `assets/wall/`, cropped so no lettering shows; `still-here.webp` is for this
  page alone.
- "More memorial songs in the jukebox" goes to `/jukebox/#memorial`, which opens
  the jukebox on its quiet green memorial list. Keep the `#memorial`.
- The home page's memorial section links here ("more about memorial songs").
  The page is in `sitemap.xml`.
- Leads from it carry `placement` `memorial_hero`, `memorial_closing` or
  `memorial_page`. These come from the `.mem-hero` and `.closing` classes, so
  keep those names.
- **Pictures:** the opening uses the home page's `memorial-dusk-*` files and the
  closing uses `memorial-lantern-*`; the `-tall` ones are for phones. On both,
  bottom padding keeps the words above the picture.
- Its hours line ("I take calls every day, 8 to noon and 4 to 6 Eastern")
  has to change with the home page's when the owner's schedule changes.

## Structured data and analytics

- The JSON-LD in the head repeats what the page shows. **If you change a
  question, a person on the wall or a review, change the JSON-LD in the same
  commit**; `tests/seo.test.mjs` fails when they drift apart.
- The `ItemList` is the wall, in order: song title, the person's line, YouTube
  URL and picture, credited to `#business`. The weekly song is left out on
  purpose. Switching to `VideoObject` would need the real upload dates; don't
  invent them.
- Review markup must describe only the testimonials actually visible on the page
  (currently five), and `aggregateRating.reviewCount` must match.
- GA4 tag is `G-TB4NQVQ8VZ`. Events: `scroll_depth`, `section_view`,
  `song_play` (with `placement`), `song_30s` (MP3s only), `name_typed`,
  `messenger_click`, `callback_click`, `sms_click`, `tel_click`, `cta_click`
  (jukebox links only) and `generate_lead`. **One contact tap is one
  conversion:** the channel event plus a single `generate_lead` with `method`
  (`messenger`, `callback`, `sms`, `tel`, `email`) and `placement` (`hero`,
  `whos_yours`, `pricing`, `memorial_band`, `faq`, `closing`, `sticky`,
  `footer`; `memorial_*` from the memorial page, `jukebox` and `keepsake` from
  those). `generate_lead` should be the only key event in GA.
- `section_view` fires when half a section is on screen **or** the section
  fills half the screen. The second condition is there because a section
  taller than two phone screens can never be 50% visible; the old price
  section was never counted on phones for that reason.
- `robots.txt` is at the domain root now and names the sitemap, so crawlers
  find it. Still submit `sitemap.xml` in Google Search Console for the
  `heartstringswv.com` property, and bump its `lastmod` on real changes.

## Keepsakes and the studio ask (November 2026)

The November 2026 audit found keepsake pages are the real front door: most
visits landed on one, none turned into a message, and the only link to the
studio was one line in the footer.

- **New keepsakes carry one quiet line under the song player**, built by
  `keepsake-builder.html`: "This song was written for one family. I’d be
  honored to write yours. Message me →", signed "Tim, Heartstrings Studio".
  The owner chose that wording. The link (`a.ask-link`) opens Messenger to
  the studio's Facebook Page, `https://m.me/61584734289007`.
- It appears on *Keepsake delivery* pages only, once a song is attached.
  **Never on a *First listen* page**, which is for the client alone. It is
  not hidden on `?share` links: the people a song is shared with are exactly
  who it is for.
- **Do not edit keepsakes that have already been delivered.** The owner
  decided those stay exactly as the families received them. This applies to
  the keepsakes repository as a whole.
- The footer's "Have someone worth a song? Visit Heartstrings Studio →"
  (`a.cta`) stays as the one link home. Those two are the only asks on the
  page; don't add a third.
- Keepsakes now send `song_play` (first press of play), `messenger_click` +
  `generate_lead` (`method: messenger`, `placement: keepsake`) for the ask,
  and `studio_click` for the footer link.

## The satellite pages (404, keepsake builder, keepsake template)

`404.html`, `keepsake-builder.html` and `keepsaketemplate.html` were on the
retired rose/charcoal palette (`--rose:#c0455a`, Cormorant Garamond + Lato)
until September 2026. They now carry the walnut/amber system the
Story Room also uses. (The jukebox moved to the home page's design in December 2026.) The **light-ground** half of that
system — these pages sit on cream, not on the dark hero ground:

| Role | Value | Was |
|---|---|---|
| Page ground | `#f4e8d2` | `#faf6f2` |
| Card / inset surface | `#fffaf0`, `#faf1de` | `#fffdf9`, `#f4ede6` |
| Primary accent (walnut) | `#774826` | `#c0455a` |
| Deep accent | `#5a3419` | `#8b2a3a` |
| Accent on dark ground (amber) | `#f0b86f` | `#d4637a` |
| Bronze | `#a17c52` | `#b8956a` |
| Body ink / muted | `#3f3227`, `#7d6a55` | `#3a2e30`, `#7a6668` |
| Walnut ground (footer) | `#271c16`, `#1b120f` | `#1a1416`, `#110b0d` |

Two things that are easy to get wrong:

- **Libre Caslon Display ships one weight (400) and no italic.** Use it only for
  upright display headings. Everything italic — and any serif running text like
  the lyric sheet — uses **Georgia** (`--serif-alt`), which is exactly what the
  main site does for its `em` rule. Setting weight 500/600 on Libre Caslon
  renders a faux-bold smear.
- **Focus rings on these pages are walnut `#774826`, not amber.** Amber on cream
  is far too low-contrast to be a focus indicator; amber is only for focus on
  the dark ground.

### Keepsake occasion tiers

Generated keepsake pages retint themselves from the occasion, and the three
tiers carry different emotional weight — keep that spread if you touch them:

| Tier | `--rose` | `--rose-light` | `--rose-deep` |
|---|---|---|---|
| Memorial / celebration of life | `#7d6247` (most muted) | `#e8cfa6` | `#5e4936` |
| Default | `#774826` | `#f0b86f` | `#5a3419` |
| Wedding / anniversary | `#8a4f1f` (warmest) | `#f5c684` | `#5a3419` |

All three clear WCAG AA on the cream ground; the retired memorial rose did not
(3.91:1).

### The studio mark

The mark lives in four places in this repo and has to be swapped in all four
together: `assets/logo.png` (512, used by `index.html`), the root `logo.png`
(512, used by `404.html`), `favicon.png` (256, the apple-touch icon and the
builder's copy) and `keepsake-builder.html`'s `LOGO_DATA_URI`, which is
`favicon.png` base64'd and is baked into every page the builder generates. The
dashboard repo carries its own four.

- The master is `heartstrings-mark-MASTER-1254.png` in the studio's Drive
  (Misc Graphics), not any file in this repo — a 1254×1254 transparent RGBA
  PNG, and every shipped size is a downscale of it. Cut new sizes from the
  master rather than from `assets/logo.png`, which is already downscaled.
  Don't confuse it with `heartstrings-lockup-black-2026-09.png` in the same
  folder: that one is the full lockup (mark plus wordmark) on solid black, so
  cutting from it bakes in the black square and the type.
- The master carries chroma speckle from its original background cut-out and a
  haze of near-zero-alpha pixels across the canvas. Trim to the alpha ≥ 12
  bounding box before scaling; leave the speckle alone, since LANCZOS averages
  it out well above the largest size the site ships.
- Each file frames the mark at roughly 54% of its canvas. Keep that — the
  header, the 404 page and the keepsake pages all size the mark by its canvas,
  so a tighter or looser crop silently resizes it in three places.
- **Bump the `?v=` on every logo URL in the same commit.** `index.html`,
  `404.html` and `keepsaketemplate.html` all carry `logo.png?v=…` /
  `favicon.png?v=…`; returning visitors cache those exact URLs, so a swapped
  file under an unchanged query string never reaches them. Same rule as
  `style.css`.
- `banner.jpeg` is a fifth appearance, outside those four: the card for a
  keepsake with no song linked yet. Rebuild it from the master with
  `tools/build-keepsake-banner.py` whenever the mark changes. It takes a
  horizontal lockup because it is locked to 3.2:1 (see above).
- **The site's own share cards don't carry the mark** (owner's choice,
  28 December 2026). `tools/build-share-cards.cjs` draws both in the home
  page's typeface and colours: the headline with my face and name for the home
  page, and a quiet dusk one for the memorial page. Keep them separate, so a
  grieving family never gets the loud one. After a change, bump the card's
  `?v=` in the page head and run the address through Facebook's Sharing
  Debugger (Debug, then Scrape Again); Messenger keeps its old copy until then.
- **`assets/tim.jpeg` is a sixth appearance of the mark. It is up to date —
  what follows is a constraint on the *next* change, not an outstanding job.**
  The Meet Tim portrait (September 2026, replaced in `#122`) shows Tim wearing
  the branded shirt, embroidered with the current copper/blue mark, so the mark
  is baked into the photograph. Nothing here needs doing today. But because it
  lives in a photo, no re-export can ever update it: if the mark's *shape*
  changes again, this is the one place that needs a new shoot rather than a new
  file, so budget the reshoot into that change instead of finding it
  afterwards. A pure resize or cleanup of the existing shape leaves it alone.
  Either way it is not one of the four files above.

## Sales

- The 2026 Black Friday and holiday sale is over and its code (`promo.js`, the
  ribbon, its tests) was removed with the December 2026 redesign. The last
  version is in git at `14a59b1` if a future sale wants the schedule logic.
- **Gift certificates sold in the 2026 season are still good**: one song each,
  for a year from the day they were bought.
- Any future sale: never lower a price without the owner setting it, keep the
  memorial section and memorial page free of sale dressing, and check every
  "$150" in the page (hero, `#process`, the "How do I pay?" answer).

## Delivery and rush wording

The owner set these (the rush definition on 12 November 2026):

- **Standard delivery is "48–72 hours, guaranteed".** Never "most songs".
- **Memorial songs are always ready in 24 hours at no extra cost.** Never
  imply a memorial family pays for speed.
- **Paid rush is a 24-hour turnaround, guaranteed, for +$50.** It applies to
  non-memorial songs only.
- **Any copy that prices rush must state the memorial exception right beside
  it.** The price card reads "24-hour rush delivery, guaranteed, is +$50. Rush
  is never charged on memorial songs. They are always ready in 24 hours." The
  FAQ states the free memorial promise before it prices rush.
- The 24-hour figure belongs in those places only: the memorial section, the
  rush add-on, the "How fast" FAQ answer, and the memorial page. Don't use it as a general
  promise in the hero, the steps or the meta descriptions; those say
  48–72 hours.
- **What $150 includes, confirmed by the owner (12 November 2026):** a fully
  produced custom song, a one-on-one consultation, one round of lyric
  revisions (step 3), a permanent keepsake page, an MP3, a printable lyric sheet, an
  MP4 share video (delivered through Google Drive), custom album art, and
  the remake guarantee ("If the finished song misses the mark, I start over
  from scratch"). All of these are real; don't trim them from the price
  card. YouTube is not a deliverable.
- The price card's other add-on is "Commercial license +$100". The owner
  confirmed on 2026-10-29 that the license is a real, current offer, so
  leave it there.

## Commission path (Message me first, text or call beside it)

Changed November 2026 after a conversion audit: visitors arrive from
Facebook, so the primary action keeps them in it.

- **Every commission button is "Message me"**: a Messenger link to the
  Heartstrings Studio **Facebook Page** (never a personal profile),
  `https://m.me/61584734289007`. It is in the hero, "Who's yours?", the price
  card, the memorial section ("Tell me about them"), the closing and the pinned
  phone bar. If the Page claims a username, swap the link everywhere at once
  (`index.html`, `memorial/`, `404.html`, the jukebox and the tests).
- **Beside each one:** "or text me · call 304-677-1113", both tappable
  (`sms:+13046771113`, `tel:+13046771113`). The visible form is always
  `304-677-1113`. Email lives only in the footer ("Email me").
- **The pinned phone bar** is Message me plus Text me, for people without
  Messenger. It appears once the hero and Tina have scrolled away and hides
  over the closing and footer.
- **Response promise:** "It’s me, usually the same day." Don't promise a faster
  or fixed window.
- **All copy is first person singular** ("I", "me"). Never "Tim" in the third
  person in the studio's own voice, never "we/us/our". Customer quotes keep
  their own words.
- **The Story Room is gone from this page**: no links, no mentions, no
  occasion pills. It was removed on the owner's decision because almost
  nobody used it. Don't restore it. The jukebox dropped it in December 2026.
- **Secondary action is a callback**: the owner's Google Calendar appointment
  page, `https://calendar.app.google/oDX7GcemevPmH2u1A`, opened in a new tab
  and never embedded. It is a link, not a button, in step 2, the Facebook
  question and the closing. The closing also states the hours: "I take calls
  every day, 8 to noon and 4 to 6 Eastern. Calls are about 15 minutes." Those
  come from the owner's schedule; if it changes, change this line and the
  memorial page's.
- **Payment is stated before anyone writes:** step 2 says $150 up front by
  Venmo, Cash App, cash or check, and the FAQ answers "How do I pay?" and "I
  don't use Facebook. Is that all right?". Keep all three. There is no card
  checkout.
- The Product JSON-LD `offers.url` is the price card,
  `https://heartstringswv.com/#pricing`.
  `tests/seo.test.mjs` pins it.
- `404.html` follows the same path: its commission link is "Message me for a
  song", beside "Back to the studio" and "Hear the songs".
- There is **no inline order form** on the page (it was removed).

## Old audits

- `docs/archive/` holds `AUDIT.md` (July 2026) and `AUDIT-REPORT.md` (August
  2026). Both predate the September rebuild and are stale; don't act on them.
  The November 2026 audit was deliberately kept out of the repo (it quotes
  analytics, and this repository is public); the owner has a copy. So was the
  December 2026 audit, for the same reason.

## Design skill (Impeccable)

- `.claude/skills/impeccable` is the Impeccable design skill (v4.4.0,
  Apache 2.0, from `pbakaus/impeccable`), installed skill-only with no edit
  hooks. Run it as `/impeccable <command> <target>`, e.g. `audit index.html`.
- `PRODUCT.md` is its product record, written by `/impeccable init`. It points
  back here: **this file wins** over any Impeccable default, especially on the
  home page's design rules above, the `?v=` cache rule
  and the Message me links. Treat its suggestions as refinements of the current
  system, never a redesign, unless the owner asks for one.
- Its launcher downloads a checksum-verified engine binary from the project's
  GitHub releases into `~/.impeccable/` on first run. Nothing is committed.
