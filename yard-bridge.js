/* Pine Country — load once, after the homepage app.js. No submit or booking calls. */
(() => {
  'use strict';
  const studio = ['/yard/', '/yard/index.html', '/yard'].includes(location.pathname);
  if (!studio && !['/', '/index.html'].includes(location.pathname)) return;
  const $ = q => document.querySelector(q);
  const hero = $('.hero2 a[data-track="cta_click"][data-label="hero"][href="#inquiry"]');
  const form = $('#inq-form'), done = $('#inq-done'), service = $('#iq-svc');
  const notes = $('#iq-desc'), input = $('#iq-photos'), thumbs = $('#iq-thumbs');
  if (!studio) {
    if (!hero || !form || !done || !service || !notes || !input || !thumbs || form.dataset.yardBridge) return;
    form.dataset.yardBridge = '1';
  }

  const pick = new URLSearchParams(location.search).get('pick');
  const returning = location.hash === '#inquiry' && ['pavers', 'turf', 'both'].includes(pick);
  const key = 'pcl-yard-brief-v1', group = 'pcl-yard-arm-v1', visit = 'pcl-yard-exposure-v1';
  const modes = ['self', 'team', 'estimate'];
  let arm, exposed = false, lane = '', entry = null;

  // Only fixed event names and allowlisted categories. No URL, ID, contact or form data.
  function metric(ev, choice) {
    if (!exposed) return;
    try {
      const once = 'pcl-yard-once-v1:' + ev;
      if (sessionStorage.getItem(once)) return;
      sessionStorage.setItem(once, '1');
      const label = arm + (ev === 'yard_choice' ? ':' + choice : ev === 'yard_return' || ev === 'yard_inquiry' ? lane : '');
      window.dispatchEvent(new CustomEvent('pcl:yard-metric', { detail: { ev, label } }));
      if (location.origin !== 'https://pinecountrylandscape.com' || localStorage.getItem('pcl_internal') === '1') return;
      const url = new URL(window.PCL_CONFIG.bookingEndpoint);
      if (url.origin !== 'https://script.google.com' || !url.pathname.endsWith('/exec')) return;
      const body = JSON.stringify({action: 'ev', ev, label, page: studio ? '/yard/' : '/', refHost: '', src: '', med: '', cmp: '',
        dev: matchMedia('(max-width: 820px)').matches ? 'phone' : 'desktop', internal: false});
      fetch(url.href, {method: 'POST', body, keepalive: true, mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer'}).catch(() => {});
    } catch (_) { /* Analytics cannot break the form. */ }
  }

  // Optional /yard/ hook. Direct visits have no assignment and never enter the randomized test.
  if (studio) {
    try {
      arm = localStorage.getItem(group);
      exposed = arm === 'trial' && sessionStorage.getItem(visit) === arm;
      window.pclTrackYardChoice = mode => {
        if (modes.includes(mode)) metric('yard_choice', mode);
      };
    } catch (_) { /* Studio remains functional without tracking. */ }
    return;
  }

  try {
    arm = localStorage.getItem(group);
    if (!['control', 'trial'].includes(arm)) {
      arm = crypto.getRandomValues(new Uint8Array(1))[0] < 128 ? 'control' : 'trial';
      localStorage.setItem(group, arm);
    }
    // Never count deep links to a form as new hero exposures.
    if (!pick && (!location.hash || location.hash === '#top')) sessionStorage.setItem(visit, arm);
    exposed = sessionStorage.getItem(visit) === arm;
    if (exposed) {
      let link = hero;
      if (arm === 'trial') {
        link = hero.cloneNode(true);
        link.href = '/yard/';
        link.textContent = 'Design your yard';
        link.removeAttribute('data-holiday-pick');
        link.setAttribute('data-label', 'hero_yard');
        hero.replaceWith(link);
      }
      link.addEventListener('click', () => metric('yard_click'));
      metric('yard_exposure');
    }
  } catch (_) { /* Keep the control CTA when persistence is unavailable. */ }

  function eligibleService() {
    return ['pavers', 'turf', 'both'].includes(service.options[service.selectedIndex]?.getAttribute('data-key'));
  }
  // Optional helper for a CRM campaign label on otherwise anonymous arm data.
  window.pclYardCampaign = () => {
    try {
      if (!exposed || !eligibleService() || localStorage.getItem('pcl_internal') === '1') return '';
      return 'yard-v1:' + arm + lane;
    } catch (_) { return ''; }
  };

  // app.js reveals #inq-done only after res.ok. Leave its inquiry_success event intact.
  if (exposed && done.hidden) {
    const success = new MutationObserver(() => {
      if (done.hidden || !form.hidden) return;
      success.disconnect();
      const msg = done.querySelector('[data-inq-done-text]')?.textContent.trim();
      if (eligibleService() && msg && window.PCL_CONFIG?.bookingEndpoint && !/^preview only/i.test(msg)) metric('yard_inquiry');
    });
    success.observe(done, {attributes: true, attributeFilter: ['hidden']});
  }

  if (!returning || form.hidden) return;
  const info = document.createElement('p');
  info.className = 'hint';
  info.setAttribute('role', 'status');
  const tell = text => { info.textContent = text; if (!info.parentNode) form.prepend(info); };
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return;
    sessionStorage.removeItem(key);
    if (raw.length > 4000000) throw Error();
    entry = JSON.parse(raw);
    if (!entry || typeof entry.id !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(entry.id) ||
        entry.service !== pick || !modes.includes(entry.mode) || !modes.includes(entry.firstMode) ||
        typeof entry.notes !== 'string' || entry.notes.length > 1150 || !Array.isArray(entry.photos) ||
        entry.photos.length > 6) throw Error();
    const receipt = 'pcl-yard-used-v1:' + entry.id;
    if (sessionStorage.getItem(receipt)) return;
    sessionStorage.setItem(receipt, '1');
    const index = Array.from(service.options).findIndex(o => o.getAttribute('data-key') === pick);
    if (index < 0) throw Error();
    service.selectedIndex = index;
    service.dispatchEvent(new Event('change', {bubbles: true}));
    const text = entry.notes.trim();
    const original = notes.value.trim();
    if (text && !original.includes(text)) {
      const both = original ? original + '\n\n' + text : text;
      if (both.length > 1200) throw Error();
      notes.value = both;
      notes.dispatchEvent(new Event('change', {bubbles: true}));
    }
    if (arm === 'trial') {
      lane = ':' + entry.firstMode + ':' + entry.mode;
      metric('yard_return');
    }
  } catch (_) {
    tell('We couldn’t bring over the whole yard plan. Please check your notes and attach any missing photos before sending.');
    return;
  }

  // A project-specific reply request can prefill the visible form only. Never send it here.
  function prefillContact(c) {
    if (!c || c.followUp !== true || !['email', 'phone'].includes(c.channel) ||
        typeof c.requestedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(c.requestedAt) ||
        !Number.isFinite(Date.parse(c.requestedAt)) ||
        new Date(c.requestedAt).toISOString() !== (c.requestedAt.includes('.') ? c.requestedAt : c.requestedAt.slice(0, -1) + '.000Z')) return;
    const clean = v => typeof v === 'string' && !/[\x00-\x1f\x7f<>]/.test(v) ? v.trim() : '';
    const name = clean(c.name), zip = clean(c.zip), value = clean(c.value);
    const email = c.channel === 'email';
    if (!name || name.length > 120 || !/^\d{5}$/.test(zip) || !value || value.length > 254 ||
        (email ? !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) : !/^\d{10}$/.test(value))) return;
    const fields = [$('#iq-name'), $('#iq-area'), $('#iq-email'), $('#iq-phone')];
    const target = form.querySelector(email ? 'input[name="prefer"][value="Email"]' : 'input[name="prefer"][value="Call"]');
    const current = form.querySelector('input[name="prefer"]:checked');
    // Preserve browser autofill and edits as a unit. Never mix contact details from two people.
    if (fields.some(f => !f || f.disabled || f.readOnly || f.value) || !target || target.disabled ||
        (current && current !== target && !current.defaultChecked)) return;
    fields[0].value = name;
    fields[1].value = zip;
    fields[email ? 2 : 3].value = value;
    target.checked = true;
    target.dispatchEvent(new Event('change', {bubbles: true}));
    return true;
  }
  if (entry.contact && !prefillContact(entry.contact)) {
    const warn = document.createElement('p');
    warn.setAttribute('role','alert');
    warn.className='hint';
    warn.textContent='Please check your contact details and choose your preferred reply method again before sending.';
    form.prepend(warn);
    let confirmed = false;
    form.addEventListener('click', e => {
      if (e.target && e.target.name === 'prefer') {confirmed=true;warn.hidden=true;}
    });
    form.addEventListener('submit', e => {
      if (confirmed) return;
      e.preventDefault(); e.stopImmediatePropagation();
      warn.textContent='Please select your preferred reply method on this form before sending, even if it already appears selected.';
      warn.scrollIntoView({block:'center'});
    },{capture:true});
  }

  const pics = [...new Set(entry.photos)];
  if (!pics.length) {
    tell('Review your project details and add any photos before sending.');
    return;
  }
  const count = () => thumbs.querySelectorAll('figure img').length;
  const before = count();
  const fail = 'Please check the photo thumbnails and add any missing images before sending.';
  let finish;
  try {
    if (before + pics.length > 6 || input.files.length) throw Error();
    const files = new DataTransfer();
    pics.forEach((src, i) => {
      if (typeof src !== 'string' || src.length > 1500000 || !/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]*={0,2}$/.test(src)) throw Error();
      const binary = atob(src.split(',')[1]), bytes = new Uint8Array(binary.length);
      for (let j = 0; j < bytes.length; j++) bytes[j] = binary.charCodeAt(j);
      files.items.add(new File([bytes], 'yard-' + (i+1) + '.jpg', {type: 'image/jpeg'}));
    });
    input.files = files.files;
    if (input.files.length !== pics.length) throw Error();
    // The current app decodes and redraws the entire thumbnail strip asynchronously.
    const block = e => { e.preventDefault(); e.stopImmediatePropagation(); };
    const prior = input.disabled;
    const watch = new MutationObserver(() => finish(count() === before + pics.length));
    const timer = setTimeout(() => finish(false), 15000);
    finish = ok => {
      watch.disconnect();
      clearTimeout(timer);
      form.removeEventListener('submit', block, {capture: true});
      input.disabled = prior;
      tell(ok ? 'Yard photos attached. Review your project details before sending.' : fail);
    };
    tell('Attaching your yard photos…');
    input.disabled = true;
    form.addEventListener('submit', block, {capture: true});
    watch.observe(thumbs, {childList: true});
    input.dispatchEvent(new Event('change', {bubbles: true}));
  } catch (_) {
    if (finish) finish(false);
    else tell(fail);
  }
})();
