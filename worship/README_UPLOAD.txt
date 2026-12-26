CF Worship 0.3.3 — service queue, pulpit accessibility and stage display

UPLOAD
Extract this ZIP and upload every extracted file to the existing worship/ folder:
https://github.com/cftamil76-padi/christmas-carols/upload/main/worship
Do not upload the ZIP itself or upload these files to the repository root.
Replace existing files of the same name; song-search.mjs is new.
Keep the Songbook root and Firebase configuration/rules unchanged.
After GitHub Pages deploys, open the presenter and pulpit again.

CHANGES
Desktop Song Presenter
- The permanent song list is replaced by a global library search dropdown above
  the full-height service queue. Select a result to preview; Add to queue is explicit.
- Ranked Tamil, English and Tanglish search with common spelling variants and typo
  tolerance (e.g. Adi/Athi/Aathi). Keyboard arrows, Enter and Escape work in results.
- Add song and Edit song remain accessible. Song cards show section numbers rather
  than repeating the title. The projection reference/title toggle stays independent.
- Existing Bible Presenter layout and persistent mixed service queue preserved.

Stage and appearance
- Current and upcoming stanzas use their content height, not fixed 70/30 regions.
- Stage settings expose Gap between stanzas, upcoming size and colour, alignments,
  offset and padding. Reset defaults uses a compact gap (12px at target resolution).
- Bottom padding defines a safe area; short top-aligned text stays at the top,
  while fitted/centred/bottom-aligned content respects the new boundary.
- Long current text takes priority over upcoming text. If insufficient room,
  the upcoming preview may show fewer lines or be hidden.
- Settings preview reflects the chosen slide and upcoming stanza; the same desktop
  renderer is used by preview and external stage output.

Pulpit controller
- Reading-size slider 18–72px, default 24px, for lyrics, scripture and service queue.
- Separate interface text size controls in Text settings with device-local memory.
  These settings never change projector text size.
- Double-tapping verse cards does not intentionally trigger browser page zoom;
  normal pinch zoom remains available.
- Built-in Bible: tap verse to select it; double-tap to present it directly with no
  service queue addition. Open a range for preview and sequential presentation
  or explicitly Add range to queue. From/To allows a single verse or up to 50 verses
  subject to presentation size limits. Search results can also be double-tapped.
- Full verse content, Tamil-only/English-only/dual language structured slides,
  synchronised with desktop and output using the existing shared state.
- In the reading panel, tap once cues the next stanza, double-tap presents it.
  Cueing does not add an item to the persistent service queue.
- Blank/logo output mode remains under explicit operator control.

QC
Node syntax checks passed for all modules. Automated search and shared-state checks
passed for Tamil/English/Tanglish song spellings, Bible range search, direct live
presentation without queuing, bilingual metadata, queue preservation and previous
live state remaining unchanged by queue operations. Real browser/tablet touch,
Firebase network behaviour and physical display sizing must be checked after
deployment. This update does not change the separate Songbook installed-app
connection repair logic.
