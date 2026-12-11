# MAANAF finishing update

- [x] Connect requested MAANAF recording and exclusive portrait; prevent Clara fallback
- [x] Give every voice a distinct avatar and update welcome transcript and coach playback
- [x] Connect six complete multi-speaker stories with paced playback and paragraph Turjun
- [x] Add a searchable world-language picker with cached live translations alongside Somali
- [x] Verify A1–C2 mastery, offline shell and friend sharing remain intact
- [x] Verify Free Talk credit errors, focused tests and browser checks; save changes
- [ ] Verify a live successful Free Talk reply — blocked by exhausted AI credits

- [x] Assign distinct device voices without Clara substitution; keep MAANAF recording-only
- [x] Verify final playback, offline guards/cache settings and save project history

Verification: 51 tests passed; mobile voice previews use four distinct simulated device voices; actual MAANAF audio loads; story pauses and speaker changes pass; cached Somali/French paragraph translations pass offline; published Read page reloads offline. Latest harness build passes. Updated offline configuration requires publication to replace the currently published worker.

- [x] MAANAF joins conversations: recorded welcome first, then replies and lesson text in its own device voice (never Clara's)
- [ ] Live Free Talk reply, sentence check and new translations still unverified — AI credits are exhausted (clear notice shown)
