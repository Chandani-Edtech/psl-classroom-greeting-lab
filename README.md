# PSL Classroom Greeting Lab

A browser-based **5-sign Pakistan Sign Language (PSL)** practice MVP built for zero-installation classroom use on laptops, tablets, and Chromebooks.

- **Live Classroom App:** https://chandani-edtech.github.io/psl-classroom-greeting-lab/
- **Repository:** https://github.com/Chandani-Edtech/psl-classroom-greeting-lab

## 5-Sign Greeting Curriculum

The MVP focuses on five core greetings with **Teacher** and **Student** modes and English/Urdu support:

1. **Salam**
2. **Aap**
3. **Acha**
4. **Shukriya** (includes chin-proximity detection)
5. **Khuda Hafiz**

> **Pilot Status:** Current sign definitions are unverified drafts pending Deaf PSL reviewer sign-off, and hand tracking currently focuses on hand landmarks rather than facial expressions, mouth shape, or full-body movement.

## Classroom Privacy & Offline Support

- **Client-Side Webcam Processing:** Camera video and hand-landmark detection run locally in the user's browser—webcam video is not uploaded to a server.
- **Offline Caching (`sw.js`):** Requires an initial internet connection to load hand-tracking assets and cache app resources; once cached, `sw.js` supports offline or low-connectivity classroom sessions.

## How Teachers Can Use It in Class

1. Open **https://chandani-edtech.github.io/psl-classroom-greeting-lab/** in Chrome or Edge (no local server or software install required).
2. Tick the consent box and click **Start camera** (grant browser camera permission when prompted).
3. Use **Teacher mode** to walk through prompts, dialogue turns, reference clips, and **Mark as done** overrides when needed.
4. Switch to **Student mode** for independent practice with the try counter and 3-try guide prompt.
