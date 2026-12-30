/* Policies page (policies.html). The table of contents marks
   the section being read (aria-current="true") while scrolling. */
import { $, $$ } from '../core/layout.js';

if ($('.pol-toc') && 'IntersectionObserver' in window) {
  const links = $$('.pol-toc a');
  const mark = (id) => links.forEach((a) => {
    if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  // The section touching the band just under the header is the one being read
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => mark(e.target.id));
  }, { rootMargin: `-${(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 130) + 20}px 0px -60% 0px` });
  $$('.pol-doc').forEach((s) => io.observe(s));
  mark((location.hash || '#privacy').slice(1));
}
