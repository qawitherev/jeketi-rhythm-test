# How the chart timing was made

## Short answer

The creator did **not** feed an audio file into an automatic beat/onset
transcriber and get finished JSON back. The public project includes a
**custom, browser-based Chart Editor & Recorder** where a person plays the
audio and taps the four lanes in real time (or draws/edits notes by hand),
then exports the result as `window.CHART_DATA = [...]`.

That tool was in the creator's GitHub repo from 17 Nov 2026 until it was
deleted on 25 Nov 2026. It is no longer served from the live game, but the last
version is recoverable from Git history and is saved in this workspace under
[`research/creator-tools/`](../research/creator-tools/).

## Evidence trail

- Repo: <https://github.com/bayunuratmaja13/jeketi-rhythm-test>
- The current files in that repo (`game.js`, `style.css`, `songs.js`) have the
  same SHA-256 hashes as the files served by the live v1.0 page, so this is a
  source snapshot of the same project, not a different game.
- Recorder's last public version: commit `42c3b2566cf8575c1ae612afc4045026ca84d337`
  — [`recorder.html`](../research/creator-tools/recorder.html),
  [`recorder.js`](../research/creator-tools/recorder.js).
- Removed by commit
  [`107c383358882acf2ce4787d0c729a42ae91d734`](https://github.com/bayunuratmaja13/jeketi-rhythm-test/commit/107c383358882acf2ce4787d0c729a42ae91d734)
  (`delete rec`, 25 Nov 2026), deleting both files (2,475 lines).
- File history: the recorder was present from the first commit
  (`99a6ef9`, 17 Nov 2026) and updated on 18 and 22 Nov 2026.
- The live host's old `/recorder.html` path now returns 404. Residual CSS rules
  for `#rec-btn`, `#download-chart`, `#new-recording`, etc. still exist in
  `style.css` around lines 1534–1597, showing where the old tool used to attach.

## What the tool did

The recovered page is titled **“Chart Editor — JKT48 Rhythm”** and says:
“Record a new chart, or open an existing one and fix it.” Its setup screen lets
you load an audio file, optionally load an existing chart, fill in song
metadata, then choose **OPEN EDITOR** or **START RECORDING**.

### 1. Live tap recording

- Recording is armed with **R**; its keys are **D F J K**, matching the game.
  Space records into a random free lane (useful for a quick tap take).
- With the default count-in enabled, playback starts after a **3-second
  countdown**.
- On keydown, the editor saves the current playback position; on keyup it saves
  the duration. Presses shorter than 150 ms become taps; longer ones become
  holds. A pause while not playing drops a tap at the playhead.
- The time comes from an `AudioBufferSourceNode` and a smoothed audio clock
  (`getOutputTimestamp()` when available), with the device's output latency
  subtracted. That makes the recorded time track what the creator hears, rather
  than a loosely polled HTML-audio `currentTime`.
- The recording has a configurable **Recording offset** (ms) to compensate if
  their taps consistently land late/early.

Key code: [`heardCtxTime()`](../research/creator-tools/recorder.js#L470-L486),
[`playTime()`](../research/creator-tools/recorder.js#L522-L532),
[`runCountdown()`](../research/creator-tools/recorder.js#L1092-L1120),
[`startPlayback()`](../research/creator-tools/recorder.js#L1128-L1164),
[`laneDown()`](../research/creator-tools/recorder.js#L1239-L1256),
[`laneUp()`](../research/creator-tools/recorder.js#L1258-L1266),
[`addRecorded()`](../research/creator-tools/recorder.js#L1223-L1237).

### 2. Manual editing

After recording, the editor is a vertical four-lane timeline with a waveform
and transport controls. The creator can:

- draw or drag notes, including drawing holds upward;
- edit the selected note's **Time (ms)**, **Lane**, and **Hold (ms)** exactly;
- move notes in time with **Shift timing** or nudge by 10 ms / 1 ms;
- use **Snap** against existing note starts/ends and the playhead (not against a
  BPM grid);
- mirror lanes, shuffle lanes, turn holds into taps, box-select, copy/paste,
  undo/redo;
- play at 0.25×/0.5×/0.75×/1×, zoom, enable hit sounds, and show the waveform.

The “Warnings” panel flags same-lane notes too close together, dense note
windows, and other editing problems. These are manual QA aids.

See the shortcuts panel in
[`recorder.html`](../research/creator-tools/recorder.html#L288-L303) and the
timing edits in
[`shiftTimes()` / `nudge()`](../research/creator-tools/recorder.js#L897-L925).

### 3. Export into the game

Export sorts all notes, rounds times/durations to integer milliseconds, merges
same-lane notes closer than 40 ms, drops the `id` used only inside the editor,
and writes:

```js
window.CHART_DATA = [
  {
    "time": 1755,
    "lane": 3
  },
  {
    "time": 2584,
    "lane": 1,
    "duration": 320
  }
];
```

The export screen then tells the creator to save it as `charts/<id>.js` and,
for a new song, add `music/<file>` and paste an auto-generated entry into
`songs.js`.

Code: [`cleanForExport()`](../research/creator-tools/recorder.js#L137-L166),
[`showExport()`](../research/creator-tools/recorder.js#L2013-L2042),
[`downloadChart()`](../research/creator-tools/recorder.js#L2044-L2056), and the
export steps in
[`recorder.html`](../research/creator-tools/recorder.html#L320-L357).

## Why this is not automatic audio-to-chart generation

- The recovered recorder contains **no BPM, tempo, onset-detection, FFT,
  autocorrelation, or beat-grid code**. Its only audio analysis is
  [`computePeaks()`](../research/creator-tools/recorder.js#L225-L246), which
  computes peak amplitude samples to draw the waveform.
- Snap targets are other notes' start/end times and the playhead, not musical
  beats: [`snapTime()`](../research/creator-tools/recorder.js#L430-L438) and
  [`buildSnapTargets()`](../research/creator-tools/recorder.js#L397-L406).
- `songs.js` has optional `bpm`/`beatOffset` hooks in the game for a pulsing
  effect, but **none of the 94 current song entries actually define them**.
- The chart timestamps are arbitrary integer milliseconds, not a rhythmic grid.
  Across all 59,081 notes, 20.2% are divisible by 5 and 10.0% by 10 (essentially
  what random milliseconds would produce). For example, Ayo Senyumlah begins
  1755, 2044, 2584, 2753, 2864, 3133, 3402, 3784 ms.
- The export code itself merges/clamps notes and preserves their captured
  millisecond times; it does not quantize them.

## Important limitation

The tool appearing in the repo and its design establish how timing was
captured and edited. We cannot prove that every millisecond of all 94 final
charts came from a single live recording session: charts were revised over many
commits, including 16 chart-touching commits after the public recorder was
deleted. The editor supports re-opening a chart and shifting/nudging notes, and
the exported files are plain text, so later corrections by hand are plausible.
But there is direct evidence for **manual tapping/manual editing**, not
automatic song-to-chart conversion.

## Can this help make an own version?

Yes. The recovered files are a ready reference for a chart-authoring workflow:
audio → manual tap capture → editing/cleanup → timestamped lane events. To use
the exact old tool, restore its deleted `recorder.html`/`recorder.js`, serve it
with the old game CSS and point the audio upload at a song file. A lighter
fork could instead use a DAW/audio editor's tap-to-MIDI or a tool such as
Rhythm Doctor's editor, then write the same `{time,lane,duration?}` array.
