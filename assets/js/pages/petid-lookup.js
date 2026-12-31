import { petPhotoOk } from '../data/pet-rules.js';
import { ACCOUNT_PETS, accountPet } from '../data/account-pets.js';
import { showToast } from '../core/layout.js';
import { shortPetId } from '../core/util.js';
import { lookupPetId, CHIP_LOOKUP_TOOL, DEMO_CHIP_TRIES, DEMO_CHIPS } from '../data/petid-lookup.js';

const page = document.querySelector('#main');
const resultTitle = document.querySelector('#result-title');
const lookupForm = document.querySelector('#lookup-form');
const lookupCode = document.querySelector('#lookup-code');
const lookupStatus = document.querySelector('#lookup-status');
const lookupResult = document.querySelector('#lookup-result');
const chipResult = document.querySelector('#chip-result');
const lookupButton = document.querySelector('#lookup-button');
const lookupError = document.querySelector('#lookup-error');
const cameraButton = document.querySelector('#camera-button');
const cameraPanel = document.querySelector('#camera-panel');
const imageButton = document.querySelector('#image-button');
const imageFile = document.querySelector('#image-file');
let lookupRequest = 0;
let scanRequest = 0;
let cameraSession = null;
let imageBusy = false;
let scannedLookup = false;

const cameraSupported = window.isSecureContext && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
if (!cameraSupported) {
  cameraButton.disabled = true;
  cameraButton.title = 'Camera cần HTTPS và trình duyệt hỗ trợ. Hãy tải ảnh hoặc nhập mã.';
}

function normalizeCode(value) {
  let code = String(value).trim();
  // A PetID QR holds the bare code. QRs printed earlier hold petid-lookup.html?code=MP-…: parse the
  // URL BEFORE upper-casing (the "code" param is case-sensitive)
  if (/^https?:\/\//i.test(code)) {
    const url = new URL(code);
    const parts = url.pathname.split('/').filter(Boolean);
    code = url.searchParams.get('code') || decodeURIComponent(parts[parts.length - 1] || '');
  }
  code = code.toUpperCase().replace(/\s+/g, '');
  if (/^MP-[0-9A-F]{32}$/.test(code)) return code;
  // Chip numbers are often printed or typed with separators
  // (985-141-004…, 985.141…, AVID*012*345*678): strip them
  code = code.replace(/[.\-:/*_]/g, '');
  // 15 digits (ISO, most common) · 9 digits or 10 letters and digits (older chips)
  if (/^\d{15}$/.test(code) || /^\d{9}$/.test(code) || /^(?=.*\d)[0-9A-Z]{10}$/.test(code)) return code;
  throw new Error('Mã không hợp lệ');
}

function scannerOptions() {
  return {
    formatsToSupport: [
      Html5QrcodeSupportedFormats.QR_CODE,
      Html5QrcodeSupportedFormats.CODE_128,
      Html5QrcodeSupportedFormats.EAN_13,
      Html5QrcodeSupportedFormats.EAN_8,
      Html5QrcodeSupportedFormats.UPC_A,
      Html5QrcodeSupportedFormats.UPC_E
    ]
  };
}

function scannerAvailable() {
  if (typeof Html5Qrcode === 'undefined' || typeof Html5QrcodeSupportedFormats === 'undefined') {
    // The library loads async; once the page has finished loading it is either here or failed
    lookupError.textContent = document.readyState === 'complete'
      ? 'Không tải được công cụ quét. Vui lòng kiểm tra kết nối hoặc nhập mã thủ công.'
      : 'Công cụ quét đang tải. Bạn thử lại sau vài giây hoặc nhập mã thủ công.';
    return false;
  }
  return true;
}

async function closeCamera() {
  const session = cameraSession;
  cameraSession = null;
  cameraPanel.hidden = true;
  cameraButton.setAttribute('aria-expanded', 'false');
  if (!session) return;
  cameraButton.disabled = true;
  let stopped = true;
  try {
    const started = await session.started;
    if (started) {
      await session.scanner.stop();
    }
  } catch (error) {
    stopped = false;
    console.error('Không thể dừng camera:', error);
    lookupError.textContent = 'Không thể dừng camera. Hãy đóng trang để ngừng sử dụng camera.';
  } finally {
    cameraButton.disabled = !cameraSupported || !stopped;
  }
}

function acceptScan(value) {
  let code;
  try {
    code = normalizeCode(value);
  } catch (error) {
    lookupError.textContent = 'Mã đọc được không hợp lệ. Vui lòng nhập mã thủ công.';
    return false;
  }
  scanRequest += 1;
  closeCamera();
  lookupCode.value = code;
  scannedLookup = true;
  lookupForm.requestSubmit();
  return true;
}

cameraButton.addEventListener('click', () => {
  if (cameraSession) {
    scanRequest += 1;
    closeCamera();
    return;
  }
  if (!scannerAvailable()) return;
  scanRequest += 1;
  lookupError.textContent = '';
  cameraPanel.hidden = false;
  cameraButton.setAttribute('aria-expanded', 'true');
  const session = { scanner: new Html5Qrcode('camera-reader', scannerOptions()), started: null };
  cameraSession = session;
  session.started = session.scanner.start(
    { facingMode: 'environment' },
    { fps: 10 },
    (decoded) => {
      if (cameraSession === session) acceptScan(decoded);
    },
    () => {}
  ).then(() => true).catch((error) => {
    console.error('Không thể mở camera:', error);
    if (cameraSession === session) {
      cameraSession = null;
      cameraPanel.hidden = true;
      cameraButton.setAttribute('aria-expanded', 'false');
      if (error && error.name === 'NotFoundError') {
        cameraButton.disabled = true;
        cameraButton.title = 'Không tìm thấy camera. Hãy tải ảnh hoặc nhập mã.';
      }
      lookupError.textContent = 'Không thể mở camera hoặc quyền truy cập bị từ chối. Hãy tải ảnh hoặc nhập mã thủ công.';
    }
    return false;
  });
});

document.querySelector('#camera-close').addEventListener('click', () => {
  scanRequest += 1;
  closeCamera();
  cameraButton.focus();
});
window.addEventListener('pagehide', () => {
  scanRequest += 1;
  closeCamera();
});

// html5-qrcode sometimes misses a valid QR image (about 4% on the first try in our sample). On
// failure retry at a few other sizes; if all fail, throw so the user is asked to type the code.
async function decodeImage(file) {
  const scanner = new Html5Qrcode('image-reader', scannerOptions());
  try { return await scanner.scanFile(file, false); } catch (first) {
    let bitmap;
    try { bitmap = await createImageBitmap(file); } catch (e) { throw first; }
    for (const w of [640, 400, 300]) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = Math.round(w * bitmap.height / bitmap.width);
      c.getContext('2d').drawImage(bitmap, 0, 0, c.width, c.height);
      const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
      if (!blob) continue;
      try { return await scanner.scanFile(new File([blob], 'qr.png', { type: 'image/png' }), false); } catch (e) { /* try the next size */ }
    }
    throw first;
  }
}

async function scanImage(file) {
  if (!file) return;
  if (imageBusy) {
    lookupError.textContent = 'Đang đọc ảnh. Vui lòng chờ hoặc nhập mã thủ công.';
    return;
  }
  scanRequest += 1;
  const request = scanRequest;
  closeCamera();
  lookupError.textContent = '';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    lookupError.textContent = 'Vui lòng chọn ảnh JPG, PNG hoặc WebP, hoặc nhập mã thủ công.';
    return;
  }
  if (!scannerAvailable()) return;
  imageBusy = true;
  imageButton.disabled = true;
  try {
    const decoded = await decodeImage(file);
    if (request === scanRequest) acceptScan(decoded);
  } catch (error) {
    if (request === scanRequest) {
      lookupError.textContent = 'Không đọc được mã trong ảnh. Hãy thử ảnh rõ hơn hoặc nhập mã thủ công.';
    }
  } finally {
    imageBusy = false;
    imageButton.disabled = false;
  }
}

imageButton.addEventListener('click', () => imageFile.click());
imageFile.addEventListener('change', () => {
  const file = imageFile.files[0];
  imageFile.value = '';
  scanImage(file);
});
lookupForm.addEventListener('paste', (event) => {
  const file = Array.from(event.clipboardData.files).find((item) => item.type.startsWith('image/'));
  if (file) {
    event.preventDefault();
    scanImage(file);
  }
});
lookupForm.addEventListener('dragover', (event) => {
  if (Array.from(event.dataTransfer.types).includes('Files')) {
    event.preventDefault();
    lookupForm.classList.add('petid-lookup__search--drag');
  }
});
lookupForm.addEventListener('dragleave', () => lookupForm.classList.remove('petid-lookup__search--drag'));
lookupForm.addEventListener('drop', (event) => {
  event.preventDefault();
  lookupForm.classList.remove('petid-lookup__search--drag');
  scanImage(event.dataTransfer.files[0]);
});

// What the right column shows: idle | busy | note | result (see the comment above <main>)
function setState(state, text = '') {
  page.dataset.state = state;
  lookupStatus.textContent = text;
}

function resetLookup() {
  lookupRequest += 1;
  lookupButton.disabled = false;
  lookupResult.hidden = true;
  chipResult.hidden = true;
  setState('idle');
}

// Render the result. Only string fields are read (missing or wrong types are skipped)
// and written with textContent, so no HTML gets in. pet.owner is already filtered by the
// owner's QR settings (data/petid-lookup.js): an empty field means the owner hid it.
const txt = (v) => (typeof v === 'string' ? v.trim() : '');
function showPet(pet) {
  if (!pet || !txt(pet.name)) throw new Error('Dữ liệu PetID không hợp lệ');
  // Photo: only built-in images or JPEG data URLs (petPhotoOk in pet-rules.js), otherwise the initial
  const photo = document.querySelector('#result-photo');
  const pic = petPhotoOk(pet.photo) ? pet.photo : '';
  photo.replaceChildren();
  if (pic) { const img = document.createElement('img'); img.src = pic; img.alt = ''; photo.append(img); } else photo.textContent = Array.from(txt(pet.name))[0];
  photo.classList.toggle('has-photo', !!pic);
  document.querySelector('#result-name').textContent = pet.name;
  document.querySelector('#result-details').textContent = [pet.species, pet.breed, pet.sex, pet.age].map(txt).filter(Boolean).join(' · ');
  const flags = document.querySelector('#result-flags');
  flags.replaceChildren();
  if (typeof pet.verified === 'boolean') flags.append(el('span', pet.verified ? '✓ Đã xác minh' : 'Chưa xác minh', pet.verified ? 'tag tag--ok' : 'tag'));
  if (typeof pet.lost === 'boolean') flags.append(el('span', pet.lost ? 'Đang báo mất' : 'Không có báo mất', pet.lost ? 'tag tag--sos' : 'tag'));
  const dl = document.querySelector('#result-info');
  dl.replaceChildren();
  [['Màu lông', pet.color], ['Đặc điểm nhận dạng', pet.marks], ['Mã PetID', shortPetId(txt(pet.petId))]].forEach(([k, v]) => {
    if (!txt(v)) return;
    const row = el('div');
    row.append(el('dt', k), el('dd', txt(v)));
    dl.append(row);
  });
  const owner = pet.owner && typeof pet.owner === 'object' ? pet.owner : null;
  document.querySelector('#result-owner').hidden = !owner;
  if (owner) {
    const name = txt(owner.name), phone = txt(owner.phone);
    document.querySelector('#owner-initial').textContent = Array.from(name || '?')[0].toUpperCase();
    document.querySelector('#owner-name').textContent = name || 'Chủ nuôi chưa cập nhật tên';
    document.querySelector('#owner-area').textContent = ['Chủ nuôi', txt(owner.area)].filter(Boolean).join(' · ');
    document.querySelector('#owner-note').textContent = phone
      ? `Điện thoại: ${phone}`
      : `${name || 'Chủ nuôi'} chọn ẩn số điện thoại. Bạn bấm nút này, MyPet sẽ nhắn cho ${name || 'họ'}.`;
    const call = document.querySelector('#call-owner');
    call.hidden = !phone;
    call.href = phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : '#';
  }
  lookupResult.hidden = false;
}

// Chip registered outside MyPet. Registry data comes from the server, so
// it goes through textContent; links must be https:// or a local page.
const safeUrl = (v) => (typeof v === 'string' && (/^https:\/\/[^\s"'<>]+$/.test(v) || /^[a-z0-9-]+\.html$/.test(v)) ? v : '');
const vnDay = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.split('-').reverse().join('/') : '');
function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function link(text, url, cls) {
  const a = el('a', text, cls);
  a.href = url;
  if (/^https:/.test(url)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; a.append(el('span', ' ↗')); a.lastChild.setAttribute('aria-hidden', 'true'); a.append(el('span', ' (mở trang mới)', 'visually-hidden')); }
  return a;
}
function showChip(status, chip) {
  if (!chip || !txt(chip.number)) throw new Error('Dữ liệu microchip không hợp lệ');
  document.querySelector('#chip-num').textContent = chip.number;
  document.querySelector('#chip-format').textContent = txt(chip.format);
  const regs = document.querySelector('#chip-regs');
  const steps = document.querySelector('#chip-steps');
  const acts = document.querySelector('#chip-actions');
  regs.replaceChildren();
  steps.replaceChildren();
  acts.replaceChildren();
  steps.hidden = true;
  if (status === 'chip-elsewhere') {
    const list = Array.isArray(chip.registries) ? chip.registries.filter((r) => r && txt(r.name)) : [];
    const many = list.length > 1;
    document.querySelector('#chip-head').textContent = many ? `Chip có thể đăng ký ở ${list.length} nơi` : `Chip đăng ký ở ${txt(list[0] && list[0].name) || 'nơi khác'}`;
    document.querySelector('#chip-text').textContent = many
      ? (chip.generic ? 'Chip dòng 900 do nhiều hãng phân phối nên có thể nằm ở nhiều hệ thống. ' : '') + 'Hãy tra số chip ở lần lượt các nơi dưới đây; nơi đang giữ hồ sơ sẽ liên hệ chủ nuôi giúp bạn.'
      : 'Chip này không đăng ký trên MyPet. Hãy báo cho nơi đang giữ hồ sơ: họ sẽ liên hệ chủ nuôi giúp bạn.';
    list.forEach((r) => {
      const li = el('li');
      const head = el('div', '', 'chip-res__reg');
      head.append(el('strong', txt(r.name)));
      if (txt(r.region)) head.append(el('span', txt(r.region), 'chip-res__region'));
      li.append(head);
      li.append(el('span', vnDay(r.updatedAt) ? `Hồ sơ cập nhật ${vnDay(r.updatedAt)}` : 'Chưa rõ lần cập nhật', 'chip-res__date'));
      const go = el('div', '', 'chip-res__links');
      if (safeUrl(r.url)) go.append(link('Tra số chip', safeUrl(r.url)));
      if (safeUrl(r.foundUrl)) go.append(link('Báo tìm thấy', safeUrl(r.foundUrl)));
      if (go.childNodes.length) li.append(go);
      regs.append(li);
    });
  } else {
    const maker = chip.manufacturer && txt(chip.manufacturer.name);
    document.querySelector('#chip-head').textContent = 'Chip chưa được đăng ký';
    document.querySelector('#chip-text').textContent = maker
      ? `Chưa có hệ thống nào giữ hồ sơ của chip này. Chip do hãng ${maker} sản xuất: hãng có thể tra ngược nơi đã bán chip để tìm chủ nuôi.`
      : 'Chưa có hệ thống nào giữ hồ sơ của chip này.';
    if (maker) {
      ['Liên hệ hãng ' + maker + ' qua trang web chính thức, gửi số chip ở trên.', 'Hãng cho biết phòng khám / cửa hàng đã mua lô chip này.', 'Nơi đó tra sổ khách để tìm người đã gắn chip cho bé.']
        .forEach((t) => steps.append(el('li', t)));
      steps.hidden = false;
    }
    const mUrl = chip.manufacturer && safeUrl(chip.manufacturer.url);
    if (mUrl) acts.append(link(`Trang của ${maker}`, mUrl, 'btn btn--outline btn--sm'));
  }
  acts.append(link('Khai báo tìm thấy trên MyPet', 'found-report.html', 'btn btn--primary btn--sm'));
  chipResult.hidden = false;
}

// Demo: no server, so it only confirms. BACKEND: docs/api.md#petid-lookup
document.querySelector('#notify-owner').addEventListener('click', () => {
  showToast('Đã gửi. MyPet sẽ nhắn cho chủ nuôi kèm số điện thoại / vị trí bạn chọn chia sẻ.');
});

lookupCode.addEventListener('input', () => {
  scanRequest += 1;
  closeCamera();
  resetLookup();
  lookupError.textContent = '';
});

// Phones: the result hides the search box, this brings it back
document.querySelector('#lookup-again').addEventListener('click', () => {
  resetLookup();
  lookupCode.value = '';
  lookupCode.focus();
});

lookupForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const focusResult = scannedLookup;
  scannedLookup = false;
  scanRequest += 1;
  closeCamera();
  resetLookup();
  let code;
  try {
    code = normalizeCode(lookupCode.value);
  } catch (error) {
    lookupError.textContent = 'Mã không hợp lệ. Hãy nhập mã PetID, hoặc số microchip 15 số, 9 số hay 10 ký tự.';
    lookupCode.focus();
    return;
  }
  lookupCode.value = code;
  lookupError.textContent = '';
  const request = lookupRequest;
  lookupButton.disabled = true;
  setState('busy', 'Đang tra cứu…');
  try {
    const result = await lookupPetId(code);
    if (request !== lookupRequest) return;
    const isChip = !code.startsWith('MP-');
    if (result && result.status === 'found') {
      showPet(result.pet);
      setState('result', result.via === 'chip' ? 'Chip đăng ký trên MyPet. Đây là thông tin công khai của bé.' : 'Đã tìm thấy thông tin công khai.');
    } else if (result && (result.status === 'chip-elsewhere' || result.status === 'chip-unregistered')) {
      showChip(result.status, result.chip);
      setState('result', result.status === 'chip-elsewhere' ? 'Chip không đăng ký trên MyPet. Xem nơi đang giữ hồ sơ bên dưới.' : 'Chưa nơi nào giữ hồ sơ của chip này.');
    } else if (result && result.status === 'not-found') {
      setState('note', isChip ? 'Không tìm thấy chip này trên MyPet và các nơi MyPet kết nối. Bạn có thể thử ' : 'Không tìm thấy mã PetID. Vui lòng kiểm tra và thử lại.');
      if (isChip) { lookupStatus.append(link(CHIP_LOOKUP_TOOL.name, CHIP_LOOKUP_TOOL.url), '.'); }
    } else if (result && result.status === 'unavailable') {
      setState('note', 'Chưa thể tra cứu vì hệ thống chưa kết nối dữ liệu PetID.');
    } else {
      throw new Error('Trạng thái tra cứu PetID không hợp lệ');
    }
  } catch (error) {
    if (request !== lookupRequest) return;
    console.error('Không thể tra cứu PetID:', error);
    lookupResult.hidden = true;
    chipResult.hidden = true;
    setState('note', 'Không thể tra cứu lúc này. Vui lòng thử lại sau.');
  } finally {
    if (request === lookupRequest) {
      lookupButton.disabled = false;
      // Phones hide the search box behind the result, so focus must move there too
      const formHidden = !lookupForm.getClientRects().length;
      if (focusResult || formHidden) resultTitle.focus({ preventScroll: formHidden });
      if (formHidden) window.scrollTo(0, 0);
    }
  }
});

// "Thử mã mẫu của Milo": fill the first account pet's PetID (ACCOUNT_PETS)
// and look it up, then focus the result. The label uses that pet's name
// (another pet if Milo was deleted); with no pet left, the button hides.
const exampleBtn = document.querySelector('#show-example');
const examplePet = () => ACCOUNT_PETS.find((p) => p.petId);
if (examplePet()) document.querySelector('#example-name').textContent = examplePet().name;
else exampleBtn.hidden = true;
exampleBtn.addEventListener('click', () => {
  const sample = examplePet();
  if (!sample) return;
  lookupCode.value = sample.petId;
  scannedLookup = true;
  lookupForm.requestSubmit();
});

// Sample chip buttons (DEMO_CHIP_TRIES in data/petid-lookup.js): one button per result case
const tries = document.querySelector('#chip-tries');
if (typeof DEMO_CHIP_TRIES !== 'undefined') {
  tries.append(el('span', 'Thử số chip:'));
  DEMO_CHIP_TRIES.forEach(([num, label]) => {
    const own = DEMO_CHIPS[num] && DEMO_CHIPS[num].pet;
    if (own && !accountPet(own)) return;   // chip of a deleted pet: drop the button
    const b = el('button', label, 'petid-lookup__example');
    b.type = 'button';
    b.dataset.chip = num;
    tries.append(b);
  });
}
tries.addEventListener('click', (e) => {
  const b = e.target.closest('[data-chip]');
  if (!b) return;
  lookupCode.value = b.dataset.chip;
  scannedLookup = true;
  lookupForm.requestSubmit();
});

const initialCode = new URLSearchParams(location.search).get('code');
if (initialCode !== null) {
  lookupCode.value = initialCode;
  lookupForm.requestSubmit();
}

// Links from lost.html ("Nhặt được bé có thẻ PetID?"): ?scan=camera opens the camera at once (falls back to the
// usual error text if it cannot); ?scan=image focuses "Tải ảnh", since a file picker needs the user's own click.
// The param is dropped so a reload does not reopen the camera.
const scanParam = new URLSearchParams(location.search).get('scan');
if (scanParam && initialCode === null) {
  try { const u = new URL(location.href); u.searchParams.delete('scan'); history.replaceState(null, '', u); } catch (e) { /* file:// may block it */ }
  if (scanParam === 'camera' && !cameraButton.disabled) {
    // Wait for the scan library (async). Skip if the user opened the camera or typed a code meanwhile.
    const open = () => { if (!cameraSession && !lookupCode.value) cameraButton.click(); };
    if (typeof Html5Qrcode !== 'undefined' || document.readyState === 'complete') open();
    else window.addEventListener('load', open, { once: true });
  }
  else if (scanParam === 'camera' || scanParam === 'image') {
    imageButton.focus();
    if (scanParam === 'camera') lookupError.textContent = 'Không mở được camera trên trình duyệt này. Hãy tải ảnh có mã QR hoặc nhập mã.';
  }
}
