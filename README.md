# PSL Classroom Greeting Lab (version 2)

A browser app for practising a five-sign Pakistan Sign Language (PSL) greeting. The camera checks each sign and gives feedback. It has a Teacher mode and a Student mode, and the interface works in English and Urdu.

**Status:** Prototype for the Ida Rieu Welfare Association (IRWA) pilot. The five signs are drafts and have **not** been checked by a Deaf PSL signer yet. The app shows this on every sign.

---

## 1. What is in this folder

| File | What it does |
|---|---|
| `index.html` | The page itself: layout and styles. |
| `app.js` | Camera, hand tracking, English/Urdu text, teacher and student modes. |
| `core.js` | The sign-checking engine. It decides whether a hand matches a sign. |
| `packs/psl.js` | The PSL signs: text in English and Urdu, teacher prompts, video paths, and how each sign is checked. |
| `packs/TEMPLATE.js` | A blank pattern for adding another sign language (ASL, BSL and others). |
| `videos/psl/` | Put signer videos here (see section 4). Empty for now. |
| `sw.js` | Saves the app on the device so it works offline after the first visit. |
| `manifest.webmanifest`, `icon.svg` | Let teachers add the app to a phone or tablet home screen. |

---

## 2. Putting it online

The camera only works on a **secure page**: an `https://` address, or `localhost` on the same computer.

### Option A: GitHub Pages (free, good for the pilot)
1. Create a free account at github.com.
2. Create a new public repository, for example `psl-lab`.
3. Choose **Add file > Upload files** and drag in everything from this folder. Keep the `packs` and `videos` folders.
4. Open **Settings > Pages**. Under "Branch", choose `main` and `/ (root)`, then **Save**.
5. After a minute, the app is live at `https://<your-username>.github.io/psl-lab/`.

### Option B: Test on one laptop (no hosting needed)
1. Install Python if the laptop does not have it.
2. Open a terminal in this folder and run: `python -m http.server 8000`
3. Open `http://localhost:8000` in Chrome or Edge.

Opening `index.html` by double-clicking it will **not** work, because the camera and offline mode need a web address.

### First visit and offline use
The first visit needs internet. It downloads about 10 MB (the hand tracker and its model). After that, the app is saved on that device and later lessons work with weak or no internet. Do the first visit on school Wi-Fi before class.

---

## 3. Using it in class

1. A teacher or parent ticks the consent box and presses **Start camera**.
2. **Teacher mode** shows the teacher prompt and the conversation turn for each sign. The teacher can press **Mark as done** if the camera misses a correct sign. The teacher's judgment always wins.
3. **Student mode** hides the prompts and shows a count of tries. After three tries, it suggests watching the guide again.
4. **Signing hand** lets left-handed students choose their left hand.
5. **Listen** reads the instructions aloud for hearing teachers and parents. Urdu needs an Urdu voice on the device. On Android, check **Settings > Text-to-speech**.
6. **Stop camera** turns the camera off at any time.

---

## 4. Adding signer videos

Record a Deaf PSL signer doing each sign: 2 to 4 seconds, plain background, upper body in frame, MP4 format. Name the files to match `packs/psl.js`:

- `videos/psl/salam.mp4`
- `videos/psl/aap.mp4`
- `videos/psl/acha.mp4`
- `videos/psl/shukriya.mp4`
- `videos/psl/khuda_hafiz.mp4`

Upload them to the same place as the app. The app shows each video automatically and hides the drawing. To preview a clip before uploading, use **Preview a signer video from this device** in the app. Get written permission from the signer before using their video.

If you use videos from the PSL dictionary or the NISE compendium, ask the owner for permission first.

---

## 5. Checking the signs (for the Deaf reviewer)

For each sign in `packs/psl.js`:

1. Is this the correct PSL sign for the word? If not, describe or record the correct one.
2. Is the guide text correct in English and Urdu?
3. Are facial expressions or mouth movements part of the sign? (The app does not check these yet.)
4. When the sign is confirmed, change `verified: false` to `verified: true` and fill in `reviewedBy` and `reviewedOn`. The badge in the app then turns green.

If a real PSL sign uses a handshape or movement the app cannot check yet, set the teacher to use **Mark as done** for that sign. A developer can then add a new check in `core.js`.

---

## 6. Field-test checklist for the IRWA team

- **Handedness:** Hold up only your right hand. The line under the camera should say "Detected: right hand". If it says "left", open `core.js` and change `HANDEDNESS_SWAPPED = true` to `false`.
- **Too strict or too loose:** Note which signs fail when done correctly, or pass when done wrong. The numbers to adjust are in `T` at the top of `core.js` (finger angles) and in each sign's `check` in `packs/psl.js`.
- **Speed:** Note the phone or laptop model, and whether the hand outline lags behind the hand.
- **Lighting:** Test with a window behind the student and with one in front.
- **Urdu text:** Ask a native reader to check all Urdu wording.

---

## 7. Privacy

- Camera video is processed inside the browser on the device. Nothing is recorded, saved or sent anywhere.
- The app stores only three settings on the device: interface language, mode and signing hand.
- The hand tracker and models are downloaded from `cdn.jsdelivr.net` and `storage.googleapis.com` on the first visit. Those sites see the device's internet address, as with any website.
- Follow your school's consent process for using cameras with students.

---

## 8. Known limits

- The five signs are unverified drafts.
- The app checks the hand only. It does not check facial expression, mouth shape or body movement, which are part of many signs.
- Hand-written checks work for a small set of signs. Reaching around 50 signs will need a small model trained on recordings of real signers.
- Built and tested on synthetic hand data. It has not yet been tested with a live camera.

## Technical notes

- Hand tracking: MediaPipe Hand Landmarker (`@mediapipe/tasks-vision` 0.10.14), two hands, VIDEO mode, GPU with CPU fallback.
- Face finding: MediaPipe Face Detector (BlazeFace short range), loaded only for signs that need the chin.
- Finger states use joint angles on 3D world landmarks, so a finger pointing at the camera still counts as straight.
- Movement signs use a short memory of the fingertip path: wave = side-to-side direction changes; Shukriya = chin contact, then movement down or toward the camera.
