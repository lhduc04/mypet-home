/* Full-screen banner with a GSAP transition (experiment). Used on index.html and ambassadors.html. A page needs .first-screen .hero, .hero__shade, .quick-wrap and #home-rest (wrapping the rest of the content). GSAP and its Observer plugin load from a CDN at the end of each page.
   Observer merges mouse, trackpad and touch scrolling into one up / down intent and ignores tiny scrolls (tolerance). gsap.timeline runs the transition: content fades in and rises, the banner darkens.
   Two states. BANNER: only the banner shows and the page is still; scrolling or swiping down, or ↓ PageDown Space, shows the content in the banner's place, then removes the banner. CONTENT: the page scrolls normally; with the banner removed, scrolling up never shows half of it. At the top, scrolling up again or ↑ PageUp Home brings the banner back.
   To remove the experiment from a page, delete the small <head> script and the 3 GSAP <script> tags plus this file at the end of that page (html.home-fs CSS in style.css does nothing without the class). */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('home-fs')) return;                       // reduced motion is on: keep the page as is
  if (!window.gsap || !window.Observer) { root.classList.remove('home-fs'); return; }   // GSAP failed to load: fall back
  gsap.registerPlugin(Observer);

  const DURATION = 0.8;   // seconds: content rise
  const FADE = 0.5;       // seconds: content fade-in (short, so the banner barely shows)
  const RISE = 40;        // px: rise distance
  const QUIET_MS = 250;   // after a switch, ignore the trackpad's inertia scroll

  const hero = $('.first-screen .hero');
  const shade = $('.hero__shade');
  const cover = [$('.quick-wrap'), $('#home-rest')];   // content that covers the banner's place
  const IGNORE = '.mega, .dropdown__menu, input, textarea, select';
  let heroMode = true;
  let animating = false;
  let quietUntil = 0;

  // On the banner: scroll / swipe down goes to the content (wheelSpeed -1 so mouse and swipe agree)
  const heroObs = Observer.create({
    target: window, type: 'wheel,touch', wheelSpeed: -1, tolerance: 10, ignore: IGNORE,
    onUp: () => showContent()
  });
  // On the content: only scrolling up at the top of the page brings the banner back
  const topObs = Observer.create({
    target: window, type: 'wheel,touch', wheelSpeed: -1, tolerance: 10, ignore: IGNORE,
    onDown: () => { if (window.scrollY <= 0 && performance.now() > quietUntil) showHero(); }
  });
  topObs.disable();

  function setMode(onHero) {
    heroMode = onHero;
    if (onHero) { topObs.disable(); heroObs.enable(); } else { heroObs.disable(); topObs.enable(); }
  }

  // Banner → content
  function showContent() {
    if (!heroMode || animating) return;
    animating = true;
    root.classList.add('home-locked');
    const h = hero.offsetHeight;
    gsap.set(cover, { y: RISE - h, opacity: 0 });        // place the content over the banner (40px lower), transparent
    gsap.timeline({
      onComplete: () => {
        hero.hidden = true;                                // remove the banner…
        gsap.set(cover, { clearProps: 'transform,opacity' });   // …and clear the offset at the same moment, so nothing moves on screen
        gsap.set(shade, { opacity: 0 });
        window.scrollTo(0, 0);
        root.classList.remove('home-locked');
        animating = false;
        quietUntil = performance.now() + QUIET_MS;
        setMode(false);
      }
    })
      .to(cover, { y: -h, duration: DURATION, ease: 'power3.out' }, 0)
      .to(cover, { opacity: 1, duration: FADE, ease: 'power2.out' }, 0)
      .to(shade, { opacity: 0.5, duration: DURATION, ease: 'power2.out' }, 0);
  }

  // Content → banner
  function showHero() {
    if (heroMode || animating) return;
    animating = true;
    root.classList.add('home-locked');
    window.scrollTo(0, 0);
    hero.hidden = false;                                   // put the banner back on top…
    const h = hero.offsetHeight;
    gsap.set(cover, { y: -h, opacity: 1 });               // …with the content still covering it, so nothing changes on screen yet
    gsap.set(shade, { opacity: 0.5 });
    gsap.timeline({
      onComplete: () => {
        gsap.set(cover, { clearProps: 'transform,opacity' });   // move the content back under the banner
        root.classList.remove('home-locked');
        animating = false;
        setMode(true);
      }
    })
      .to(cover, { y: RISE - h, duration: DURATION, ease: 'power3.out' }, 0)
      .to(cover, { opacity: 0, duration: FADE, ease: 'power2.out' }, 0)
      .to(shade, { opacity: 0, duration: DURATION, ease: 'power2.out' }, 0);
  }

  // Remove the banner at once (no animation) and keep the scroll position
  function dropHero(scrollY) {
    const h = hero.offsetHeight;
    hero.hidden = true;
    window.scrollTo(0, Math.max(0, scrollY - h));
    setMode(false);
  }

  // Block page scrolling on the banner, during a switch and just after one. Only wheel
  // and touchmove are blocked (never touchstart), so banner buttons still work on phones.
  const blockScroll = (e) => {
    if (e.target.closest && e.target.closest(IGNORE)) return;
    if ((heroMode || animating || performance.now() < quietUntil) && e.cancelable) e.preventDefault();
  };
  window.addEventListener('wheel', blockScroll, { passive: false });
  window.addEventListener('touchmove', blockScroll, { passive: false });

  // Keyboard
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t.closest && t.closest(IGNORE)) return;
    if (e.key === ' ' && t.closest && t.closest('a, button, [role="tab"]')) return;   // Space on a button presses it
    const down = ['ArrowDown', 'PageDown', 'End'].includes(e.key) || (e.key === ' ' && !e.shiftKey);
    const up = ['ArrowUp', 'PageUp', 'Home'].includes(e.key) || (e.key === ' ' && e.shiftKey);
    if (!down && !up) return;
    if (animating) { e.preventDefault(); return; }
    if (heroMode && down) { e.preventDefault(); showContent(); }
    else if (!heroMode && up && window.scrollY <= 0) { e.preventDefault(); showHero(); }
  });

  // Page scrolled while on the banner (scrollbar drag, Tab to
  // a lower button, Ctrl+F…): switch to the content for good
  window.addEventListener('scroll', () => {
    if (heroMode && !animating && window.scrollY > 0) dropHero(window.scrollY);
  });

  // Pages always open on the banner, except a link with #… to a content block (for example index.html#blog)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const anchor = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (anchor && !anchor.contains(hero) && !hero.contains(anchor)) {
    dropHero(0);
    anchor.scrollIntoView();
  } else {
    window.scrollTo(0, 0);
  }

  // State for the test scripts (no effect on the page)
  window.homeFullscreen = { get heroMode() { return heroMode; }, get animating() { return animating; }, showContent, showHero };
})();
