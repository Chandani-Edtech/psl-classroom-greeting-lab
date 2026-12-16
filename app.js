/*
 * app.js: screen, camera and hand-tracking loop.
 * The sign logic lives in core.js; the signs live in packs/*.js.
 */
const { SignCore, SignPacks } = window;

/* ---------- Settings ---------- */
const MP_VERSION = '0.10.14';
const MP_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}`;
const HAND_MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const FACE_MODEL = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
const PACK_CODE = 'psl';

/* ---------- Interface text (English / Urdu) ---------- */
const STR = {
  en: {
    title: 'PSL Classroom Greeting Lab',
    subtitle: 'Practise a 5-sign greeting conversation with camera feedback',
    teacher: 'Teacher', student: 'Student',
    hand: 'Signing hand', either: 'Either', right: 'Right', left: 'Left',
    consentTitle: 'Before the camera starts',
    consent1: 'The camera picture stays on this device. Nothing is recorded, saved or uploaded.',
    consent2: 'The app only looks at hand and face positions to check signs.',
    consent3: 'An adult (teacher or parent) should agree before a student uses the camera.',
    consentCheck: 'I am a teacher or parent, and I agree to turn on the camera.',
    start: 'Start camera', stop: 'Stop camera',
    camAsk: 'Asking for camera permission…',
    loadingModule: 'Loading hand tracker…',
    loadingModel: 'Downloading hand model (about 8 MB, first visit only)…',
    loadingFace: 'Loading face finder for this sign…',
    errModule: 'Could not load the hand tracker. Connect to the internet for the first visit, then try again.',
    errPerm: 'Camera permission was blocked. Allow the camera in the browser settings, then press Start camera.',
    errNoCam: 'No camera found on this device.',
    errBusy: 'The camera is in use by another app or tab. Close it, then press Start camera.',
    errInsecure: 'The camera needs a secure page. Open this app from an https:// address or from localhost.',
    errOther: 'Could not start the camera.',
    teacherPrompt: 'Teacher prompt', turnLabel: 'Conversation turn',
    markDone: 'Mark as done', undoMark: 'Undo mark', practiceAgain: 'Practise again',
    camNote: 'Camera checks can be wrong. The teacher decides.',
    listen: 'Listen', noVoice: 'No {lang} voice is installed on this device.',
    langEn: 'English', langUr: 'Urdu',
    dict: 'Check the PSL dictionary',
    unverified: 'Not yet checked by a Deaf PSL signer',
    verified: 'Checked by {who}',
    videoNeeded: 'Drawing only. Signer video needed.',
    loadVideo: 'Preview a signer video from this device',
    prev: 'Previous', next: 'Next sign', reset: 'Reset session',
    tries: 'Tries', tip: 'Tip: watch the guide again and copy it slowly.',
    progress: '{n} of {total} signs confirmed in this session.',
    allDone: 'All {total} signs confirmed. Students can now run the whole exchange in pairs without the screen.',
    byTeacher: 'teacher',
    step: 'Step',
    detected: 'Detected: {side} hand', sideRight: 'right', sideLeft: 'left', sideUnknown: 'unknown',
    privacyNote: 'Camera video stays on this device. Nothing is recorded or uploaded.',
    noHand: 'Show your hand to the camera',
    useHand: 'Use your {side} hand',
    openPalm: 'Open your hand with all fingers straight',
    holdStill: 'Keep your palm still',
    holdSteady: 'Good. Hold steady…',
    point: 'Point with your index finger and close the other fingers',
    thumbUp: 'Make a fist and point your thumb straight up',
    wave: 'Now wave your open hand side to side',
    toChin: 'Bring your flat fingers to your chin',
    sweep: 'Now move your hand forward and down',
    faceNotFound: 'Face the camera so it can find your chin',
    confirmed: '{sign} confirmed ✓',
    confirmedNext: '{sign} confirmed ✓ Go to the next sign.'
  },
  ur: {
    title: 'PSL کلاس روم سلام لیب',
    subtitle: 'کیمرے کی مدد سے 5 اشاروں والی سلام دعا کی مشق کریں',
    teacher: 'استاد', student: 'طالب علم',
    hand: 'اشارے والا ہاتھ', either: 'کوئی بھی', right: 'دایاں', left: 'بایاں',
    consentTitle: 'کیمرہ شروع کرنے سے پہلے',
    consent1: 'کیمرے کی تصویر اسی آلے پر رہتی ہے۔ کچھ بھی ریکارڈ، محفوظ یا اپ لوڈ نہیں ہوتا۔',
    consent2: 'ایپ صرف ہاتھ اور چہرے کی جگہ دیکھ کر اشارے جانچتی ہے۔',
    consent3: 'طالب علم کے کیمرہ استعمال کرنے سے پہلے کسی بڑے (استاد یا والدین) کی اجازت ضروری ہے۔',
    consentCheck: 'میں استاد یا والدین ہوں اور کیمرہ چلانے کی اجازت دیتا/دیتی ہوں۔',
    start: 'کیمرہ شروع کریں', stop: 'کیمرہ بند کریں',
    camAsk: 'کیمرے کی اجازت مانگی جا رہی ہے…',
    loadingModule: 'ہاتھ پہچاننے کا نظام لوڈ ہو رہا ہے…',
    loadingModel: 'ہاتھ کا ماڈل ڈاؤن لوڈ ہو رہا ہے (تقریباً 8 MB، صرف پہلی بار)…',
    loadingFace: 'اس اشارے کے لیے چہرہ پہچاننے کا نظام لوڈ ہو رہا ہے…',
    errModule: 'ہاتھ پہچاننے کا نظام لوڈ نہیں ہو سکا۔ پہلی بار انٹرنیٹ سے جڑیں، پھر دوبارہ کوشش کریں۔',
    errPerm: 'کیمرے کی اجازت بند ہے۔ براؤزر کی سیٹنگز میں اجازت دیں، پھر "کیمرہ شروع کریں" دبائیں۔',
    errNoCam: 'اس آلے پر کوئی کیمرہ نہیں ملا۔',
    errBusy: 'کیمرہ کسی اور ایپ یا ٹیب میں استعمال ہو رہا ہے۔ اسے بند کر کے دوبارہ کوشش کریں۔',
    errInsecure: 'کیمرے کے لیے محفوظ صفحہ ضروری ہے۔ یہ ایپ https:// یا localhost سے کھولیں۔',
    errOther: 'کیمرہ شروع نہیں ہو سکا۔',
    teacherPrompt: 'استاد کے لیے ہدایت', turnLabel: 'گفتگو کی باری',
    markDone: 'مکمل قرار دیں', undoMark: 'واپس لیں', practiceAgain: 'دوبارہ مشق کریں',
    camNote: 'کیمرے کی جانچ غلط بھی ہو سکتی ہے۔ آخری فیصلہ استاد کا ہے۔',
    listen: 'سنیں', noVoice: 'اس آلے پر {lang} آواز موجود نہیں۔',
    langEn: 'انگریزی', langUr: 'اردو',
    dict: 'PSL لغت میں دیکھیں',
    unverified: 'ابھی کسی Deaf PSL صارف نے جانچ نہیں کی',
    verified: '{who} نے جانچ لیا',
    videoNeeded: 'صرف خاکہ۔ اشارہ کرنے والے کی ویڈیو درکار ہے۔',
    loadVideo: 'اس آلے سے ویڈیو دیکھیں',
    prev: 'پچھلا', next: 'اگلا اشارہ', reset: 'سیشن دوبارہ شروع کریں',
    tries: 'کوششیں', tip: 'مشورہ: رہنمائی دوبارہ دیکھیں اور آہستہ آہستہ نقل کریں۔',
    progress: 'اس سیشن میں {total} میں سے {n} اشارے درست ہوئے۔',
    allDone: 'تمام {total} اشارے درست ہو گئے۔ اب طلبہ جوڑوں میں اسکرین کے بغیر پوری گفتگو کر سکتے ہیں۔',
    byTeacher: 'استاد',
    step: 'مرحلہ',
    detected: 'نظر آنے والا ہاتھ: {side}', sideRight: 'دایاں', sideLeft: 'بایاں', sideUnknown: 'معلوم نہیں',
    privacyNote: 'کیمرے کی ویڈیو اسی آلے پر رہتی ہے۔ کچھ ریکارڈ یا اپ لوڈ نہیں ہوتا۔',
    noHand: 'اپنا ہاتھ کیمرے کے سامنے لائیں',
    useHand: 'اپنا {side} ہاتھ استعمال کریں',
    openPalm: 'ہاتھ کھولیں اور تمام انگلیاں سیدھی رکھیں',
    holdStill: 'ہتھیلی کو ساکن رکھیں',
    holdSteady: 'بہت اچھے۔ ایسے ہی رکھیں…',
    point: 'شہادت کی انگلی سے اشارہ کریں اور باقی انگلیاں بند رکھیں',
    thumbUp: 'مٹھی بنائیں اور انگوٹھا سیدھا اوپر کریں',
    wave: 'اب کھلے ہاتھ کو دائیں بائیں ہلائیں',
    toChin: 'سیدھی انگلیاں ٹھوڑی کے پاس لائیں',
    sweep: 'اب ہاتھ آگے اور نیچے کی طرف لائیں',
    faceNotFound: 'چہرہ کیمرے کی طرف رکھیں تاکہ ٹھوڑی نظر آئے',
    confirmed: '{sign} درست ✓',
    confirmedNext: '{sign} درست ✓ اب اگلے اشارے پر جائیں۔'
  }
};

/* ---------- State ---------- */
const store = {
  get(k, d) { try { return localStorage.getItem('pslLab.' + k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('pslLab.' + k, v); } catch { /* storage blocked */ } }
};
const S = {
  lang: store.get('lang', 'en') === 'ur' ? 'ur' : 'en',
  mode: store.get('mode', 'teacher') === 'student' ? 'student' : 'teacher',
  handPref: ['either', 'right', 'left'].includes(store.get('hand', 'either')) ? store.get('hand', 'either') : 'either',
  pack: SignPacks.packs[PACK_CODE],
  lesson: 0,
  idx: 0,
  confirmed: new Map(),       // sign id -> 'camera' | 'teacher'
  tries: new Map(),           // sign id -> number
  detector: null,
  holdStart: null,
  lastState: 'no',
  status: { key: '', tone: '' },
  running: false,
  stream: null,
  hand: null,                 // HandLandmarker
  face: null,                 // FaceDetector
  faceStatus: 'off',          // off | loading | ok | unavailable
  latestFace: null,
  frame: 0,
  lastVideoTime: -1,
  palmTrack: new SignCore.MotionTrack(),
  tipTrack: new SignCore.MotionTrack(),
  localVideoUrl: null
};
const signs = () => S.pack.lessons[S.lesson].signs;
const sign = () => signs()[S.idx];

/* ---------- Small helpers ---------- */
const $ = id => document.getElementById(id);
function t(key, vars) {
  let s = (STR[S.lang] && STR[S.lang][key]) || STR.en[key] || key;
  if (vars) for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Drawings shown until a signer video exists ---------- */
function drawing(mode) {
  const arm = (x2, y2) => `<path d="M236 124 L${x2} ${y2}" stroke="#fdba74" stroke-width="11" stroke-linecap="round"/>`;
  const g = {
    palm: arm(278, 96) + `<circle cx="285" cy="90" r="12" fill="#fdba74" stroke="#7c2d12" stroke-width="2"/>
      <path d="M285 78v-16M293 81l9-14M277 81l-9-14" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round"/>`,
    wave: arm(278, 96) + `<circle cx="285" cy="90" r="12" fill="#fdba74" stroke="#7c2d12" stroke-width="2"/>
      <path d="M285 78v-16M293 81l9-14M277 81l-9-14" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M258 58q-8 12 0 24M312 58q8 12 0 24" fill="none" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/>`,
    point: `<path d="M236 122 L282 98" stroke="#fdba74" stroke-width="11" stroke-linecap="round"/>
      <circle cx="288" cy="95" r="9" fill="#fdba74" stroke="#7c2d12" stroke-width="2"/>
      <line x1="296" y1="91" x2="328" y2="83" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>`,
    thumb: arm(276, 104) + `<circle cx="284" cy="100" r="10" fill="#fdba74" stroke="#7c2d12" stroke-width="2"/>
      <line x1="284" y1="90" x2="284" y2="68" stroke="#0f766e" stroke-width="4" stroke-linecap="round"/>`,
    sweep: `<path d="M236 112 L212 86" stroke="#fdba74" stroke-width="11" stroke-linecap="round"/>
      <ellipse cx="206" cy="82" rx="12" ry="6" fill="#fdba74" stroke="#7c2d12" stroke-width="2"/>
      <path d="M216 90 Q250 110 262 140" fill="none" stroke="#0f766e" stroke-width="3" stroke-dasharray="5,4" stroke-linecap="round"/>
      <polygon points="262,140 255,131 267,130" fill="#0f766e"/>`
  }[mode] || '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 180">
    <rect width="420" height="180" fill="#dcfce7"/>
    <circle cx="195" cy="68" r="26" fill="#fdba74" stroke="#7c2d12" stroke-width="2.5"/>
    <path d="M170 60 Q195 34 220 60 Q210 50 195 50 Q180 50 170 60 Z" fill="#1e293b"/>
    <circle cx="185" cy="67" r="3" fill="#0f172a"/><circle cx="205" cy="67" r="3" fill="#0f172a"/>
    <path d="M188 78 Q195 84 202 78" fill="none" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M145 170 Q145 102 195 102 Q245 102 245 170 Z" fill="#0f766e"/>${g}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/* ---------- Rendering ---------- */
function renderStatic() {
  const html = document.documentElement;
  html.lang = S.lang;
  html.dir = S.lang === 'ur' ? 'rtl' : 'ltr';
  document.title = t('title');
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  const lb = $('lang-btn');
  lb.textContent = S.lang === 'ur' ? 'English' : 'اردو';
  lb.lang = S.lang === 'ur' ? 'en' : 'ur';
  lb.className = 'pill-btn' + (S.lang === 'ur' ? '' : ' ur');
  $('mode-teacher').setAttribute('aria-pressed', S.mode === 'teacher');
  $('mode-student').setAttribute('aria-pressed', S.mode === 'student');
  $('hand-pref').value = S.handPref;
  $('pack-name').textContent = S.pack.name[S.lang];
  $('dict-link').href = S.pack.dictionaryUrl;
  S.status.key = ''; // force status redraw in the new language
}

function renderPath() {
  $('path').innerHTML = signs().map((s, i) => {
    const how = S.confirmed.get(s.id);
    const mark = how ? (how === 'teacher' ? ' ✓ (' + esc(t('byTeacher')) + ')' : ' ✓') : '';
    return `<button type="button" class="step${i === S.idx ? ' active' : ''}${how ? ' done' : ''}" data-i="${i}" aria-current="${i === S.idx ? 'step' : 'false'}">
      <small>${esc(t('step'))} ${i + 1}${mark}</small><b>${esc(s.gloss[S.lang])}</b></button>`;
  }).join('');
}

function renderSummary() {
  const n = S.confirmed.size, total = signs().length;
  $('summary').textContent = n === total ? t('allDone', { total }) : t('progress', { n, total });
}

function renderModeBits() {
  const s = sign();
  const teacher = S.mode === 'teacher';
  $('teacher-box').hidden = !teacher;
  $('student-box').hidden = teacher;
  $('t-prompt').textContent = s.teacherPrompt[S.lang];
  $('t-turn').textContent = s.turn[S.lang];
  const how = S.confirmed.get(s.id);
  $('mark-btn').textContent = how ? t('undoMark') : t('markDone');
  $('practice-btn').hidden = !how;
  const tries = S.tries.get(s.id) || 0;
  $('tries').textContent = tries;
  $('tip').hidden = !(tries >= 3 && !how);
}

function renderSign() {
  const s = sign();
  $('sign-title').textContent = s.gloss[S.lang];
  $('sign-written').textContent = s.written;
  $('sign-guide').textContent = s.guide[S.lang];
  $('review-note').textContent = s.verified ? '' : (s.reviewNote || '');
  const badge = $('verify-badge');
  badge.textContent = s.verified ? t('verified', { who: s.reviewedBy || '—' }) : t('unverified');
  badge.className = 'badge' + (s.verified ? ' ok' : '');
  $('prev-btn').disabled = S.idx === 0;
  $('next-btn').disabled = S.idx === signs().length - 1;
  renderModeBits();
}

// Guide media: signer video if the file exists, otherwise the drawing.
function loadGuideMedia() {
  const s = sign();
  const vid = $('guide-video'), img = $('guide-img'), label = $('media-label');
  if (S.localVideoUrl) { URL.revokeObjectURL(S.localVideoUrl); S.localVideoUrl = null; }
  img.src = drawing(s.illustration);
  img.alt = s.gloss.en + ' drawing';
  img.hidden = false; label.hidden = false; vid.hidden = true;
  vid.removeAttribute('src');
  if (!s.video) return;
  vid.onloadeddata = () => { vid.hidden = false; img.hidden = true; label.hidden = true; vid.play().catch(() => {}); };
  vid.onerror = () => { vid.hidden = true; img.hidden = false; label.hidden = false; };
  vid.src = s.video;
}

function goTo(i) {
  if (i < 0 || i >= signs().length) return;
  S.idx = i;
  S.detector = SignCore.makeDetector(sign().check);
  S.holdStart = null; S.lastState = 'no';
  S.palmTrack.clear(); S.tipTrack.clear();
  $('hold-fill').style.width = S.confirmed.has(sign().id) ? '100%' : '0%';
  $('voice-note').textContent = '';
  renderPath(); renderSign(); renderSummary(); loadGuideMedia();
  if (S.detector.needsFace && S.running) ensureFace();
  if (S.confirmed.has(sign().id)) setStatus('confirmedNext', 'green', { sign: sign().gloss[S.lang] });
  else setStatus('noHand', '');
}

function setStatus(key, tone, vars) {
  const text = t(key, vars);
  if (S.status.key === key + text && S.status.tone === tone) return; // skip identical updates
  S.status = { key: key + text, tone };
  const el = $('status');
  el.textContent = text;
  el.className = 'status' + (tone ? ' ' + tone : '');
}

/* ---------- Confirming signs (fixes the looping progress bar) ---------- */
function confirmSign(how) {
  const s = sign();
  if (S.confirmed.has(s.id)) return;
  S.confirmed.set(s.id, how);
  S.holdStart = null;
  $('hold-fill').style.width = '100%';
  setStatus(S.idx < signs().length - 1 ? 'confirmedNext' : 'confirmed', 'green', { sign: s.gloss[S.lang] });
  renderPath(); renderModeBits(); renderSummary();
}
function unconfirmSign() {
  const s = sign();
  S.confirmed.delete(s.id);
  S.detector.reset(); S.holdStart = null; S.lastState = 'no';
  S.palmTrack.clear(); S.tipTrack.clear();
  $('hold-fill').style.width = '0%';
  setStatus('noHand', '');
  renderPath(); renderModeBits(); renderSummary();
}
function countTry() {
  const id = sign().id;
  S.tries.set(id, (S.tries.get(id) || 0) + 1);
  renderModeBits();
}

/* ---------- Read aloud (for hearing teachers and parents) ---------- */
function speak() {
  const note = $('voice-note');
  note.textContent = '';
  if (!('speechSynthesis' in window)) { note.textContent = t('noVoice', { lang: t(S.lang === 'ur' ? 'langUr' : 'langEn') }); return; }
  const s = sign();
  const text = s.gloss[S.lang] + '. ' + s.guide[S.lang];
  const voices = speechSynthesis.getVoices();
  const voice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(S.lang));
  if (!voice && S.lang === 'ur') { note.textContent = t('noVoice', { lang: t('langUr') }); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = S.lang === 'ur' ? 'ur-PK' : 'en';
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

/* ---------- Camera and models ---------- */
let vision = null;
async function loadVision() {
  if (vision) return vision;
  const mod = await import(`${MP_BASE}/vision_bundle.mjs`);
  const files = await mod.FilesetResolver.forVisionTasks(`${MP_BASE}/wasm`);
  vision = { mod, files };
  return vision;
}
async function createWithFallback(Task, files, options) {
  try { return await Task.createFromOptions(files, { ...options, baseOptions: { ...options.baseOptions, delegate: 'GPU' } }); }
  catch { return await Task.createFromOptions(files, { ...options, baseOptions: { ...options.baseOptions, delegate: 'CPU' } }); }
}
async function ensureHand() {
  if (S.hand) return;
  showLoading(t('loadingModule'));
  const { mod, files } = await loadVision();
  showLoading(t('loadingModel'));
  S.hand = await createWithFallback(mod.HandLandmarker, files, {
    baseOptions: { modelAssetPath: HAND_MODEL },
    runningMode: 'VIDEO', numHands: 2,
    minHandDetectionConfidence: 0.55, minHandPresenceConfidence: 0.55, minTrackingConfidence: 0.5
  });
}
// Face finder loads only when a sign needs it (for example Shukriya at the chin).
async function ensureFace() {
  if (S.face || S.faceStatus === 'loading' || S.faceStatus === 'unavailable') return;
  S.faceStatus = 'loading';
  setStatus('loadingFace', 'amber');
  try {
    const { mod, files } = await loadVision();
    S.face = await createWithFallback(mod.FaceDetector, files, {
      baseOptions: { modelAssetPath: FACE_MODEL }, runningMode: 'VIDEO', minDetectionConfidence: 0.5
    });
    S.faceStatus = 'ok';
  } catch (e) {
    console.warn('Face finder unavailable, using a rough chin position.', e);
    S.faceStatus = 'unavailable';
  }
}

function showLoading(msg) { $('loading').hidden = false; $('load-msg').textContent = msg; }
function hideLoading() { $('loading').hidden = true; }

async function startCamera() {
  const err = $('cam-error');
  err.textContent = '';
  if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { err.textContent = t('errInsecure'); return; }
  $('start-btn').disabled = true;
  showLoading(t('camAsk'));
  try {
    try {
      S.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    } catch (first) {
      if (first && first.name === 'NotAllowedError') throw first;
      S.stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    }
    const video = $('webcam');
    video.srcObject = S.stream;
    await video.play();
  } catch (e) {
    hideLoading();
    err.textContent = e && e.name === 'NotAllowedError' ? t('errPerm')
      : e && e.name === 'NotFoundError' ? t('errNoCam')
      : e && e.name === 'NotReadableError' ? t('errBusy') : t('errOther');
    $('start-btn').disabled = !$('consent-check').checked;
    return;
  }
  try {
    await ensureHand();
  } catch (e) {
    console.error(e);
    stopCamera();
    err.textContent = t('errModule');
    return;
  }
  hideLoading();
  $('consent').hidden = true;
  $('stop-btn').hidden = false;
  S.running = true;
  if (S.detector.needsFace) ensureFace();
  requestAnimationFrame(loop);
}

function stopCamera() {
  S.running = false;
  if (S.stream) S.stream.getTracks().forEach(tr => tr.stop());
  S.stream = null;
  $('webcam').srcObject = null;
  const c = $('overlay'); c.getContext('2d').clearRect(0, 0, c.width, c.height);
  hideLoading();
  $('consent').hidden = false;
  $('stop-btn').hidden = true;
  $('start-btn').disabled = !$('consent-check').checked;
  $('hand-readout').textContent = '';
}

/* ---------- Drawing the hand on the camera picture ---------- */
const BONES = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
function drawHand(ctx, lm, w, h, main) {
  ctx.strokeStyle = main ? '#2dd4bf' : 'rgba(148,163,184,.6)';
  ctx.lineWidth = main ? 3 : 2;
  ctx.beginPath();
  for (const [a, b] of BONES) { ctx.moveTo(lm[a].x * w, lm[a].y * h); ctx.lineTo(lm[b].x * w, lm[b].y * h); }
  ctx.stroke();
  if (!main) return;
  ctx.fillStyle = '#ccfbf1';
  for (const p of lm) { ctx.beginPath(); ctx.arc(p.x * w, p.y * h, 4, 0, Math.PI * 2); ctx.fill(); }
}

/* ---------- Main loop ---------- */
function loop() {
  if (!S.running) return;
  const video = $('webcam');
  if (video.readyState >= 2 && video.currentTime !== S.lastVideoTime) {
    S.lastVideoTime = video.currentTime;
    const now = performance.now();
    let res = null;
    try { res = S.hand.detectForVideo(video, now); } catch (e) { console.warn(e); }
    if (S.detector.needsFace && S.face && (S.frame++ % 3 === 0)) {
      try {
        const fr = S.face.detectForVideo(video, now);
        S.latestFace = fr.detections && fr.detections.length
          ? SignCore.faceFromDetection(fr.detections[0], video.videoWidth, video.videoHeight) : null;
      } catch (e) { console.warn(e); }
    }
    if (res) processFrame(res, now, video);
  }
  requestAnimationFrame(loop);
}

function processFrame(res, now, video) {
  const c = $('overlay'), ctx = c.getContext('2d');
  if (c.width !== video.videoWidth) { c.width = video.videoWidth; c.height = video.videoHeight; }
  ctx.clearRect(0, 0, c.width, c.height);

  const s = sign();
  const needsFace = S.detector.needsFace;
  if (needsFace && S.latestFace) {
    ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(45,212,191,.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(S.latestFace.chin.x * c.width, S.latestFace.chin.y * c.height, Math.max(18, S.latestFace.width * c.width * 0.3), 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }

  const i = SignCore.pickHand(res, S.handPref);
  (res.landmarks || []).forEach((lm, k) => drawHand(ctx, lm, c.width, c.height, k === i));

  if (i < 0) {
    S.holdStart = null; S.lastState = 'no';
    S.palmTrack.clear(); S.tipTrack.clear();
    $('hand-readout').textContent = '';
    if (S.confirmed.has(s.id)) return;
    $('hold-fill').style.width = '0%';
    if (res.landmarks && res.landmarks.length && S.handPref !== 'either') setStatus('useHand', '', { side: t(S.handPref === 'right' ? 'sideRight' : 'sideLeft') });
    else setStatus('noHand', '');
    return;
  }

  const side = SignCore.handSide(res, i);
  $('hand-readout').textContent = t('detected', { side: t(side === 'right' ? 'sideRight' : side === 'left' ? 'sideLeft' : 'sideUnknown') });

  if (S.confirmed.has(s.id)) return; // stays confirmed: no more checking, no looping bar

  const lm = res.landmarks[i];
  const world = res.worldLandmarks && res.worldLandmarks[i];
  const hand = SignCore.describeHand(lm, world);
  S.palmTrack.push(now, hand.palm, hand.size);
  S.tipTrack.push(now, hand.tip, hand.size);

  const out = S.detector.evaluate({
    t: now, lm, hand, palmTrack: S.palmTrack, tipTrack: S.tipTrack,
    face: needsFace ? S.latestFace : null, faceStatus: S.faceStatus
  });
  const fill = $('hold-fill');

  if (out.state === 'hold') {
    if (S.holdStart === null) { S.holdStart = now; countTry(); }
    const pct = Math.min(1, (now - S.holdStart) / (S.detector.holdMs || 1100));
    fill.style.width = Math.round(pct * 100) + '%';
    if (pct >= 1) confirmSign('camera');
    else setStatus('holdSteady', 'amber');
  } else if (out.state === 'done') {
    confirmSign('camera');
  } else if (out.state === 'progress') {
    if (S.lastState === 'no') countTry();
    S.holdStart = null;
    fill.style.width = Math.round((out.progress || 0.5) * 100) + '%';
    setStatus(out.hint, 'amber');
  } else {
    S.holdStart = null;
    fill.style.width = '0%';
    setStatus(out.hint || 'noHand', '');
  }
  S.lastState = out.state;
}

/* ---------- Events ---------- */
$('lang-btn').addEventListener('click', () => {
  S.lang = S.lang === 'en' ? 'ur' : 'en'; store.set('lang', S.lang);
  renderStatic(); renderPath(); renderSign(); renderSummary();
  const s = sign();
  if (S.confirmed.has(s.id)) setStatus('confirmedNext', 'green', { sign: s.gloss[S.lang] });
  else setStatus('noHand', '');
});
$('mode-teacher').addEventListener('click', () => { S.mode = 'teacher'; store.set('mode', 'teacher'); renderStatic(); renderModeBits(); });
$('mode-student').addEventListener('click', () => { S.mode = 'student'; store.set('mode', 'student'); renderStatic(); renderModeBits(); });
$('hand-pref').addEventListener('change', e => { S.handPref = e.target.value; store.set('hand', S.handPref); });
$('path').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) goTo(+b.dataset.i); });
$('prev-btn').addEventListener('click', () => goTo(S.idx - 1));
$('next-btn').addEventListener('click', () => goTo(S.idx + 1));
$('reset-btn').addEventListener('click', () => { S.confirmed.clear(); S.tries.clear(); goTo(0); });
$('mark-btn').addEventListener('click', () => { S.confirmed.has(sign().id) ? unconfirmSign() : confirmSign('teacher'); });
$('practice-btn').addEventListener('click', unconfirmSign);
$('listen-btn').addEventListener('click', speak);
$('consent-check').addEventListener('change', e => {
  $('start-btn').disabled = !e.target.checked;
  try { sessionStorage.setItem('pslLab.consent', e.target.checked ? '1' : ''); } catch { /* ignore */ }
});
$('start-btn').addEventListener('click', startCamera);
$('stop-btn').addEventListener('click', stopCamera);
$('local-video').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  if (S.localVideoUrl) URL.revokeObjectURL(S.localVideoUrl);
  S.localVideoUrl = URL.createObjectURL(f);
  const vid = $('guide-video');
  vid.onerror = null;
  vid.onloadeddata = () => { vid.hidden = false; $('guide-img').hidden = true; $('media-label').hidden = true; vid.play().catch(() => {}); };
  vid.src = S.localVideoUrl;
  e.target.value = '';
});
if ('speechSynthesis' in window) speechSynthesis.getVoices(); // warm up voice list

/* ---------- Start ---------- */
try { if (sessionStorage.getItem('pslLab.consent') === '1') { $('consent-check').checked = true; $('start-btn').disabled = false; } } catch { /* ignore */ }
renderStatic();
goTo(0);

// Offline support: register the service worker when the app is served over http(s).
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(e => console.warn('Offline mode unavailable:', e));
}
