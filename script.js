// Zohra Tourism: menu, scroll effects, places and forms
(() => {
  const all = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.querySelector('.nav');
  const burger = document.querySelector('.burger');

  // Intro: the plane crosses, then the page opens along its path. A tap or key skips it.
  const root = document.documentElement;
  const curtain = document.querySelector('.curtain');
  const land = () => { root.classList.remove('intro'); curtain.remove(); };
  const takeOff = () => {
    const $ = s => curtain.querySelector(s), w = innerWidth, h = innerHeight, m = h / 2 + 4;
    const rise = Math.min(h * .2, w * .3);
    const way = `M-140 ${m + rise}C${w * .22} ${m + rise * .95} ${w * .3} ${m} ${w / 2} ${m}S${w * .78} ${m - rise * .95} ${w + 140} ${m - rise}`;
    const edge = way.slice(1), over = 60;
    $('.top .sheet').style.clipPath = `path("M${edge}L${w + 140} ${-over}L-140 ${-over}Z")`;
    $('.low .sheet').style.clipPath = `path("M${edge}L${w + 140} ${h + over}L-140 ${h + over}Z")`;
    $('.dash').setAttribute('d', way); $('.cut').setAttribute('d', way); $('.flown').setAttribute('d', way);
    const plane = $('.craft'), fly = { duration: 1750, easing: 'cubic-bezier(.35,.1,.45,1)', fill: 'both' };
    plane.style.offsetPath = `path("${way}")`;
    const runs = [
      plane.animate([{ offsetDistance: '0%', opacity: 1 }, { offsetDistance: '100%', opacity: 1 }], fly),
      $('.flown').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], fly),
      $('.mark').animate([{ clipPath: 'inset(-10% 100% -10% 0)', transform: 'translateX(-50%) translateY(10px) scale(.96)' }, { clipPath: 'inset(-10% -2% -10% 0)', transform: 'translateX(-50%)' }], { duration: 750, delay: 420, easing: 'cubic-bezier(.3,.6,.2,1)', fill: 'both' }),
      ...all('.name span', curtain).map((s, i) => s.animate([{ opacity: 0, filter: 'blur(9px)', transform: 'translateY(.35em)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 520, delay: 560 + i * 36, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }))
    ];
    const part = { duration: 950, delay: 2050, easing: 'cubic-bezier(.76,0,.2,1)', fill: 'both' };
    runs.push($('.sky').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 2000, fill: 'both' }));
    runs.push($('.top').animate([{ transform: 'none' }, { transform: `translateY(${-(m + rise + 60)}px) rotate(-3deg)` }], part));
    const last = $('.low').animate([{ transform: 'none' }, { transform: `translateY(${h - m + rise + 60}px) rotate(-3deg)` }], part);
    runs.push(last);
    // The paper only comes apart once the plane has gone by
    const split = part.delay - 40, openUp = () => curtain.classList.add('open');
    const cutting = setTimeout(openUp, split);
    // Let the page start its own entrance while the paper is still opening
    const reveal = setTimeout(() => root.classList.add('opened'), 2350);
    last.finished.then(land, land);
    const skip = () => { clearTimeout(reveal); clearTimeout(cutting); openUp(); root.classList.add('opened'); runs.forEach(r => { r.updatePlaybackRate(5); }); };
    curtain.addEventListener('pointerdown', skip, { once: true });
    addEventListener('keydown', skip, { once: true });
  };
  if (root.classList.contains('intro')) {
    const mark = curtain.querySelector('.mark');
    Promise.race([Promise.allSettled([mark.decode(), document.fonts.ready]), new Promise(r => setTimeout(r, 900))]).then(takeOff).catch(land);
  } else curtain.remove();

  // Moving between pages of the site should not replay the intro
  const stay = () => { window.name = 'zohra-inside'; try { sessionStorage.setItem('zohra-inside', '1'); } catch (e) { /* window.name covers it */ } };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (a && !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !a.target && /^https?:|^file:/.test(a.protocol) && a.host === location.host && a.pathname !== location.pathname) stay();
  });
  document.addEventListener('submit', e => { if (!e.defaultPrevented) stay(); });

  // Preview note: stays closed for the rest of the visit once someone closes it
  const soon = document.querySelector('.soon');
  if (soon) {
    try { if (sessionStorage.getItem('zohra-note')) soon.remove(); } catch (e) { /* show it */ }
    soon.querySelector('button').addEventListener('click', () => {
      soon.style.animation = 'none'; soon.offsetWidth; soon.classList.add('shut');
      try { sessionStorage.setItem('zohra-note', '1'); } catch (e) { /* it will show again on the next page */ }
    });
  }

  // Phone menu
  const setMenu = open => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  all('.menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', e => e.matches && setMenu(false));

  // Split text into words, keeping inner tags such as <em>
  const split = el => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 1) return walk(n);
      if (n.nodeType !== 3) return;
      const out = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t.trim()) return out.append(t);
        const w = document.createElement('span');
        w.className = 'w'; w.style.setProperty('--i', i++); w.textContent = t; out.append(w);
      });
      n.replaceWith(out);
    });
    walk(el);
  };
  all('[data-words],[data-light]').forEach(split);
  all('[data-in]').forEach(el => el.style.setProperty('--i', [...el.parentNode.children].indexOf(el) % 3));

  const seen = new IntersectionObserver(list => list.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  all('[data-words],[data-in]').forEach(el => seen.observe(el));

  // Landscape depth, the setting sun, the sentence that lights up, and the bar that hides
  const scenes = all('[data-scene]').map(el => ({ el, sun: el.querySelector('.sun'), layers: all('.layer', el).map(l => [l, +l.dataset.depth]) }));
  const light = document.querySelector('[data-light]');
  const words = light ? all('.w', light) : [];
  let last = scrollY, queued = false;
  const frame = () => {
    queued = false;
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle('set', y > 24);
    if (Math.abs(y - last) > 6) { nav.classList.toggle('away', y > last && y > 500 && !nav.classList.contains('open')); last = y; }
    if (words.length) {
      const r = light.getBoundingClientRect();
      const n = (vh * .82 - r.top) / (r.height + vh * .34) * words.length;
      words.forEach((w, i) => w.classList.toggle('lit', calm || i < n));
    }
    if (calm) return;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      s.layers.forEach(([l, k]) => { l.style.transform = `translate3d(0,${(-r.top * k).toFixed(1)}px,0)`; });
      s.sun.style.transform = `translate3d(0,${(-r.top * .72).toFixed(1)}px,0)`;
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  const size = () => {
    // Keep each sun right behind its glass word
    scenes.forEach(({ el, sun }) => {
      const word = el.querySelector('.glass');
      if (!word) return;
      let x = word.offsetWidth / 2, y = word.offsetHeight / 2, n = word;
      while (n && n !== el) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      sun.style.left = x + 'px'; sun.style.top = y + 'px';
    });
    ask();
  };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', size);
  document.fonts?.ready.then(size);
  size();

  // Places: hover or tap to open one in each row. On phones they are a swipe row instead.
  const places = all('.place');
  const open = p => all('.place', p.parentNode).forEach(x => {
    x.classList.toggle('on', x === p);
    x.querySelector('.place-b').setAttribute('aria-expanded', x === p);
  });
  places.forEach(p => {
    p.querySelector('.place-b').addEventListener('click', () => open(p));
    if (matchMedia('(hover: hover) and (min-width: 961px)').matches) p.addEventListener('pointerenter', () => open(p));
  });

  // Boarding pass: the big name changes with the place, and the choices carry over to the booking form
  const pass = document.querySelector('[data-pass]');
  const KEY = 'zohra-trip';
  if (pass) {
    const to = pass.querySelector('select'), code = pass.querySelector('[data-code]'), line = pass.querySelector('.line');
    const show = () => { code.textContent = to.selectedOptions[0].textContent; };
    show();
    to.addEventListener('change', () => {
      if (calm) return show();
      line.classList.add('back'); line.offsetWidth; line.classList.remove('back');
      code.classList.add('swap');
      setTimeout(() => { show(); code.classList.remove('swap'); }, 260);
    });
    pass.addEventListener('submit', e => {
      try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(new FormData(pass)))); } catch (x) { /* the address carries them too */ }
      if (calm || pass.classList.contains('torn')) return;
      e.preventDefault(); pass.classList.add('torn');
      setTimeout(() => { pass.requestSubmit(); setTimeout(() => pass.classList.remove('torn'), 600); }, 380);
    });
  }
  const trip = document.getElementById('departure_date');
  if (trip) {
    let picked = Object.fromEntries(new URLSearchParams(location.search));
    try { picked = { ...JSON.parse(sessionStorage.getItem(KEY) || '{}'), ...picked }; sessionStorage.removeItem(KEY); } catch (x) { /* fine without */ }
    ['destination', 'departure_date', 'travelers'].forEach(k => { const f = document.getElementById(k); if (f && picked[k]) f.value = picked[k]; });
  }

  // Forms: say what is missing next to the field
  const problem = f => {
    if (f.validity.valueMissing) return f.type === 'checkbox' ? 'Tick this so we can reply.' : 'Please fill this in.';
    if (f.type === 'email' && !f.validity.valid) return 'Check the email address.';
    if (f.type === 'date' && f.validity.rangeUnderflow) return 'Pick a date from today onwards.';
    return f.validity.valid ? '' : 'Please check this.';
  };
  const mark = f => {
    const text = problem(f), label = f.closest('label');
    let note = label.querySelector('.err');
    f.setAttribute('aria-invalid', !!text);
    if (!text) { note?.remove(); f.removeAttribute('aria-describedby'); return true; }
    if (!note) { note = document.createElement('span'); note.className = 'err'; note.id = f.id + '-err'; label.append(note); f.setAttribute('aria-describedby', note.id); }
    note.textContent = text;
    return false;
  };
  all('form:not([data-pass])').forEach(form => {
    const fields = all('input,select,textarea', form);
    fields.forEach(f => f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && mark(f)));
    form.addEventListener('submit', e => {
      const wrong = fields.filter(f => !mark(f));
      if (wrong.length) { e.preventDefault(); e.stopImmediatePropagation(); wrong[0].focus(); }
    });
  });
})();
