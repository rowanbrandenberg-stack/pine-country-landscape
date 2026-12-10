/*
  Happy holidays greeting and an opt in holiday music button.
  Shows until PCL_HOLIDAY_UNTIL (America/Phoenix date), then hides itself.
  Music: Jingle Bells (James Lord Pierpont, 1857, public domain melody), synthesized in the browser
  with Web Audio. Nothing plays until the visitor taps the button; it loops until tapped again.
*/
(function () {
  "use strict";
  var UNTIL = "2027-01-01";
  var today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Phoenix" });
  var els = document.querySelectorAll("[data-holiday]");
  if (today >= UNTIL) { els.forEach(function (el) { el.remove(); }); return; }
  els.forEach(function (el) { el.hidden = false; });

  var btn = document.querySelector("[data-holiday-music]");
  if (!btn || !(window.AudioContext || window.webkitAudioContext)) { if (btn) btn.remove(); return; }

  // Note numbers are semitones from C4. Beats at 168 bpm.
  var E = 4, F = 5, G = 7, D = 2, C = 0, A = 9, C5 = 12;
  var tune = [
    [E,1],[E,1],[E,2], [E,1],[E,1],[E,2], [E,1],[G,1],[C,1.5],[D,.5], [E,4],
    [F,1],[F,1],[F,1.5],[F,.5], [F,1],[E,1],[E,1],[E,.5],[E,.5], [E,1],[D,1],[D,1],[E,1], [D,2],[G,2],
    [E,1],[E,1],[E,2], [E,1],[E,1],[E,2], [E,1],[G,1],[C,1.5],[D,.5], [E,4],
    [F,1],[F,1],[F,1.5],[F,.5], [F,1],[E,1],[E,1],[E,.5],[E,.5], [G,1],[G,1],[F,1],[D,1], [C,4]
  ];
  var bass = [[C,8],[C,8],[F,8],[G,8],[C,8],[C,8],[F,8],[G,4],[C,4]];
  var beat = 60 / 168, ctx = null, master = null, timer = null, playing = false, nextStart = 0;
  var loopBeats = tune.reduce(function (s, n) { return s + n[1]; }, 0);
  var hz = function (n, oct) { return 261.63 * Math.pow(2, (n + 12 * (oct || 0)) / 12); };

  function bell(t, f, dur, vol) {
    [[1, 1], [2.76, .35], [5.4, .12]].forEach(function (h) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = f * h[0];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * h[1], t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.35, dur * 1.6));
      o.connect(g); g.connect(master); o.start(t); o.stop(t + Math.max(0.4, dur * 1.7));
    });
  }
  function soft(t, f, dur, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
  }
  function jingle(t) {
    var len = 0.06, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    var s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; hp.type = "highpass"; hp.frequency.value = 6000; g.gain.value = 0.18;
    s.connect(hp); hp.connect(g); g.connect(master); s.start(t);
  }
  function schedule(start) {
    var t = start;
    tune.forEach(function (n) { bell(t, hz(n[0], 1), n[1] * beat, 0.16); t += n[1] * beat; });
    var tb = start;
    bass.forEach(function (n) {
      for (var k = 0; k < n[1]; k += 2) soft(tb + k * beat, hz(n[0], -1), beat * 1.8, 0.07);
      tb += n[1] * beat;
    });
    for (var b = 0; b < loopBeats; b++) jingle(start + b * beat);
  }
  function tick() {
    if (!playing) return;
    while (nextStart < ctx.currentTime + 1.5) { schedule(nextStart); nextStart += loopBeats * beat + beat * 2; }
    timer = setTimeout(tick, 500);
  }
  function setLabel() {
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
    btn.querySelector("[data-holiday-label]").textContent = playing ? "Pause holiday music" : "Play holiday music";
  }
  btn.addEventListener("click", function () {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination); }
    if (playing) {
      playing = false; clearTimeout(timer);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      setTimeout(function () { ctx.suspend(); }, 400);
    } else {
      ctx.resume().then(function () {
        master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0.7, ctx.currentTime);
        playing = true; nextStart = ctx.currentTime + 0.1; tick(); setLabel();
      });
    }
    setLabel();
    if (window.gtag) try { window.gtag("event", "holiday_music", { on: playing }); } catch (x) {}
  });
  setLabel();
})();
