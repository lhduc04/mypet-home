/* Ward registration guide (pet-declaration-guide.html). Ticking a document updates the progress
   bar and is kept in the browser (mypet_declare_checklist = ['owner', 'photo', …]). "In danh sách"
   prints only the checklist (@media print in pet-declaration-guide.css). */
import { readList, writeJSON } from '../core/util.js';
import { $$, $, showToast } from '../core/layout.js';

(function () {
  const KEY = 'mypet_declare_checklist';
  const boxes = $$('#gd-list input[type="checkbox"]');
  const load = () => readList(KEY);
  const save = () => {
    const keys = boxes.filter((b) => b.checked).map((b) => b.dataset.key);
    writeJSON(KEY, keys);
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
