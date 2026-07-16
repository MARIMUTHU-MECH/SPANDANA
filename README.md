# SPANDANA 2026 — Registration Website
### Department of Mechanical Engineering, RPS Institute of Technology (RPSIT)

A two-page, glassmorphism-styled event registration site with a blueprint /
engineering visual theme, animated backgrounds, a countdown timer, and a
multi-step registration flow with PDF receipt generation.

## Folder structure

```
spandana2026/
├── index.html          Page 1 — hero, countdown, 17 event cards, coordinator, footer
├── register.html       Page 2 — multi-step registration form + success screen
├── css/
│   └── style.css        All styling (design tokens at the top of the file)
├── js/
│   └── script.js         Shared UI behavior, event data, countdown, form logic
└── README.md
```

Everything runs as a static site — open `index.html` in a browser, or serve
the folder with any static host (Netlify, Vercel, GitHub Pages, or a simple
`npx serve`).

## Design notes

- **Palette**: dark navy (`#050b1a`) base, royal blue (`#2247e6` /
  `#3f66ff`) primary accent, gold (`#d9b25c`) highlight, silver
  (`#aab4c8`) secondary text.
- **Type**: Orbitron for display headings, Poppins for body copy, Space
  Mono for labels/spec-codes/timer digits (the "blueprint annotation" feel).
- **Background**: a CSS blueprint grid, slow-rotating gear SVGs, and a
  lightweight canvas particle field — no external campus photo is hot-linked,
  since I couldn't confirm a reliable, rights-clear direct image URL from
  the official RPSIT site. Swap in your own campus photo by replacing the
  `.bg-photo` gradient in `css/style.css` with
  `background-image: url('assets/campus.jpg');` plus a dark overlay gradient.
- Respects `prefers-reduced-motion`.

## Wiring up real email delivery

The form is fully functional client-side (validation, multi-step flow,
duplicate-prevention, PDF receipt) without any backend. To actually deliver
emails to **kmarimuthu1128@gmail.com** and **rpsitmech2023@gmail.com**, pick
one of the two options below.

### Option A — EmailJS (fastest, no server required)

1. Create a free account at [emailjs.com](https://www.emailjs.com).
2. Add an **Email Service** (Gmail works well) → copy the **Service ID**.
3. Create an **Email Template**. Add these variables to the template body:
   `{{registration_id}} {{full_name}} {{college_name}} {{department}}
   {{year}} {{contact}} {{email}} {{events}} {{team_name}}
   {{team_members}} {{comments}} {{file_name}}`. Set the template's "To
   Email" field to both addresses, comma-separated.
4. Copy your **Public Key** from Account → API Keys.
5. Open `js/script.js` and fill in the `EMAILJS_CONFIG` block near the top:
   ```js
   const EMAILJS_CONFIG = {
     PUBLIC_KEY: 'your_public_key',
     SERVICE_ID: 'your_service_id',
     TEMPLATE_ID: 'your_template_id',
     ENABLED: true
   };
   ```
6. Note: EmailJS's free tier does not attach large binary files by
   default. For actual file attachments, use `emailjs.sendForm()` with a
   real `<form>` reference, or route uploads through Option B.

### Option B — Node.js + Express + Nodemailer (recommended for file uploads)

A minimal backend for real attachment delivery and storage:

```js
// server.js
const express = require('express');
const multer = require('multer');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } });

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_APP_PASSWORD }
});

app.post('/api/register', upload.single('file'), async (req, res) => {
  try {
    const d = req.body;
    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to: 'kmarimuthu1128@gmail.com, rpsitmech2023@gmail.com',
      subject: `SPANDANA 2026 Registration — ${d.regId}`,
      html: `<h2>${d.fullName}</h2><p>Events: ${d.eventsSelected}</p>`,
      attachments: req.file ? [{ filename: req.file.originalname, content: req.file.buffer }] : []
    });
    res.json({ success: true, regId: d.regId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(process.env.PORT || 4000);
```

Then in `js/script.js`, replace the body of `submitRegistration()` with a
`fetch('/api/register', { method: 'POST', body: formData })` call using a
`FormData` object built from the form + selected file.

## Storing registrations (Firestore or MongoDB)

- **Firebase Firestore**: add the Firebase SDK, initialize with your
  project config, and inside `submitRegistration()` call
  `addDoc(collection(db, 'registrations'), { ...data, regId, createdAt: serverTimestamp() })`.
  Use `regId` (or the email) as a uniqueness check via a query before
  writing, in addition to the client-side `localStorage` check already in
  place, to prevent duplicates server-side.
- **MongoDB** (via the Node backend above): add a `registrations`
  collection with a unique index on `email`, and insert inside the
  `/api/register` route.

The current build already prevents duplicate submissions client-side
(matching on email, stored in `localStorage`) — the server-side checks
above make that authoritative once a backend is connected.

## Content you may want to personalize

- Event date / venue: `index.html` (`#countdown` section) and the
  `target` date inside `initCountdown()` in `js/script.js`.
- Coordinator name/role: search for "MARIMUTHU.K" in `index.html`.
- Department & college logos: the header/footer currently use an inline
  SVG gear mark as a placeholder — swap the `<svg class="brand-logo">`
  blocks for `<img>` tags pointing at your real logo files.
- Social links in the footer are placeholders (`href="#"`).
