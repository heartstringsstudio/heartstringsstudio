import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const html = read('memorial/index.html');
const js = read('memorial/memorial.js');
const home = read('index.html');
const body = html.slice(html.indexOf('<body'));
const MSG = 'https://m.me/61584734289007';
const CAL = 'https://calendar.app.google/oDX7GcemevPmH2u1A';

/* The memorial page is where memorial posts should point: one short page that
   speaks only to a grieving family. It follows the main page's rules. */

test('the memorial page follows the commission path', () => {
  const buttons = [...body.matchAll(/<a class="button([^"]*)" href="([^"]+)"/g)].map((m) => ({ cls: m[1], href: m[2] }));
  const msg = buttons.filter((b) => b.href === MSG);
  const cal = buttons.filter((b) => b.href === CAL);
  assert.equal(msg.length, 2, 'Message me at the top and at the end');
  assert.ok(msg.every((b) => !b.cls.includes('ghost')));
  assert.equal(cal.length, 2, 'Book a callback at the top and at the end');
  assert.ok(cal.every((b) => b.cls.includes('ghost')));
  assert.equal(buttons.length, 4, 'no other buttons');
  const reach = body.match(/<p class="reach-options">Or <a href="sms:\+13046771113">text me<\/a> · <a href="tel:\+13046771113">call 304-677-1113<\/a><\/p>/g) || [];
  assert.equal(reach.length, 2, 'text and call under both Message me buttons');
  assert.ok(!/storyroom|Story Room/i.test(html + js));
  assert.ok(!/<form[\s>]/.test(html));
  /* No pinned bar here: the page is short and the tone is quiet. */
  assert.ok(!body.includes('mobile-cta'));
});

test('the memorial promise is stated, and rush is never priced here', () => {
  assert.ok(body.includes('Ready in 24 hours'));
  assert.ok(body.includes('$150 flat'));
  assert.ok(body.includes('Never a rush fee'));
  assert.ok(body.includes('I never charge a rush fee for one'));
  assert.ok(!/\+\$50|\$50/.test(body), 'a memorial page must not price rush');
  assert.ok(!/48–72/.test(body), 'the 48–72 hour window is for other songs');
});

test('the memorial page speaks in the first person', () => {
  const visible = body
    .replace(/<blockquote>[\s\S]*?<\/blockquote>/g, ' ')
    .replace(/<div class="card-body">[\s\S]*?<\/div>/g, ' ') // song titles and blurbs are the songs' own words
    .replace(/<a class="who"[\s\S]*?<\/a>/, ' ') // the name beside my picture, as on the home page
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(visible, /\b(we|us|our|ours|we're|we've)\b/i);
  assert.doesNotMatch(visible, /\bTim\b/);
  assert.doesNotMatch(html, /\bAI\b|guitar/i);
});

test('the song cards are real links that play in place', () => {
  const cards = [...body.matchAll(/<a class="listen" href="https:\/\/youtu\.be\/([\w-]{11})"[^>]*data-video="([\w-]{11})"/g)];
  assert.equal(cards.length, 3);
  for (const [, href, data] of cards) assert.equal(href, data);
  assert.ok(js.includes('youtube-nocookie.com/embed/'));
  assert.ok(!/<iframe/.test(html), 'no iframe until someone presses play');
  /* Straight to the jukebox's quiet memorial list, never its loud opening. */
  assert.ok(body.includes('<a href="https://heartstringsstudio.github.io/jukebox/#memorial">More memorial songs in the jukebox</a>'));
  for (const img of body.matchAll(/<img src="\.\.\/(assets\/[^"?]+)/g)) {
    assert.ok(fs.existsSync(path.join(root, img[1])), `${img[1]} is missing`);
  }
});

test('the memorial page carries its own stylesheet, analytics and metadata', () => {
  assert.deepEqual([...html.matchAll(/<link rel="stylesheet" href="([^"?]+)\?v=[^"]+">/g)].map((m) => m[1]), ['memorial.css']);
  assert.ok(!/fonts\.g(oogleapis|static)\.com|i\.ytimg\.com/.test(html), 'the typeface and pictures are served from here');
  assert.ok(html.includes("gtag('config', 'G-TB4NQVQ8VZ')"));
  for (const event of ['generate_lead', 'messenger_click', 'callback_click', 'sms_click', 'tel_click', 'song_play']) {
    assert.ok(js.includes(`'${event}'`), `missing ${event}`);
  }
  assert.ok(html.includes('<link rel="canonical" href="https://heartstringswv.com/memorial/">'));
  /* Its own quiet card, never the home page's loud one. */
  assert.match(html, /<meta property="og:image" content="[^"]*assets\/share-card-memorial\.jpg/);
  assert.match(html, /<meta name="twitter:image" content="[^"]*assets\/share-card-memorial\.jpg/);
  assert.ok(read('sitemap.xml').includes('https://heartstringswv.com/memorial/'));
  /* The main page's memorial band leads here. */
  assert.match(home, /<a class="last" href="memorial\/">more about memorial songs/);
});

/* The quiet half of the home page's design: the share card's colours, regular
   weights, and nothing too small for older eyes. */
test('the memorial page stays quiet and readable', () => {
  const css = read('memorial/memorial.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(css.includes('--quiet:#10201d; --ink:#dfe9e4'), 'the same pair as the home page section and the share card');
  for (const [, size] of css.matchAll(/font-size:(?:clamp\()?([\d.]+)rem/g)) assert.ok(+size >= 1, `${size}rem is too small`);
  for (const [, weight] of css.replace(/@font-face\{[^}]*\}/g, '').matchAll(/font-weight:(\d+)/g)) assert.ok(+weight <= 600, `${weight} is too heavy for this page`);
  assert.ok(!/@keyframes|animation:/.test(css), 'no motion here');
  assert.ok(!/★/.test(body), 'no stars beside a family’s words');
});
