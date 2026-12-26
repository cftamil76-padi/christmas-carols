CF Digital Songbook 8.2.5 + CF Worship 0.3.1 — QC candidate
Upload to the existing cftamil76-padi/christmas-carols repository, main branch.
Extract this ZIP first. Upload the four root files (index.html, app.js, v822.js, sw.js)
and all files inside the worship folder to the repository's worship/ folder.
Do NOT delete other repository files. Retain firebase-config.js, v822.css,
manifest.webmanifest, icons, church-logo.svg, songs.json, QR artwork and other
existing assets. Do not replace your Firebase rules for this update: it uses
the existing catalog, session, attendance and worshipPrototype data paths.
Both supplied Bible translations are included, with the owner's permission.
Worship: shared persistent service queue, Bible search in Tamil/English/Tanglish,
split long passages, Tamil-only references, shared presentation and automatic
master-song refresh, independently scoped song/Bible appearance settings,
stage and congregation aspect ratios, smaller header logo. Media backgrounds
use an HTTPS image or video URL. Bible data downloads on first Bible Presenter use.
The existing song/bible queue stays until Clear queue is selected.
Songbook: network-first service worker, automatic activation, versioned assets,
foreground session verification, retry authentication and connection repairs.
After GitHub Pages deployment, close and reopen the installed app, allow time
for the service worker to update, then verify version 8.2.5. If still stale,
open the site in the browser, use Repair & Reload, then launch the installed app.
QC: version labels, syntax checks, state and search regression tests passed.
Browser executable unavailable in build environment; real Firebase and Android
installed app, projection sizing and full-screen behaviour require device QC.
