/*
 * TEMPLATE for a new sign language pack (for example ASL, BSL, Indian SL).
 *
 * How to add a country:
 * 1. Copy this file to packs/<code>.js (for example packs/asl.js).
 * 2. Fill in the signs. Work with a Deaf signer of that language.
 * 3. Add one line to index.html next to the PSL line:
 *      <script src="packs/asl.js"></script>
 * 4. Add the new file to the FILES list in sw.js so it works offline.
 *
 * Available checks (see core.js for details):
 *   { detector: 'staticHold', shape: 'openPalm' | 'point' | 'thumbUp', still: true|false, holdMs: 1000 }
 *   { detector: 'wave', minReversals: 2, windowMs: 1600, minAmp: 0.3 }
 *   { detector: 'chinSweep', chinRadius: 0.55, windowMs: 1800, minDown: 0.35, minGrow: 1.15 }
 * New handshapes go in SHAPES inside core.js.
 *
 * Illustrations available while a video is missing: palm, point, thumb, sweep, wave.
 *
 * This file is NOT loaded by the app. Remove the comment markers below
 * in your copy so that register() runs.
 */

/*
SignPacks.register({
  code: 'asl',
  name: { en: 'American Sign Language (ASL)', ur: 'امریکی اشاروں کی زبان (ASL)' },
  dictionaryUrl: 'https://www.handspeak.com/',
  lessons: [
    {
      id: 'greeting',
      title: { en: 'Classroom greeting', ur: 'کلاس روم میں سلام دعا' },
      signs: [
        {
          id: 'hello',
          gloss: { en: 'Hello', ur: 'ہیلو' },
          written: 'Hello',
          turn: { en: 'Turn 1 · Greeting', ur: 'باری 1 · سلام' },
          teacherPrompt: { en: '...', ur: '...' },
          guide: { en: '...', ur: '...' },
          video: 'videos/asl/hello.mp4',
          illustration: 'palm',
          check: { detector: 'staticHold', shape: 'openPalm', still: true },
          verified: false, reviewedBy: null, reviewedOn: null,
          reviewNote: ''
        }
      ]
    }
  ]
});
*/
