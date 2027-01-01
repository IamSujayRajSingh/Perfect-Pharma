{
  const { products, t, cfg, page } = JSON.parse(document.getElementById('data').textContent);
  const $ = (s, r = document) => r.querySelector(s);
  const inr = n => '₹' + n.toLocaleString('en-IN');
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  };

  // Which ad brought this visitor: kept for the visit and sent with the order.
  const query = new URLSearchParams(location.search);
  const src = {};
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid']) if (query.get(k)) src[k] = query.get(k).slice(0, 200);
  if (Object.keys(src).length) store.set('src', src);

  const track = (name, value) => {
    const money = value ? { value, currency: 'INR' } : {};
    if (window.fbq) fbq('track', name, money);
    if (window.gtag) {
      gtag('event', name === 'Lead' ? 'generate_lead' : 'contact', money);
      if (name === 'Lead' && cfg.googleAdsConversion) gtag('event', 'conversion', { send_to: cfg.googleAdsConversion, ...money });
    }
  };
  document.addEventListener('click', e => { if (e.target.closest('a[href^="tel:"], a[data-wa]')) track('Contact'); });

  if (page.thanks) {
    const lead = store.get('lead');
    if (lead) { track('Lead', lead.value); store.set('lead', null); }
  }

  const waLink = text => `https://wa.me/91${cfg.phone}?text=${encodeURIComponent(text)}`;
  const mobile = v => v.replace(/\D/g, '').replace(/^(?:0|91)(?=\d{10}$)/, '');
  const show = (form, id, msg) => {
    const box = $(`[data-err="${id}"]`, form.closest('section, .slip') || form), input = form.elements[id];
    if (box) box.textContent = msg || '';
    if (input?.setAttribute) input.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  };

  async function deliver(form, payload, text, value) {
    const box = $('.done', form), btn = $('[type=submit]', form), link = waLink(text);
    const say = (msg, label) => {
      box.hidden = false;
      box.replaceChildren(document.createTextNode(msg));
      const a = Object.assign(document.createElement('a'), { href: link, target: '_blank', rel: 'noopener', className: 'btn dark', textContent: label });
      box.append(a); box.scrollIntoView({ block: 'nearest' });
    };
    if (!cfg.formEndpoint) {
      window.open(link, '_blank', 'noopener');
      track('Contact');
      return say(t.wa, t.waBtn);
    }
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = t.sending;
    try {
      const res = await fetch(cfg.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...payload, page: location.pathname, source: store.get('src') || {} }) });
      if (!(await res.json()).ok) throw new Error('rejected');
      store.set('lead', { value }); store.set('slip', {});
      location.href = page.root + 'thank-you.html';
    } catch {
      btn.disabled = false; btn.textContent = label;
      say(t.fail, t.failBtn);
    }
  }

  // Order slip
  const slip = $('#order');
  let items = store.get('slip') || {};
  for (const k of Object.keys(items)) if (!products[k]) delete items[k];
  if (page.product && !Object.keys(items).length) items[page.product] = 1;
  // Every full set in an offer gets the offer price; extra pieces cost the single price.
  const cost = (k, q) => { const { price, offer: o } = products[k]; return o ? Math.floor(q / o.qty) * o.price + (q % o.qty) * price : price * q; };
  const sum = () => Object.entries(items).reduce((n, [k, q]) => n + cost(k, q), 0);

  // save=false for the first draw: only looking at a product page must not fill the slip elsewhere.
  function draw(save = true) {
    if (save) store.set('slip', items);
    const count = Object.values(items).reduce((a, b) => a + b, 0);
    document.querySelectorAll('[data-count]').forEach(el => { el.textContent = count ? ` (${count})` : ''; });
    if (!slip) return;
    const list = $('.lines', slip);
    list.replaceChildren(...Object.entries(items).map(([k, q]) => {
      const li = document.createElement('li'), name = document.createElement('span'), qty = document.createElement('div'), amt = document.createElement('b');
      name.textContent = products[k].name; qty.className = 'qty'; amt.textContent = inr(cost(k, q));
      const step = (d, sign, label) => {
        const b = Object.assign(document.createElement('button'), { type: 'button', textContent: sign });
        b.setAttribute('aria-label', `${label}: ${products[k].name}`); b.dataset.k = k; b.dataset.d = d;
        return b;
      };
      const n = Object.assign(document.createElement('span'), { textContent: q });
      qty.append(step(-1, '−', t.less), n, step(1, '+', t.more));
      li.append(name, qty, amt);
      return li;
    }));
    if (!count) list.append(Object.assign(document.createElement('li'), { className: 'none', textContent: t.empty }));
    $('.total b', slip).textContent = inr(sum());
  }

  if (slip) {
    const form = $('form', slip);
    $('.lines', slip).addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const { k, d } = b.dataset;
      items[k] = Math.min(99, items[k] + Number(d)); if (items[k] < 1) delete items[k];
      draw();
      ($(`.lines button[data-k="${k}"][data-d="${d}"]`, slip) || $('#pick')).focus();
    });
    $('#pick').addEventListener('change', e => {
      const k = e.target.value; if (!k) return;
      items[k] = Math.min(99, (items[k] || 0) + 1); e.target.value = ''; show(form, 'items', ''); draw();
    });
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-add]'); if (!b) return;
      e.preventDefault();
      if (b.dataset.qty) items[b.dataset.add] = Math.max(items[b.dataset.add] || 0, Number(b.dataset.qty));
      else if (!('once' in b.dataset) || !items[b.dataset.add]) items[b.dataset.add] = Math.min(99, (items[b.dataset.add] || 0) + 1);
      show(form, 'items', ''); draw(); slip.scrollIntoView();
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (form.elements.website.value) return;
      const f = Object.fromEntries(['name', 'phone', 'pin', 'address'].map(k => [k, form.elements[k].value.trim()]));
      f.phone = mobile(f.phone);
      const ok = [
        show(form, 'items', Object.keys(items).length ? '' : t.eItems),
        show(form, 'name', f.name.length > 1 ? '' : t.eName),
        show(form, 'phone', /^[6-9]\d{9}$/.test(f.phone) ? '' : t.ePhone),
        show(form, 'pin', /^[1-9]\d{5}$/.test(f.pin) ? '' : t.ePin),
        show(form, 'address', f.address.length > 9 ? '' : t.eAddr),
      ];
      if (ok.includes(false)) { ($('[aria-invalid=true]', form) || $('#pick')).focus(); return; }
      const lines = Object.entries(items).map(([k, q]) => `${products[k].name} x ${q} = ${inr(cost(k, q))}`);
      const value = sum();
      deliver(form, { type: 'COD order', ...f, items: lines.join('\n'), total: value },
        ['COD order', ...lines, `Total: ${inr(value)}`, '', `Name: ${f.name}`, `Mobile: ${f.phone}`, `Address: ${f.address}`, `PIN: ${f.pin}`].join('\n'), value);
    });
  }
  draw(false);

  // Enquiry form
  const ask = $('#ask-form');
  if (ask) ask.addEventListener('submit', e => {
    e.preventDefault();
    if (ask.elements.website.value) return;
    const f = Object.fromEntries(['name', 'phone', 'about', 'message'].map(k => [k, ask.elements[k].value.trim()]));
    f.phone = mobile(f.phone);
    const ok = [show(ask, 'name', f.name.length > 1 ? '' : t.eName), show(ask, 'phone', /^[6-9]\d{9}$/.test(f.phone) ? '' : t.ePhone)];
    if (ok.includes(false)) { $('[aria-invalid=true]', ask).focus(); return; }
    deliver(ask, { type: 'Enquiry', ...f }, [`Enquiry: ${f.about}`, `Name: ${f.name}`, `Mobile: ${f.phone}`, f.message].filter(Boolean).join('\n'), 0);
  });
}
