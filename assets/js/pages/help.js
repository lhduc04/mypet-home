/* =========================================================
   TRUNG TÂM TRỢ GIÚP – help.html
   1. Vẽ chủ đề + câu hỏi (HELP_TOPICS trong help-data.js)
   2. Ô tìm: lọc theo chữ, không phân biệt dấu (?q=… ghi lên link)
   3. Link #<id câu hỏi>: mở sẵn câu đó và cuộn tới
   ========================================================= */
if ($('#help-groups')) {
  const groups = $('#help-groups');
  const input = $('#help-q');
  // "Đổi lịch" và "doi lich" tìm ra cùng câu: bỏ dấu, đ → d, chữ thường
  const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

  /* 1. Vẽ */
  $('#help-topics').innerHTML = HELP_TOPICS.map((t) => `<a class="chip" href="#chu-de-${t.id}">${esc(t.label)}</a>`).join('');
  groups.innerHTML = HELP_TOPICS.map((t) => `
    <section class="help-group" id="chu-de-${t.id}" aria-labelledby="h-${t.id}">
      <h2 class="help-group__title" id="h-${t.id}">${esc(t.label)}</h2>
      ${t.items.map((it) => `
      <details class="help-item" id="${it.id}" data-text="${esc(fold(`${it.q} ${t.label}`))}">
        <summary>${esc(it.q)}${icon('i-chev', 'icon icon--sm')}</summary>
        <div class="help-item__body">
          <p>${esc(orTodo(it.a, '[Câu trả lời: MyPet cung cấp]'))}</p>
          ${it.link ? `<a class="link-strong" href="${esc(it.link.href)}">${esc(it.link.label)} →</a>` : ''}
        </div>
      </details>`).join('')}
    </section>`).join('') + `
    <div class="empty-state" id="help-empty" hidden>
      <strong>Không tìm thấy câu hỏi phù hợp</strong>
      <p class="muted">Thử từ khóa ngắn hơn, hoặc liên hệ MyPet ở khung "Vẫn cần hỗ trợ?".</p>
      <button type="button" class="btn btn--outline btn--sm" id="help-clear">Xóa tìm kiếm</button>
    </div>`;
  const items = $$('.help-item', groups);

  /* 2. Lọc */
  // Khớp khi câu hỏi chứa MỌI từ đã gõ, không cần liền nhau: "doi lich" ra "Đổi hoặc hủy lịch hẹn"
  function filter() {
    const q = fold(input.value);
    const words = q.split(/\s+/).filter(Boolean);
    let shown = 0;
    $$('.help-group', groups).forEach((g) => {
      let n = 0;
      $$('.help-item', g).forEach((d) => {
        const hit = words.every((w) => d.dataset.text.includes(w));
        d.hidden = !hit;
        if (hit) n += 1;
      });
      g.hidden = !n;
      shown += n;
    });
    $('#help-empty').hidden = !!shown;
    $('#help-topics').hidden = !!q;   // đang tìm: chủ đề bị ẩn bớt, thanh chủ đề không còn đúng nên ẩn luôn
    $('#help-count').textContent = q ? `${shown} câu hỏi khớp "${input.value.trim()}"` : '';
    // Ghi ?q= lên link: tải lại hoặc gửi link vẫn giữ kết quả. Giữ nguyên #… nếu có
    const url = new URL(location.href);
    if (q) url.searchParams.set('q', input.value.trim()); else url.searchParams.delete('q');
    try { history.replaceState(null, '', url); } catch (e) { /* file:// có trình duyệt chặn: bỏ qua */ }
  }
  input.addEventListener('input', filter);
  $('#help-search').addEventListener('submit', (e) => e.preventDefault());
  $('#help-clear').addEventListener('click', () => { input.value = ''; filter(); input.focus(); });

  /* 3. Mở câu theo #id. Mở 1 câu bằng tay cũng ghi #id lên link để copy gửi người khác */
  function openFromHash() {
    const d = items.find((x) => `#${x.id}` === location.hash);
    if (!d) return;
    if (d.hidden) { input.value = ''; filter(); }   // câu bị ẩn vì đang tìm chữ khác → bỏ tìm để hiện lại
    d.open = true;
    d.scrollIntoView({ block: 'start', behavior: UIPrefs.scroll() });
    $('summary', d).focus({ preventScroll: true });
  }
  items.forEach((d) => d.addEventListener('toggle', () => {
    if (!d.open || location.hash === `#${d.id}`) return;
    try { history.replaceState(null, '', `${location.pathname}${location.search}#${d.id}`); } catch (e) { /* bỏ qua */ }
  }));
  window.addEventListener('hashchange', openFromHash);

  input.value = new URLSearchParams(location.search).get('q') || '';
  filter();
  // Chờ trình duyệt tự cuộn tới #… xong (lúc tải trang) rồi mới mở câu và đặt con trỏ, không thì bị cuộn đè
  window.addEventListener('load', () => setTimeout(openFromHash, 0), { once: true });
}
