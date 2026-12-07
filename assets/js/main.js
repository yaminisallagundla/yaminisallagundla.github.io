/* Yamini Sallagundla · site interactions (no dependencies) */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------------- Theme ---------------- */
  const themeBtn = $('.theme');
  const metaThemes = $$('meta[name="theme-color"]');
  const setTheme = (t) => {
    root.setAttribute('data-theme', t);
    localStorage.setItem('ys-theme', t);
    metaThemes.forEach(m => m.setAttribute('content', t === 'dark' ? '#120F1F' : '#F7F3EC'));
  };
  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (document.startViewTransition && !reduced) document.startViewTransition(() => setTheme(next));
    else setTheme(next);
  });

  /* ---------------- Mobile drawer ---------------- */
  const burger = $('.burger');
  const drawer = $('#drawer');
  const toggleDrawer = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggleDrawer(drawer.hidden));
  $$('a', drawer).forEach(a => a.addEventListener('click', () => toggleDrawer(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) toggleDrawer(false); });

  /* ---------------- Hero entrance + greeting rotator ---------------- */
  const hero = $('.hero');
  requestAnimationFrame(() => setTimeout(() => hero.classList.add('is-ready'), 80));

  const words = $$('.hello-chip__word span');
  const wordBox = $('.hello-chip__word');
  const fitWord = (w) => { wordBox.style.width = `${w.scrollWidth}px`; };
  let wi = 0;
  words[0].classList.add('is-on');
  fitWord(words[0]);
  document.fonts?.ready.then(() => fitWord(words[wi]));
  if (!reduced) {
    setInterval(() => {
      const cur = words[wi];
      wi = (wi + 1) % words.length;
      const nxt = words[wi];
      cur.classList.remove('is-on'); cur.classList.add('is-out');
      nxt.classList.remove('is-out'); nxt.classList.add('is-on');
      fitWord(nxt);
      setTimeout(() => cur.classList.remove('is-out'), 650);
    }, 2200);
  }

  /* ---------------- Live product board (FLIP animation) ---------------- */
  const board = $('.board');
  const lists = $$('.col__list', board);
  const countEl = $('.board__count', board);
  const colors = ['var(--lilac)', 'var(--butter)', 'var(--mint)', 'var(--tangerine)'];
  const backlog = [
    ['User interviews', 'Research'], ['Churn deep-dive', 'Data'], ['Onboarding friction', 'UX'],
    ['Pricing hypothesis', 'Strategy'], ['AI summary MVP', 'GenAI'], ['PRD: bulk import', 'Spec'],
    ['RICE scoring', 'Priority'], ['Usability test', 'Research'], ['Activation funnel', 'Data'],
    ['Stakeholder review', 'Align'], ['Beta rollout', 'Launch'], ['Prompt evals', 'GenAI']
  ];
  let bi = 0, shipped = 0;
  const makeCard = () => {
    const [title, chip] = backlog[bi % backlog.length];
    const c = colors[bi % colors.length];
    bi++;
    const el = document.createElement('div');
    el.className = 'kcard';
    el.style.setProperty('--c', c);
    el.innerHTML = `<div>${title}</div><div class="kcard__meta"><span class="kcard__chip">${chip}</span><span class="kcard__av">Y</span></div>`;
    return el;
  };
  // Seed: 3 / 2 / 1
  [3, 2, 1].forEach((n, i) => { for (let k = 0; k < n; k++) lists[i].appendChild(makeCard()); });

  const flip = (mutate) => {
    const cards = $$('.kcard', board);
    const first = new Map(cards.map(c => [c, c.getBoundingClientRect()]));
    mutate();
    $$('.kcard', board).forEach(c => {
      const a = first.get(c);
      const b = c.getBoundingClientRect();
      if (!a) {
        c.animate([{ opacity: 0, transform: 'translateY(-14px) scale(.94)' }, { opacity: 1, transform: 'none' }],
          { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' });
        return;
      }
      const dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) return;
      const moving = Math.abs(dx) > 4;
      if (moving) c.classList.add('is-moving');
      c.animate([
        { transform: `translate(${dx}px, ${dy}px)` },
        { transform: moving ? `translate(${dx / 2}px, ${dy / 2 - 18}px) rotate(${dx > 0 ? 4 : -4}deg)` : `translate(${dx / 2}px, ${dy / 2}px)`, offset: .5 },
        { transform: 'none' }
      ], { duration: 750, easing: 'cubic-bezier(.3,.7,.2,1)' }).onfinish = () => c.classList.remove('is-moving');
    });
  };

  let step = 0;
  const tickBoard = () => {
    flip(() => {
      // Alternate: ship from Deliver, move Define→Deliver, move Discover→Define, add to Discover
      const phase = step % 3;
      if (phase === 0 && lists[2].children.length) {
        lists[2].lastElementChild.remove();
        shipped++;
        countEl.textContent = shipped;
        countEl.animate([{ transform: 'scale(1.5)', color: 'var(--mint)' }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      }
      if (phase === 1 && lists[1].children.length) {
        const c = lists[1].lastElementChild; c.classList.add('is-done'); lists[2].prepend(c);
      }
      if (phase === 2) {
        if (lists[0].children.length) lists[1].prepend(lists[0].lastElementChild);
        lists[0].prepend(makeCard());
      }
      step++;
    });
  };
  if (!reduced) {
    let boardTimer = null;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !boardTimer) boardTimer = setInterval(tickBoard, 1700);
      else if (!e.isIntersecting && boardTimer) { clearInterval(boardTimer); boardTimer = null; }
    }).observe(board);
  }

  /* ---------------- Manifesto: split words, light up on scroll ---------------- */
  const manifesto = $('[data-words]');
  const label = manifesto.textContent.replace(/\s+/g, ' ').trim();
  manifesto.setAttribute('aria-label', label);
  manifesto.innerHTML = label.split(' ').map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
  const mWords = $$('.w', manifesto);

  /* ---------------- Roadmap: horizontal scroll ---------------- */
  const roadmap = $('.roadmap');
  const rmList = $('.roadmap__list', roadmap);
  const rmMeter = $('.roadmap__meter span', roadmap);
  const milestones = $$('.ms', roadmap);
  const wideMQ = matchMedia('(min-width: 900px)');
  if (reduced) roadmap.classList.add('is-static');

  let rmMax = 0;
  const measureRoadmap = () => {
    if (!wideMQ.matches || reduced) { rmList.style.transform = ''; return; }
    roadmap.classList.remove('is-static');
    const sticky = $('.roadmap__sticky', roadmap);
    if (sticky.scrollHeight > innerHeight + 2) { roadmap.classList.add('is-static'); roadmap.style.height = ''; rmList.style.transform = ''; return; }
    const viewW = innerWidth;
    const lastCard = milestones[milestones.length - 1];
    // stop when the last card sits nicely in view
    rmMax = Math.max(0, lastCard.offsetLeft + lastCard.offsetWidth - viewW + viewW * 0.12);
    roadmap.style.height = `${rmMax + innerHeight * 1.2}px`;
    const node = $('.ms__node', milestones[0]);
    rmList.style.setProperty('--ny', `${node.offsetTop + node.offsetHeight / 2}px`);
  };

  const updateRoadmap = () => {
    if (!wideMQ.matches || reduced || roadmap.classList.contains('is-static')) {
      roadmap.style.height = '';
      milestones.forEach(m => {
        const r = m.getBoundingClientRect();
        if (r.top < innerHeight * 0.8) m.classList.add('is-reached');
      });
      return;
    }
    const r = roadmap.getBoundingClientRect();
    const total = roadmap.offsetHeight - innerHeight;
    const p = clamp(-r.top / total, 0, 1);
    rmList.style.transform = `translate3d(${-p * rmMax}px,0,0)`;
    rmMeter.style.transform = `scaleX(${p})`;
    const reachX = innerWidth * 0.7;
    let lastReached = null;
    milestones.forEach(m => {
      const node = $('.ms__node', m).getBoundingClientRect();
      const on = node.left < reachX;
      m.classList.toggle('is-reached', on);
      if (on) lastReached = node;
    });
    // progress line fills up to the latest reached node
    const listRect = rmList.getBoundingClientRect();
    const lineStart = milestones[0].offsetLeft;
    const lineLen = rmList.scrollWidth - lineStart - innerWidth * 0.4;
    const fill = lastReached ? (lastReached.left + lastReached.width / 2 - listRect.left - lineStart) / lineLen : 0;
    rmList.style.setProperty('--p', clamp(fill, 0, 1).toFixed(4));
  };

  /* ---------------- Scroll-driven bits ---------------- */
  const topbar = $('.topbar');
  const progress = $('.progress span');
  let lastY = scrollY, ticking = false;

  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    topbar.classList.toggle('is-scrolled', y > 20);
    topbar.classList.toggle('is-hidden', y > lastY && y > 600 && drawer.hidden);
    lastY = y;

    // manifesto
    const mr = manifesto.getBoundingClientRect();
    const mp = clamp((innerHeight * 0.85 - mr.top) / (mr.height + innerHeight * 0.35), 0, 1);
    const lit = Math.round(mp * mWords.length);
    mWords.forEach((w, i) => w.classList.toggle('is-lit', i < lit));

    updateRoadmap();
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  const onResize = () => { measureRoadmap(); onScroll(); moveGlider(); };
  addEventListener('resize', onResize);
  wideMQ.addEventListener?.('change', onResize);

  /* ---------------- Nav glider + active section ---------------- */
  const pillnav = $('.pillnav');
  const glider = $('.pillnav__glider');
  const navLinks = $$('a', pillnav);
  let activeLink = null, hoverLink = null;
  const moveGlider = () => {
    const target = hoverLink || activeLink;
    if (!target) { glider.style.opacity = '0'; return; }
    glider.style.opacity = '1';
    glider.style.width = `${target.offsetWidth}px`;
    glider.style.transform = `translateX(${target.offsetLeft}px)`;
  };
  navLinks.forEach(a => {
    a.addEventListener('mouseenter', () => { hoverLink = a; moveGlider(); });
  });
  pillnav.addEventListener('mouseleave', () => { hoverLink = null; moveGlider(); });

  const sections = navLinks.map(a => $(a.getAttribute('href')));
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const link = navLinks[sections.indexOf(e.target)];
      if (e.isIntersecting) activeLink = link;
      else if (activeLink === link) activeLink = null;
    });
    navLinks.forEach(a => a.classList.toggle('is-active', a === activeLink));
    moveGlider();
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => navIO.observe(s));

  /* ---------------- Reveal on scroll ---------------- */
  const revealTargets = [
    '.sec-head > *', '.flip', '.tile', '.quote figure > *', '.cred', '.trophy',
    '.manifesto__sign', '.hello__card > *:not(.hello__orbit)', '.roadmap__head > *'
  ];
  revealTargets.forEach(sel => {
    $$(sel).forEach((el, i) => {
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--d', `${(i % 4) * 0.08}s`);
    });
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('[data-reveal]').forEach(el => io.observe(el));

  /* ---------------- Flip cards (tap / keyboard) ---------------- */
  $$('.flip').forEach(f => f.addEventListener('click', () => {
    f.setAttribute('aria-pressed', String(f.getAttribute('aria-pressed') !== 'true'));
  }));

  /* ---------------- Mobile swipe carousels: pagination dots ---------------- */
  $$('.swipe').forEach(track => {
    const items = [...track.children];
    const dots = document.createElement('div');
    dots.className = 'swipe-dots';
    items.forEach((item, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.setAttribute('aria-label', `Show card ${i + 1} of ${items.length}`);
      d.addEventListener('click', () => track.scrollTo({ left: item.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).scrollPaddingLeft || 0), behavior: reduced ? 'auto' : 'smooth' }));
      dots.appendChild(d);
    });
    track.after(dots);
    const sync = () => {
      const x = track.scrollLeft;
      let idx = 0, best = Infinity;
      items.forEach((it, i) => { const dist = Math.abs(it.offsetLeft - track.offsetLeft - x - parseFloat(getComputedStyle(track).scrollPaddingLeft || 0)); if (dist < best) { best = dist; idx = i; } });
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) idx = items.length - 1;
      [...dots.children].forEach((d, i) => d.classList.toggle('is-on', i === idx));
    };
    let raf = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
    sync();
  });

  /* ---------------- Bento: tilt + spotlight ---------------- */
  if (finePointer && !reduced) {
    $$('.tilt').forEach(t => {
      t.addEventListener('pointermove', e => {
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        t.style.setProperty('--mx', `${x * 100}%`);
        t.style.setProperty('--my', `${y * 100}%`);
        t.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 6}deg)`;
      });
      t.addEventListener('pointerleave', () => { t.style.transform = ''; });
    });
  }

  // PM loop chips
  const loopChips = $$('.loop span');
  let li = 0;
  const stepLoop = () => { loopChips.forEach((c, i) => c.classList.toggle('is-on', i === li)); li = (li + 1) % loopChips.length; };
  stepLoop();
  if (!reduced) setInterval(stepLoop, 1300);

  // Prompt typer
  const typeEl = $('[data-type]');
  const prompts = [
    'Summarise top 5 churn reasons from these tickets',
    'Draft a PRD outline for bulk user import',
    'Cluster interview notes into themes',
    'Write 3 onboarding emails for new admins'
  ];
  if (reduced) typeEl.textContent = prompts[0];
  else {
    let pi = 0, ci = 0, deleting = false;
    const type = () => {
      const txt = prompts[pi];
      if (!deleting) {
        ci++;
        typeEl.textContent = txt.slice(0, ci);
        if (ci === txt.length) { deleting = true; return setTimeout(type, 1800); }
        return setTimeout(type, 38 + Math.random() * 40);
      }
      ci -= 2;
      typeEl.textContent = txt.slice(0, Math.max(0, ci));
      if (ci <= 0) { deleting = false; ci = 0; pi = (pi + 1) % prompts.length; return setTimeout(type, 400); }
      setTimeout(type, 18);
    };
    type();
  }

  /* ---------------- Magnetic buttons ---------------- */
  if (finePointer && !reduced) {
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------------- Copy email ---------------- */
  const toast = $('.toast');
  let toastT;
  const showToast = (msg) => {
    toast.textContent = msg; toast.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('is-on'), 2200);
  };
  $$('[data-email]').forEach(btn => btn.addEventListener('click', async () => {
    const email = btn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      btn.classList.add('is-copied');
      showToast('Email copied to clipboard ✓');
      setTimeout(() => btn.classList.remove('is-copied'), 2200);
    } catch {
      location.href = `mailto:${email}`;
    }
  }));

  /* ---------------- Rotating city + matching local time ---------------- */
  const clock = $('.clock');
  const tzEl = $('.tz');
  const cityBox = $('.city__word');
  const cities = $$('span', cityBox);
  let ci = 0;
  const fitCity = (c) => { cityBox.style.width = `${c.scrollWidth}px`; };
  const tickClock = () => {
    const c = cities[ci];
    const tz = c.dataset.tz;
    clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: tz }).format(new Date()).toLowerCase();
    tzEl.textContent = c.dataset.abbr || new Intl.DateTimeFormat('en-GB', { timeZone: tz, timeZoneName: 'short' }).formatToParts(new Date()).find(x => x.type === 'timeZoneName').value;
  };
  cities[0].classList.add('is-on');
  fitCity(cities[0]);
  document.fonts?.ready.then(() => fitCity(cities[ci]));
  tickClock();
  setInterval(tickClock, 15000);
  if (!reduced) {
    setInterval(() => {
      const cur = cities[ci];
      ci = (ci + 1) % cities.length;
      const nxt = cities[ci];
      cur.classList.remove('is-on'); cur.classList.add('is-out');
      nxt.classList.remove('is-out'); nxt.classList.add('is-on');
      fitCity(nxt);
      tickClock();
      setTimeout(() => cur.classList.remove('is-out'), 650);
    }, 2600);
  }
  $$('[data-year]').forEach(y => { y.textContent = new Date().getFullYear(); });

  /* ---------------- Back to top ---------------- */
  $$('a[href="#top"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    if (!drawer.hidden) toggleDrawer(false);
    scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    history.replaceState(null, '', location.pathname + location.search);
  }));

  /* ---------------- Init ---------------- */
  const init = () => { measureRoadmap(); onScroll(); };
  if (document.fonts?.ready) document.fonts.ready.then(init);
  init();
})();
