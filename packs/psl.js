/*
 * PSL sign pack: Classroom greeting (5 signs).
 *
 * STATUS: DRAFT. These signs come from the first prototype and have NOT
 * been checked by a Deaf PSL user. Each sign has verified: false until a
 * reviewer confirms it against the PSL dictionary or the NISE compendium.
 * When a sign is checked, set verified: true and fill in reviewedBy and
 * reviewedOn. If the real PSL sign differs, update the guide text and
 * the "check" settings.
 *
 * Videos: put a short clip of a Deaf signer at the "video" path
 * (for example videos/psl/salam.mp4). Until then the app shows a
 * simple drawing and a "signer video needed" label.
 */
SignPacks.register({
  code: 'psl',
  name: { en: 'Pakistan Sign Language (PSL)', ur: 'پاکستانی اشاروں کی زبان (PSL)' },
  dictionaryUrl: 'https://psl.org.pk/dictionary',
  lessons: [
    {
      id: 'greeting',
      title: { en: 'Classroom greeting', ur: 'کلاس روم میں سلام دعا' },
      signs: [
        {
          id: 'salam',
          gloss: { en: 'Salam (Hello)', ur: 'سلام' },
          written: 'السلام علیکم',
          turn: { en: 'Turn 1 · Greeting: "Peace be upon you"', ur: 'باری 1 · سلام: "السلام علیکم"' },
          teacherPrompt: {
            en: 'Face the class and make eye contact. Raise an open palm and have students copy your handshape together.',
            ur: 'کلاس کی طرف رخ کریں اور آنکھوں سے رابطہ رکھیں۔ کھلی ہتھیلی اٹھائیں اور طلبہ سے مل کر یہی شکل بنوائیں۔'
          },
          guide: {
            en: 'Raise an open palm toward the person you are greeting. Keep your fingers straight and hold your hand still.',
            ur: 'جسے سلام کر رہے ہیں اس کی طرف کھلی ہتھیلی اٹھائیں۔ انگلیاں سیدھی اور ہاتھ ساکن رکھیں۔'
          },
          video: 'videos/psl/salam.mp4',
          illustration: 'palm',
          check: { detector: 'staticHold', shape: 'openPalm', still: true, holdMs: 1100 },
          verified: false, reviewedBy: null, reviewedOn: null,
          reviewNote: 'Open palm is also a general gesture. Confirm the PSL form.'
        },
        {
          id: 'aap',
          gloss: { en: 'Aap (You)', ur: 'آپ' },
          written: 'آپ',
          turn: { en: 'Turn 2 · Check-in: "How are you?"', ur: 'باری 2 · حال پوچھنا: "آپ کیسے ہیں؟"' },
          teacherPrompt: {
            en: 'Pair students facing each other. Model pointing toward a partner with a questioning face.',
            ur: 'طلبہ کو آمنے سامنے جوڑوں میں بٹھائیں۔ سوالیہ چہرے کے ساتھ ساتھی کی طرف اشارہ کر کے دکھائیں۔'
          },
          guide: {
            en: 'Point your index finger toward your partner. Keep your other fingers closed.',
            ur: 'شہادت کی انگلی سے ساتھی کی طرف اشارہ کریں۔ باقی انگلیاں بند رکھیں۔'
          },
          video: 'videos/psl/aap.mp4',
          illustration: 'point',
          check: { detector: 'staticHold', shape: 'point', holdMs: 1000 },
          verified: false, reviewedBy: null, reviewedOn: null,
          reviewNote: 'Check whether PSL adds a question expression or movement here.'
        },
        {
          id: 'acha',
          gloss: { en: 'Acha / Theek (Good / Fine)', ur: 'اچھا / ٹھیک' },
          written: 'اچھا / ٹھیک',
          turn: { en: 'Turn 3 · Reply: "I am fine"', ur: 'باری 3 · جواب: "میں ٹھیک ہوں"' },
          teacherPrompt: {
            en: 'Student B replies with a clear thumbs-up and a happy face.',
            ur: 'دوسرا طالب علم واضح انگوٹھے کے اشارے اور خوش چہرے کے ساتھ جواب دے۔'
          },
          guide: {
            en: 'Close your fingers into a fist and point your thumb straight up.',
            ur: 'انگلیاں بند کر کے مٹھی بنائیں اور انگوٹھا سیدھا اوپر کریں۔'
          },
          video: 'videos/psl/acha.mp4',
          illustration: 'thumb',
          check: { detector: 'staticHold', shape: 'thumbUp', holdMs: 1000 },
          verified: false, reviewedBy: null, reviewedOn: null,
          reviewNote: 'Thumbs-up is a hearing gesture. Confirm the PSL sign for good/fine.'
        },
        {
          id: 'shukriya',
          gloss: { en: 'Shukriya (Thank you)', ur: 'شکریہ' },
          written: 'شکریہ',
          turn: { en: 'Turn 4 · Thanks: "Thank you"', ur: 'باری 4 · شکریہ: "شکریہ"' },
          teacherPrompt: {
            en: 'Show the two parts slowly: flat fingers at the chin, then a smooth move forward and down.',
            ur: 'دونوں حصے آہستہ دکھائیں: سیدھی انگلیاں ٹھوڑی پر، پھر ہاتھ آرام سے آگے اور نیچے۔'
          },
          guide: {
            en: '1. Touch flat fingers to your chin. 2. Move your hand forward and slightly down.',
            ur: '1۔ سیدھی انگلیاں ٹھوڑی سے لگائیں۔ 2۔ ہاتھ آگے اور تھوڑا نیچے لائیں۔'
          },
          video: 'videos/psl/shukriya.mp4',
          illustration: 'sweep',
          check: { detector: 'chinSweep', chinRadius: 0.55, windowMs: 1800, minDown: 0.35, minGrow: 1.15 },
          verified: false, reviewedBy: null, reviewedOn: null,
          reviewNote: 'This movement matches ASL THANK-YOU. Confirm the PSL form.'
        },
        {
          id: 'khuda_hafiz',
          gloss: { en: 'Khuda Hafiz (Goodbye)', ur: 'خدا حافظ' },
          written: 'خدا حافظ',
          turn: { en: 'Turn 5 · Closing: "Goodbye"', ur: 'باری 5 · رخصت: "خدا حافظ"' },
          teacherPrompt: {
            en: 'Close the pair practice with an open-palm wave.',
            ur: 'جوڑوں کی مشق کھلی ہتھیلی ہلا کر ختم کروائیں۔'
          },
          guide: {
            en: 'Open your hand and wave it gently from side to side.',
            ur: 'ہاتھ کھولیں اور آرام سے دائیں بائیں ہلائیں۔'
          },
          video: 'videos/psl/khuda_hafiz.mp4',
          illustration: 'wave',
          check: { detector: 'wave', minReversals: 2, windowMs: 1600, minAmp: 0.3 },
          verified: false, reviewedBy: null, reviewedOn: null,
          reviewNote: 'A wave is also a hearing gesture. Confirm the PSL sign for goodbye.'
        }
      ]
    }
  ]
});
