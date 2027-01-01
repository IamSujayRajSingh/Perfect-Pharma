// Run `node build.mjs` after any change. It writes the finished site to dist/.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { products, perfect5hi } from './src/products.mjs';
import { details, details5hi } from './src/details.mjs';
import { T } from './src/i18n.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(readFileSync(join(here, 'config.json'), 'utf8'));
const dist = join(here, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
cpSync(join(here, 'src/assets'), join(dist, 'assets'), { recursive: true });

// Cloudflare serves pages without .html, so the public addresses leave it out.
const pageUrl = path => `${cfg.siteUrl}/${path === 'index.html' ? '' : path.replace(/\.html$/, '')}`;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const inr = n => '₹' + n.toLocaleString('en-IN');
const tel = `tel:+91${cfg.phone}`;
const phone = `${cfg.phone.slice(0, 5)} ${cfg.phone.slice(5)}`;
const wa = text => `https://wa.me/91${cfg.phone}?text=${encodeURIComponent(text)}`;
const address = 'Prop. No. 9-503-56, TPC No. 1560, Plot No. 19, Ground Floor, Ankali Road, Raibag, Karnataka 591317';
const maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Perfect Pharma and General Stores, Ankali Road, Raibag, Karnataka 591317');
const src = (p, root) => (p.local ? root : '') + p.img;
const icon = {
  call: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.4A10 10 0 1 0 12 2zM8.300 7.200c.3 0 .6 0 .8.500l.8 1.900c.1.300 0 .500-.1.700l-.7.900c.8 1.500 2 2.600 3.600 3.300l.9-1.100c.2-.300.500-.300.800-.200l1.900.900c.300.200.500.300.400.700-.1 1.200-1 2.100-2.300 2.100-3.600-.2-7.700-4.300-7.900-7.400 0-1.200.8-2.300 1.800-2.300z"/></svg>',
};

const fill = (s, o) => s.replace('{q}', o.qty).replace('{p}', inr(o.price));
const gainList = g => `<ul class="gains">${g.map(([n, w]) => `<li><b>${esc(n)}</b> ${esc(w)}</li>`).join('')}</ul>`;

const slip = (t, lang) => `<div class="slip" id="order">
  <header><h2>${t.order}</h2><span class="stamp">${t.cod}</span></header>
  <ul class="lines" aria-live="polite"></ul>
  <div class="total"><span>${t.total}</span><b>₹0</b></div>
  <p class="fine">${t.plus}</p>
  <form novalidate>
    <label>${t.pick}<select id="pick"><option value="">${t.pickPh}</option>${products.map(p => `<option value="${p.slug}">${esc(p.name)}, ${inr(p.price)}${p.offer ? ` (${fill(t.offer, p.offer)})` : ''}</option>`).join('')}</select><span class="err" data-err="items" role="alert"></span></label>
    <label>${t.name}<input name="name" autocomplete="name" maxlength="80"><span class="err" data-err="name"></span></label>
    <div class="two">
      <label>${t.phone}<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16"><span class="err" data-err="phone"></span></label>
      <label>${t.pin}<input name="pin" inputmode="numeric" autocomplete="postal-code" maxlength="6"><span class="err" data-err="pin"></span></label>
    </div>
    <label>${t.addr}<textarea name="address" rows="2" autocomplete="street-address" maxlength="400" placeholder="${t.addrHint}"></textarea><span class="err" data-err="address"></span></label>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn dark" type="submit">${t.send}</button>
    <p class="fine">${t.hold}</p>
    <div class="done" role="status" hidden></div>
    <noscript>${t.noscript} <a href="${tel}">${phone}</a></noscript>
  </form>
</div>`;

const askBand = root => `<section class="ask band" id="contact"><div class="wrap">
  <div>
    <h2>Clinic, medical shop or dairy? Know the full cost before you commit.</h2>
    <p class="sub">Tell us the products, the quantity and your PIN code. We call you back with stock, trade price, minimum quantity and delivery, so you can compare properly.</p>
    <dl>
      <div><dt>Shop</dt><dd><a href="${maps}" target="_blank" rel="noopener">Perfect Pharma &amp; General Stores, ${address}</a></dd></div>
      <div><dt>Phone and WhatsApp</dt><dd><a href="${tel}">${phone}</a></dd></div>
      <div><dt>Email</dt><dd><a href="mailto:${cfg.email}">${cfg.email}</a></dd></div>
    </dl>
  </div>
  <form id="ask-form" novalidate>
    <h3 style="color:var(--ink)">Tell us once. We will call you.</h3>
    <label>Your name<input name="name" autocomplete="name" maxlength="80"><span class="err" data-err="name"></span></label>
    <label>Mobile number<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16"><span class="err" data-err="phone"></span></label>
    <label>What is it about?<select name="about"><option>Wholesale or bulk price</option><option>A question about a product</option><option>An order I have placed</option><option>Something else</option></select></label>
    <label>Message (optional)<textarea name="message" rows="3" maxlength="1000" placeholder="Business name, products, quantity, PIN code"></textarea></label>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn dark" type="submit">Get my call back</button>
    <p class="fine">We use your number only to reply. <a href="${root}privacy.html">Privacy</a></p>
    <div class="done" role="status" hidden></div>
  </form>
</div></section>`;

function page({ path, title, desc, body, lang = 'en', product, sensitive, thanks, noindex, image, ld }) {
  const depth = path.split('/').length - 1, root = '../'.repeat(depth), t = T[lang];
  const url = pageUrl(path);
  const names = Object.fromEntries(products.map(p => [p.slug, { name: p.name, price: p.price, offer: p.offer }]));
  const data = JSON.stringify({ products: names, t, cfg: { phone: cfg.phone, formEndpoint: cfg.formEndpoint, googleAdsConversion: cfg.googleAdsConversion }, page: { root, product, thanks } }).replace(/</g, '\\u003c');
  const hasSlip = body.includes('id="order"');
  // Health data: product pages marked sensitive never load ad trackers.
  const tags = sensitive ? '' :
    (cfg.metaPixelId ? `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${esc(cfg.metaPixelId)}');fbq('track','PageView');</script>` : '') +
    (cfg.googleTagId ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(cfg.googleTagId)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${esc(cfg.googleTagId)}');${cfg.googleAdsConversion ? `gtag('config','${esc(cfg.googleAdsConversion.split('/')[0])}');` : ''}</script>` : '');
  const html = `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${esc(image || cfg.siteUrl + '/assets/cow-hero.jpg')}">
<meta name="theme-color" content="#14632f">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Devanagari:wdth,wght@75..125,400..800&family=Anek+Latin:wdth,wght@75..125,400..800&display=swap">
<link rel="stylesheet" href="${root}assets/site.css">${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}${tags}</head>
<body>
<header class="top"><div class="wrap">
  <a class="logo" href="${root}index.html"><img src="${root}assets/logo.png" width="600" height="129" alt="Perfect Pharma, home"></a>
  <nav aria-label="Main"><a href="${root}products.html">All products</a><a href="${root}index.html#animals">Animal care</a><a href="${root}index.html#wellness">Personal care</a><a href="${root}index.html#how">How COD works</a><a href="${root}index.html#contact">Wholesale</a></nav>
  <a class="btn line" href="${tel}">${icon.call}${phone}</a>
</div></header>
<main>${body}</main>
<footer><div class="wrap">
  <div><b>Perfect Pharma &amp; General Stores</b><p>${address}</p></div>
  <ul><li><a href="${root}products.html">All products</a></li><li><a href="${root}index.html#animals">Animal care</a></li><li><a href="${root}index.html#wellness">Personal care</a></li><li><a href="${root}index.html#contact">Wholesale and contact</a></li></ul>
  <ul><li><a href="${root}privacy.html">Privacy</a></li><li><a href="${root}terms.html">Orders and terms</a></li><li><a href="${tel}">${phone}</a></li></ul>
</div></footer>
<div class="bar"><a class="btn line" href="${tel}">${t.call}</a><a class="btn line" data-wa href="${esc(wa('Hello Perfect Pharma, I have a question.'))}" target="_blank" rel="noopener">${t.whatsapp}</a><a class="btn" href="${hasSlip ? '' : root + 'index.html'}#order">${t.orderBtn}<span data-count></span></a></div>
<script type="application/json" id="data">${data}</script><script src="${root}assets/site.js"></script>
</body></html>`;
  const out = join(dist, path);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  if (!noindex) urls.push(url);
}
const urls = [];

const item = (p, root = '') => `<article class="item">
  <a class="pic" href="${root}products/${p.slug}.html" tabindex="-1" aria-hidden="true"><img src="${src(p, root)}" alt="" width="296" height="296" loading="lazy"${p.wide ? ' class="wide"' : p.tall ? ' class="tall"' : ''}></a>
  <div><h3><a href="${root}products/${p.slug}.html">${esc(p.name)}</a></h3><p class="meta">${esc(p.pack)}</p><p>${esc(p.short)}</p><a class="more" href="${root}products/${p.slug}.html" aria-label="View ${esc(p.name)}">View product</a></div>
  <div class="buy"><b>${inr(p.price)}</b>${p.offer ? `<span class="offer">${fill(T.en.offer, p.offer)}</span>` : ''}<button class="btn" type="button" data-add="${p.slug}" aria-label="Add ${esc(p.name)} to order slip">Add to slip</button></div>
</article>`;
const need = (id, h, d, g) => `<div class="need"${id ? ` id="${id}"` : ''}><div><h3 style="font-size:30px">${h}</h3><p class="sub">${d}</p></div><div class="items">${products.filter(p => p.group === g).map(p => item(p)).join('')}</div></div>`;

const bySlug = Object.fromEntries(products.map(p => [p.slug, p]));
const rs = slug => inr(bySlug[slug].price);
const pack = (slug, w, h) => `<img src="assets/banners/${slug}.webp" alt="${esc(bySlug[slug].name)}" width="${w}" height="${h}" loading="lazy">`;
const banner = (kind, title, text, slug, more, art) => `<aside class="banner ${kind}"><div class="say"><h3>${title}</h3><p>${text}</p>
  <div class="row"><button class="btn dark" type="button" data-add="${slug}">Order for ${rs(slug)}</button><a class="btn line" href="products/${more[0]}.html">${more[1]}</a></div></div><div class="art">${art}</div></aside>`;
const banners = {
  ticks: banner('sky', 'Five soaps. ₹130 each. Nothing hidden.', 'Perfect-5 is ₹650 for five 75 g bars. See the ingredients, the animals on the pack and the warnings before you order.', 'perfect-5-soap', ['perfect-5-soap', 'Check it first'],
    `<img class="photo" src="assets/soap-bar.jpg" alt="One blue Perfect-5 soap" width="478" height="480" loading="lazy">${pack('perfect-5-soap', 700, 446)}`),
  feed: banner('sun', 'Minerals for every day. Energy for the hard days.', `Perfect Min is about ₹240 a kilo in a 5 kg tub. Perfect Advance Gel is ready to give, ${rs('perfect-advance-gel')} a bottle.`, 'perfect-min', ['perfect-advance-gel', 'See the gel'],
    pack('perfect-min', 512, 640) + pack('perfect-advance-gel', 160, 760)),
  wellness: banner('rose', 'One minute for your hair. No oil to wash out.', `Trukesh is a light daily spray that is not sticky. We also have shudh shilajit resin, 10 g for ${rs('shilajit-resin')}.`, 'trukesh-hair-spray', ['shilajit-resin', 'See shilajit'],
    pack('trukesh-hair-spray', 190, 760) + pack('shilajit-resin', 536, 560)),
};

page({ path: 'index.html', title: 'Perfect Pharma | Animal care, cash on delivery', desc: 'Know what you are buying before you pay. Animal care, mineral mixtures and personal care with clear prices, clear warnings and cash on delivery.',
  ld: { '@context': 'https://schema.org', '@type': 'Store', name: 'Perfect Pharma & General Stores', telephone: '+91' + cfg.phone, url: cfg.siteUrl, address: { '@type': 'PostalAddress', streetAddress: 'Plot No. 19, Ground Floor, Ankali Road', addressLocality: 'Raibag', addressRegion: 'Karnataka', postalCode: '591317', addressCountry: 'IN' } },
  body: `<section class="hero"><div class="wrap">
  <div class="copy"><h1>Know what you are buying. Pay when it is in your hands.</h1>
    <p>Animal care and feed supplements from a real shop in Raibag, Karnataka. See the price, what is inside and who should not buy it, before you spend a rupee.</p>
    ${gainList([['₹0', 'to pay today'], ['1', 'call to confirm'], ['Cash', 'at your door']])}
    <div class="row"><a class="btn" href="#animals">Find my product</a><a class="btn line" data-wa href="${esc(wa('Hello Perfect Pharma, I have a question before I buy.'))}" target="_blank" rel="noopener">${icon.chat}Ask before I buy</a></div></div>
  <img class="cow" src="assets/cow-hero.jpg" width="404" height="590" alt="Brown and white cow beside a fence" fetchpriority="high">
  ${slip(T.en, 'en')}
</div></section>
<section class="band worry"><div class="wrap split"><div><h2>The costliest product is the one that does not suit your animal.</h2><p class="sub">You pay for it, it sits on the shelf, and the problem is still there. So we answer the hard questions before you order.</p></div>
  <dl>${[
    ['Will it suit my animal?', 'Each animal product page shows the animals on the label and says when not to buy. If you are unsure, take the page to your vet.'],
    ['Is it worth the money?', `We do the sums for you. ₹130 for one soap. About ₹14 a day for a cow on Power Booter.`],
    ['Is it genuine?', 'You buy from a shop you can visit, on Ankali Road in Raibag. Check the batch number and expiry on the pack when it arrives.'],
    ['What if I pay and nothing comes?', 'You pay nothing on this website. You hand over cash when the parcel reaches you.'],
  ].map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join('')}</dl></div></section>
<section class="band first"><div class="wrap" id="animals"><h2>What do you need today?</h2>
  ${banners.ticks}${need('', 'Ticks, fleas and lice', 'Scratching has many causes, so ask your vet what you are dealing with. Then choose by the animals on the label.', 'ticks')}
  ${banners.feed}${need('', 'Milk, minerals and energy', 'Good fodder can still be short of minerals. Compare by cost per kilo or per day. If milk drops suddenly, call a vet first.', 'feed')}
  <div id="wellness">${banners.wellness}${need('', 'Personal care', 'For people, not animals. No miracle claims: each page says what the product is and who should avoid it.', 'wellness')}</div>
</div></section>
<section class="tint band" id="how"><div class="wrap"><h2>₹0 now. One call. Cash at your door.</h2>
  <ol class="steps"><li><h3>Send the order slip</h3><p>Choose your products and add your address and mobile number. There is no login and no online payment.</p></li><li><h3>Hear the full price</h3><p>We call to confirm the items, any delivery charge and when to expect it. You can still say no.</p></li><li><h3>Pay when it reaches you</h3><p>Hand over the cash when the parcel is at your door.</p></li></ol></div></section>
<section class="band"><div class="wrap"><h2>Four checks that save you from a wrong purchase</h2><p class="sub">Use them with us, or with any other seller.</p>
  <ol class="steps four"><li><h3>Identify</h3><p>Ask a vet what the problem is. A guess is what costs you twice.</p></li><li><h3>Verify</h3><p>Match the label to your animal. Read the warnings, batch and expiry.</p></li><li><h3>Care</h3><p>Use it only as the label or your vet says. More is not better.</p></li><li><h3>Maintain</h3><p>Write down the date, what you used and what changed. Show it to your vet.</p></li></ol></div></section>
${askBand('')}
<section class="band"><div class="wrap split"><h2>Questions before you order</h2><div>
  <details open><summary>Do I have to pay anything online?</summary><p>No. This website does not take payments. If anyone asks you to pay in advance in our name, call ${phone} before you send money.</p></details>
  <details><summary>What if I am not sure it suits my animal?</summary><p>Do not order yet. We can tell you what is on the label, but only a vet can say what suits your animal. Each product page has the details to show them.</p></details>
  <details><summary>Will I be surprised by the final price?</summary><p>No. The product price is on this website, and we tell you any delivery charge on the call. Nothing is sent until you agree.</p></details>
  <details><summary>How can I check that the product is genuine?</summary><p>Look for the maker’s name, batch number and expiry on the pack. If anything looks wrong, do not use it. Keep the packing and call ${phone}.</p></details>
  <details><summary>Do you deliver to my village?</summary><p>We send parcels across India. Give your PIN code on the slip and we will confirm on the call that a courier reaches you.</p></details>
  <details><summary>Can I change or cancel my order?</summary><p>Yes, tell us when we call to confirm, or call ${phone} before it is sent.</p></details>
  <details><summary>Can I buy at the shop?</summary><p>Yes. We are on Ankali Road in Raibag. <a href="${maps}" target="_blank" rel="noopener">Open the map</a></p></details>
</div></div></section>` });

page({ path: 'products.html', title: 'All products and prices | Perfect Pharma', desc: 'Every Perfect Pharma product with its price: tick care, mineral mixture, feed supplements and personal care. Cash on delivery across India.',
  body: `<section class="band"><div class="wrap shop"><div><h1>Every product. Every price.</h1><p class="sub">Add what you need to the slip. Pay ₹0 today and cash when it arrives.</p>
  ${[['Ticks, fleas and lice', 'ticks'], ['Milk, minerals and energy', 'feed'], ['Personal care', 'wellness']].map(([h, g]) => `<section><h2>${h}</h2><div class="items">${products.filter(p => p.group === g).map(p => item(p)).join('')}</div></section>`).join('')}</div>
  ${slip(T.en, 'en')}</div></section>` });

const groupName = { ticks: 'Ticks, fleas and lice', feed: 'Milk, minerals and energy', wellness: 'Personal care' };
function productPage(p, lang) {
  const d = lang === 'hi' ? details5hi : details[p.slug];
  // Same section first, then others. Adult-only items are never suggested.
  const also = [...products].sort((a, b) => (b.group === p.group) - (a.group === p.group)).filter(x => x.slug !== p.slug && !x.sensitive && (x.group === 'wellness') === (p.group === 'wellness')).slice(0, 3);
  const t = T[lang], root = '../', path = lang === 'hi' ? 'hi/perfect-5.html' : `products/${p.slug}.html`;
  const v = lang === 'hi' ? { ...p, ...perfect5hi } : p;
  page({ path, lang, product: p.slug, sensitive: p.sensitive, title: `${v.name} | ${inr(p.price)}, ${t.cod}`, desc: v.lead, image: p.local ? `${cfg.siteUrl}/${p.img}` : p.img,
    ld: { '@context': 'https://schema.org', '@type': 'Product', name: v.name, description: v.lead, image: p.local ? `${cfg.siteUrl}/${p.img}` : p.img, offers: { '@type': 'Offer', price: p.price, priceCurrency: 'INR', url: pageUrl(path) } },
    body: `${lang === 'en' ? `<nav class="crumbs wrap" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <a href="../products.html">All products</a> / <a href="../index.html#${p.group === 'wellness' ? 'wellness' : 'animals'}">${groupName[p.group]}</a> / <span aria-current="page">${esc(p.name)}</span></nav>` : ''}<section class="hero product"><div class="wrap">
  <div class="shot"><img src="${src(p, root)}" alt="${esc(v.name)}" width="600" height="800" fetchpriority="high"${p.wide ? ' class="wide"' : ''}></div>
  <div class="copy"><h1${v.title.length > 40 ? ' style="font-size:clamp(34px,4vw,50px)"' : ''}>${esc(v.title)}</h1><p>${esc(v.lead)}</p>
    <div class="price">${inr(p.price)}<small>${esc(v.name)}, ${esc(v.pack)}</small></div>
    ${gainList(v.gains)}
    <div class="row"><button class="btn" type="button" data-once data-add="${p.slug}">${t.cta}</button>${p.offer ? `<button class="btn" type="button" data-add="${p.slug}" data-qty="${p.offer.qty}">${fill(t.offerBtn, p.offer)}</button>` : ''}<a class="btn line" data-wa href="${esc(wa(`Hello Perfect Pharma, I have a question about ${p.name}.`))}" target="_blank" rel="noopener">${icon.chat}${t.ask}</a>${p.photos ? (lang === 'hi' ? '<a class="btn line" href="../products/perfect-5-soap.html" lang="en">English</a>' : '<a class="btn line" href="../hi/perfect-5.html" lang="hi">हिन्दी</a>') : ''}</div></div>
  ${slip(t, lang)}
</div></section>
<section class="band"><div class="wrap split">
  <div><h2>${t.get}</h2><div class="points">${v.points.map(([a, b]) => `<div><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div></div>
  <div><h2>${t.facts}</h2><table>${v.facts.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</table>
  <div class="care"><h3>${t.care}</h3><p>${esc(v.care)}</p></div></div>
</div>${p.photos ? `<div class="wrap"><div class="photos"><figure><img src="../assets/soap-bar.jpg" width="478" height="480" alt="${t.photo}" loading="lazy"><figcaption>${t.photo}</figcaption></figure></div></div>` : ''}</section>
<section class="band fits"><div class="wrap split">${[['yes', t.yes], ['no', t.no]].map(([k, h]) => `<div class="fit ${k}"><h2>${h}</h2><ul>${v.fit[k].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></section>
<section class="tint band"><div class="wrap"><h2>${t.use}</h2><ol class="steps">${d.use.map(x => `<li><p>${esc(x)}</p></li>`).join('')}</ol></div></section>
<section class="band"><div class="wrap split"><h2>${t.faq}</h2><div>${d.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div></section>
${lang === 'en' ? `<section class="band also"><div class="wrap"><h2>More from this shop</h2><div class="items">${also.map(x => item(x, root)).join('')}</div></div></section>${askBand(root)}` : ''}` });
}
products.forEach(p => productPage(p, 'en'));
productPage(products[0], 'hi');

const prose = (path, title, html, extra = {}) => page({ path, title: `${title} | Perfect Pharma`, desc: title, body: `<section class="band"><div class="wrap"><div class="prose"><h1>${title}</h1>${html}</div></div></section>`, ...extra });
prose('thank-you.html', 'We have your details', `<p class="sub">We will call you on the number you gave. If you placed an order, nothing is sent until you confirm it on that call, and you pay when it arrives.</p><p>Need to change something? Call <a href="${tel}">${phone}</a>.</p><p><a class="btn" href="index.html">Back to the shop</a></p>`, { thanks: true, noindex: true });
prose('privacy.html', 'Privacy', `<p>When you place an order or ask for a call back, we collect your name, mobile number, address, PIN code, the products you chose and any message you write. We use them to call you, deliver your order and answer you.</p><h2>Who sees it</h2><p>Our shop team, the courier that delivers your parcel, and the services that carry the form or WhatsApp message to us. We do not sell your details.</p><h2>Advertising</h2><p>We may use Meta and Google tags to see which advertisements bring orders. We do not load them on the pages for Josh H or the de-addiction sachets. We also note which advertisement link you arrived from and save it with your order.</p><h2>Your choices</h2><p>To see, correct or delete your details, call <a href="${tel}">${phone}</a> or write to <a href="mailto:${cfg.email}">${cfg.email}</a>.</p>`);
prose('terms.html', 'Orders and terms', `<h2>Ordering</h2><p>An order slip is a request. The order is confirmed when we speak to you and agree the items, total and address.</p><h2>Price and payment</h2><p>Prices are in Indian rupees. You pay in cash on delivery. Any delivery charge is told to you before we send the parcel.</p><h2>Changes, damage and returns</h2><p>You can cancel by phone before the parcel is sent. If a parcel arrives damaged or wrong, call <a href="${tel}">${phone}</a> as soon as you can and keep the packing.</p><h2>Using the products</h2><p>Read the label before use. The information on this website does not replace advice from a doctor or a vet.</p>`);

writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${u}</loc></url>`).join('')}</urlset>`);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${cfg.siteUrl}/sitemap.xml\n`);
console.log(`Built ${urls.length + 1} pages in dist/`);
