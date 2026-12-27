import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const html = read('index.html');
const js = read('script.js');
const css = read('style.css');
const body = html.slice(html.indexOf('<body>'));

const MSG = 'https://m.me/61584734289007';
const CAL = 'https://calendar.app.google/oDX7GcemevPmH2u1A';
const SITE = 'https://heartstringswv.com/';

const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const node = (type) => ld['@graph'].find((n) => [].concat(n['@type']).includes(type));

const text = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const section = (id) => {
  const start = body.search(new RegExp(`<section[^>]* id="${id}"`));
  assert.ok(start > 0, `#${id} is missing`);
  return body.slice(start, body.indexOf('</section>', start));
};
const songs = [...body.matchAll(/<section class="row( week)? song" id="([^"]+)"[\s\S]*?<\/section>/g)].map(([block, week, id]) => ({
  id, week: !!week, block,
  art: block.match(/<img src="([^"]+)"/)[1],
  line: text(block.match(/<p class="st">([\s\S]*?)<small>/)[1]),
  play: block.match(/<a class="play" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})" target="_blank" rel="noopener" data-title="([^"]+)">/),
}));
const wall = songs.filter((s) => !s.week);

/* ---------- The page and its search data say the same thing ---------- */

test('structured data is valid and complete', () => {
  assert.equal(ld['@context'], 'https://schema.org');
  for (const type of ['ProfessionalService', 'WebSite', 'Product', 'ItemList', 'FAQPage']) {
    assert.ok(node(type), `missing ${type} node`);
  }
  assert.equal(ld['@graph'].find((n) => n['@id']?.endsWith('#business')).telephone, '+1-304-677-1113');
  assert.equal(node('Product').offers.url, `${SITE}#pricing`);
});

test('FAQ structured data matches the questions on the page', () => {
  const onPage = [...section('faq').matchAll(/<summary>(.*?)<\/summary><p>(.*?)<\/p>/g)].map((m) => [text(m[1]), text(m[2])]);
  assert.ok(onPage.length >= 5);
  assert.deepEqual(node('FAQPage').mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), onPage);
});

test('song structured data matches the wall', () => {
  const list = node('ItemList');
  assert.equal(list.numberOfItems, wall.length);
  assert.deepEqual(
    list.itemListElement.map((e) => [e.position, e.item['@id'], e.item.name, e.item.description, e.item.url, e.item.thumbnailUrl, e.item.byArtist['@id']]),
    wall.map((s, i) => [i + 1, `${SITE}#song-${s.play[1]}`, s.play[2], s.line, `https://www.youtube.com/watch?v=${s.play[1]}`, SITE + s.art, `${SITE}#business`])
  );
});

test('review markup matches the reviews on the page', () => {
  const visible = [...body.matchAll(/<blockquote>“(.*?)”<\/blockquote><figcaption>(.*?), [^<]*<\/figcaption>/g)].map((m) => [text(m[2]), m[1]]);
  assert.equal(visible.length, 5);
  const product = node('Product');
  assert.deepEqual(product.review.map((r) => [r.author.name, r.reviewBody]), visible);
  assert.equal(product.aggregateRating.reviewCount, String(visible.length));
});

test('social and canonical metadata are present', () => {
  for (const tag of ['rel="canonical"', 'property="og:title"', 'property="og:image"', 'name="twitter:card"']) {
    assert.ok(html.includes(tag), `missing ${tag}`);
  }
  /* Facebook uses the first og:image, so the card with the studio name leads. */
  assert.ok(html.match(/<meta property="og:image" content="([^"]+)"/)[1].includes('assets/share-card.jpg'));
});

/* ---------- Order ---------- */

test('people first, then the ask, then the price', () => {
  const at = ['<h1>', 'id="tina"', 'id="chief"', 'id="weekly-song"', 'id="yours"', 'id="reviews"', 'id="process"', 'id="pricing"', 'id="memorial"', 'id="meet-tim"', 'id="faq"', 'id="closing"'].map((s) => [s, body.indexOf(s)]);
  for (const [s, i] of at) assert.ok(i > 0, `${s} is missing`);
  assert.deepEqual(at.map((x) => x[1]), at.map((x) => x[1]).sort((a, b) => a - b), 'sections are out of order');
});

test('addresses people already have still land somewhere', () => {
  for (const id of ['weekly-song', 'listen', 'memorial', 'process', 'pricing', 'callback', 'meet-tim', 'faq']) {
    assert.ok(body.includes(`id="${id}"`), `#${id} is linked from posts, the jukebox or search`);
  }
});

/* ---------- Songs ---------- */

test('every song is a real link that plays in place', () => {
  assert.ok(wall.length >= 4, 'the wall needs at least four people');
  assert.equal(songs.filter((s) => s.week).length, 1);
  for (const s of songs) {
    assert.ok(s.play, `${s.id} has no play link`);
    assert.ok(s.block.includes('<div class="art">'), `${s.id} has nowhere to put the player`);
    assert.ok(fs.existsSync(path.join(root, s.art)), `${s.art} is missing`);
    for (const file of s.block.matchAll(/data-file="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(root, file[1])), `${file[1]} is missing`);
  }
  for (const s of wall) assert.match(s.block, /<span class="name" style="--k:[\d.]+">/, `${s.id} needs a name`);
  assert.equal((body.match(/class="play"/g) || []).length, songs.length + 2, 'the songs, the WBOY segment and my own song');
  assert.ok(!/<iframe|<audio/.test(html), 'no player ships until someone presses play');
  assert.ok(js.includes('youtube-nocookie.com/embed/'));
  assert.ok(js.includes("out.textContent = 'Open on YouTube'"), 'the player always carries a way out for slow connections');
});

test('the weekly song is one marked block', () => {
  const block = body.slice(body.indexOf('<!-- WEEKLY SONG.'), body.indexOf('<!-- END WEEKLY SONG -->'));
  const week = songs.find((s) => s.week);
  assert.ok(block.includes('id="weekly-song"'));
  assert.ok(!html.replace(block, '').includes(week.play[1]), 'swapping the weekly song must not need a second edit');
  assert.ok(block.includes(`New this week: ${week.play[2]}<`), 'the title and the player title should match');
});

/* ---------- Contact ---------- */

test('every commission button is Message me, with text and call beside it', () => {
  const buttons = [...body.matchAll(/<a class="btn([^"]*)" href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => ({ cls: m[1], href: m[2], label: m[3] }));
  assert.equal((body.match(/class="btn/g) || []).length, buttons.length);
  const other = buttons.filter((b) => b.href !== MSG);
  assert.deepEqual(other, [{ cls: ' dk', href: 'sms:+13046771113', label: 'Text me' }], 'only the pinned bar has a second button');
  for (const id of ['yours', 'process', 'memorial', 'closing']) {
    const s = section(id);
    assert.ok(s.includes(`href="${MSG}"`), `#${id} needs a Message me button`);
    assert.match(s, /<p class="alt">or <a href="sms:\+13046771113">text me<\/a>/, `#${id} needs a text link beside it`);
  }
  const hero = body.slice(body.indexOf('class="hero"'), body.indexOf('id="listen"'));
  assert.ok(hero.includes(`<a class="btn" href="${MSG}" data-about>Message me about them</a>`));
  assert.ok(hero.includes('<p class="alt">or <a href="sms:+13046771113">text me</a> · <a href="tel:+13046771113">call 304-677-1113</a></p>'));
  assert.ok(section('closing').includes(CAL) && section('process').includes(CAL) && section('faq').includes(CAL), 'a callback is offered in three places');
  assert.ok(body.includes('I take calls every day, 8 to noon and 4 to 6 Eastern.'));
  assert.ok(body.includes('href="mailto:heartstringsstudiowv@gmail.com"'));
  assert.match(body, /<div class="pin" inert><a class="btn" href="https:\/\/m\.me\/61584734289007">/);
  assert.ok(!/<form[\s>]/.test(html), 'no order form');
  assert.ok(!/storyroom|Story Room/i.test(html + js), 'the Story Room must not come back');
});

/* The name a visitor types belongs in their own message only. Analytics reads
   links and events, so it must never be written into either. */
test('a typed name stays private', () => {
  assert.ok(!/\.href\s*=[^=][^;]*who\(\)|setAttribute\('href'/.test(js), 'the name must not be put in a link');
  const tracked = [...js.matchAll(/track\(([^;]*)\);/g)].map((m) => m[1]).join('\n');
  assert.ok(!/who\(|field\.|textContent|\bname\b(?!_)/.test(tracked), 'no event may carry text from the page or the box');
  assert.ok(js.includes("track('name_typed', { event_category: 'engagement' })"));
});

test('analytics tag and its events are wired up', () => {
  assert.ok(html.includes("gtag('config', 'G-TB4NQVQ8VZ')"), 'GA4 config missing');
  for (const event of ['scroll_depth', 'section_view', 'cta_click', 'generate_lead', 'song_play', 'song_30s', 'name_typed']) {
    assert.ok(js.includes(`'${event}'`), `missing ${event} event`);
  }
  assert.ok(js.includes("track(method + '_click'"), 'messenger, callback, sms and tel clicks');
  /* One tap is one lead. */
  assert.equal((js.match(/'generate_lead'/g) || []).length, 1);
  assert.equal((js.match(/'cta_click'/g) || []).length, 1, 'cta_click is for the jukebox only');
});

/* ---------- Copy rules ---------- */

/* Clients' quotes and song titles keep their own words. */
const visible = text(body.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<cite>.*?<\/cite>/g, ' ').replace(/<script[\s\S]*?<\/script>/g, ' '));

test('copy is first person and keeps its promises', () => {
  /* "We talk about them" and "once we've talked" are me and the client. */
  const studio = visible.replace('We talk about them.', '').replace('once we’ve talked', '');
  assert.doesNotMatch(studio, /\b(we|us|our|ours)\b/i);
  assert.doesNotMatch(visible, /(Text|Email|Message|Meet|with) Tim\b|Tim (answers|writes|will|starts)/);
  assert.doesNotMatch(html, /\bAI\b|guitar/i);
  assert.ok(visible.includes('48–72 hours, guaranteed'));
  assert.ok(visible.includes('If the finished song misses the mark, I start over from scratch.'));
  assert.ok(visible.includes('$150 up front by Venmo, Cash App, cash or check'), 'payment terms come before anyone writes');
});

test('24 hours is only promised to memorials and paid rush', () => {
  const addons = body.match(/<p class="addons">.*?<\/p>/)[0];
  assert.ok(addons.includes('24-hour rush delivery, guaranteed, is +$50. Rush is never charged on memorial songs. They are always ready in 24 hours.'));
  assert.ok(section('memorial').includes('a memorial song is ready in 24 hours. I never charge extra for that.'));
  const fast = section('faq').match(/How fast will I get my song\?<\/summary><p>(.*?)<\/p>/)[1];
  assert.ok(fast.indexOf('Memorial songs are always ready in 24 hours') < fast.indexOf('24-hour rush'));
  const elsewhere = body.replace(addons, '').replace(section('memorial'), '').replace(fast, '');
  assert.ok(!/24[- ]hours?/.test(elsewhere));
});

/* ---------- Readable, light, private ---------- */

test('nothing is set below 16px', () => {
  for (const [, size] of css.matchAll(/font-size:(?:clamp\()?([\d.]+)rem/g)) assert.ok(+size >= 1, `${size}rem is too small`);
  assert.ok(!/font-size:[\d.]+px/.test(css));
});

test('the page waits on nothing but itself', () => {
  assert.ok(!/fonts\.googleapis|fonts\.gstatic/.test(html + css), 'the font is served from assets/fonts');
  assert.ok(fs.existsSync(path.join(root, 'assets/fonts/besley.woff2')));
  assert.ok(css.includes('prefers-reduced-motion:reduce'));
});

/* GitHub Pages publishes every file in the repo unless told not to. */
test('internal notes are kept off the live site', () => {
  const config = read('_config.yml');
  for (const p of ['CLAUDE.md', 'PRODUCT.md', 'KEEPSAKE-OPERATIONS.md', 'docs/', 'tests/', 'tools/', 'package.json']) {
    assert.ok(config.includes(`  - ${p}\n`), `${p} should be excluded in _config.yml`);
  }
  for (const p of ['CNAME', 'memorial', 'assets', 'keepsake-builder.html', 'robots.txt']) {
    assert.ok(!config.includes(`- ${p}`), `${p} must stay published`);
  }
});
