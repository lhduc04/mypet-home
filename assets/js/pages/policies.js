/* =========================================================
   CHÍNH SÁCH & ĐIỀU KHOẢN – policies.html
   Mục lục: tô đậm mục đang đọc (aria-current="true") khi cuộn.
   ========================================================= */
if ($('.pol-toc') && 'IntersectionObserver' in window) {
  const links = $$('.pol-toc a');
  const mark = (id) => links.forEach((a) => {
    if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  // Mục nào chạm dải ngay dưới header là mục đang đọc
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => mark(e.target.id));
  }, { rootMargin: `-${(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 130) + 20}px 0px -60% 0px` });
  $$('.pol-doc').forEach((s) => io.observe(s));
  mark((location.hash || '#bao-mat').slice(1));
}
