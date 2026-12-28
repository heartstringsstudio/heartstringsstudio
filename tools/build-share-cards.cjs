/* Draw the cards a link to the site renders in Facebook, Messenger and iMessage.

     node tools/build-share-cards.cjs        (needs Playwright and Chromium)

     assets/share-card.jpg            the home page
     assets/share-card-memorial.jpg   the memorial page, quiet on purpose

   Both are 1200x630 in the home page's own typeface and colours. After a
   change, bump the ?v= on the card's address in the page's head, then run the
   page through Facebook's Sharing Debugger. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const assets = path.join(__dirname, '..', 'assets');
const data = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(assets, file)).toString('base64')}`;

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Besley;src:url(${data('fonts/besley.woff2', 'font/woff2')}) format("woff2");font-weight:400 900}
*{box-sizing:border-box;margin:0}
body{font-family:Besley;-webkit-font-smoothing:antialiased}
.card{width:1200px;height:630px;position:relative;overflow:hidden}
#home{background:#64161b;color:#ffe9d2;padding:56px 60px}
#home h1{font-weight:800;font-size:124px;line-height:.98;letter-spacing:-.035em}
.who{position:absolute;left:60px;bottom:46px;display:flex;gap:24px;align-items:center;font-size:34px;line-height:1.25}
.who img{width:104px;height:104px;border-radius:50%}
.who b{font-weight:800;display:block}
#memorial{background:#10201d;color:#dfe9e4;text-align:center}
#memorial img{position:absolute;left:0;bottom:0;width:100%}
#memorial::after{content:"";position:absolute;inset:0;background:linear-gradient(#10201d 30%,#10201d00 72%)}
#memorial div{position:relative;z-index:2;padding-top:66px}
#memorial h1{font-weight:700;font-size:92px;line-height:1.04;letter-spacing:-.03em}
#memorial p{font-size:34px;margin-top:22px;font-weight:500}
</style>
<div class="card" id="home"><h1>I write songs<br>with somebody’s<br>name on them.</h1>
<div class="who"><img src="${data('tim-face.webp', 'image/webp')}"><span><b>Tim Harbert</b>Heartstrings Studio, WV</span></div></div>
<div class="card" id="memorial"><img src="${data('memorial-dusk-wide.webp', 'image/webp')}">
<div><h1>A song for someone<br>you love and miss.</h1><p>Heartstrings Studio, West Virginia</p></div></div>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 1260 } });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  for (const [id, file] of [['home', 'share-card.jpg'], ['memorial', 'share-card-memorial.jpg']]) {
    await page.locator(`#${id}`).screenshot({ path: path.join(assets, file), type: 'jpeg', quality: 92 });
    console.log('wrote', file);
  }
  await browser.close();
})();
