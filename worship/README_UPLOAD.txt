CF Worship 0.3.2 — approved V3 desktop UI integration

This package contains ONLY the worship folder files. Extract the ZIP and upload every file to:
https://github.com/cftamil76-padi/christmas-carols/upload/main/worship
Do not upload these files to the repository root. Leave the Songbook 8.2.5 root files unchanged.
No change to the existing Firebase configuration or rules is required if the worshipPrototype
rules and the four leader accounts already work.

The existing desktop URL redirects to desktop.html with the exact approved V3 workspace.
Pulpit uses the existing mobile interface. Congregation and Stage open separately, each
subscribes to the same shared Firebase presentation and can be moved to a monitor and made full screen.
Bible data is included (user supplied Tamil BSI and NIV). Song data is read from the shared library.
The queue is shared and remains until Clear is pressed. Preview selection does not immediately
replace the live congregation; tap twice or use Present. Cue sets the upcoming slide.
The V3 settings preserve separate Bible/song and main/stage profiles.
Local image/video files are shared with same-browser output windows only while their originating
desktop page remains open; they are not uploaded to Firebase. Other appearance settings are shared.

QC: Node syntax checks, a simulated DOM and Firebase transaction/listener regression test covering
Bible search, Tamil-only/dual slides, queue persistence logic, cue, live display, pulpit updates,
next/previous state and screen modes. Real browser rendering, actual Firebase and physical
display positioning/fullscreen remain to be checked after deployment.
