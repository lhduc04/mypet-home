/* =========================================================
   HƯỚNG DẪN KHAI BÁO VỚI PHƯỜNG / XÃ – pet-declaration-guide.html
   Danh sách giấy tờ: tick → cập nhật thanh tiến độ + nhớ trong trình duyệt (mypet_declare_checklist = ['chu', 'anh', …]).
   Nút "In danh sách": in riêng khung danh sách (CSS @media print trong profile.css).
   Nạp sau: data.js → layout.js ($, $$, showToast).
   ========================================================= */
(function () {
  const KEY = 'mypet_declare_checklist';
  const boxes = $$('#gd-list input[type="checkbox"]');
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const save = () => {
    const keys = boxes.filter((b) => b.checked).map((b) => b.dataset.key);
    try { localStorage.setItem(KEY, JSON.stringify(keys)); } catch (e) { /* trình duyệt chặn lưu: bỏ qua */ }
  };
  function paint() {
    const done = boxes.filter((b) => b.checked).length;
    $('#gd-progress').textContent = done === boxes.length ? `Đủ ${done}/${boxes.length} mục, sẵn sàng đi nộp` : `${done}/${boxes.length} đã sẵn sàng`;
    $('#gd-bar').style.width = `${Math.round((done / boxes.length) * 100)}%`;
  }

  const saved = load();
  boxes.forEach((b) => { b.checked = saved.includes(b.dataset.key); });
  $('#gd-list').addEventListener('change', () => { save(); paint(); });
  $('#gd-reset').addEventListener('click', () => {
    boxes.forEach((b) => { b.checked = false; });
    save();
    paint();
    boxes[0].focus();
    showToast('Đã bỏ tick hết.');
  });
  $('#gd-print').addEventListener('click', () => window.print());
  paint();
}());
