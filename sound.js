// Geräusche für alle Spiele. Alles wird im Browser erzeugt, es gibt keine Tondateien.
// Aufruf: playSound("bottle"). Der Schalter merkt sich die Wahl für alle Spiele.
const playSound = (() => {
  const STORAGE_KEY = "flaschensammler-ton";
  const VOLUME = 0.5;
  const LABELS = { on: ["🔊", " Ton an"], off: ["🔇", " Ton aus"] };

  let context = null;
  let master = null;
  let noiseBuffer = null;
  let muted = false;
  // Im privaten Modus kann der Speicher gesperrt sein, dann gilt die Wahl nur für diese Seite.
  try { muted = localStorage.getItem(STORAGE_KEY) === "aus"; } catch {}

  // Browser erlauben Ton erst nach einer Eingabe.
  function unlock() {
    if (muted) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!context) {
      context = new Context();
      master = context.createGain();
      master.gain.value = VOLUME;
      // Fängt Spitzen ab, wenn vieles gleichzeitig klingt
      master.connect(context.createDynamicsCompressor()).connect(context.destination);
      noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (context.state !== "running") context.resume().catch(() => {});
  }
  for (const type of ["pointerdown", "pointerup", "keydown", "click"]) window.addEventListener(type, unlock, true);

  // ---------- Bausteine ----------
  // at: Beginn in s ab jetzt, time: Dauer in s, attack: Einschwingen in s
  function envelope({ at = 0, time, volume, attack = 0.004 }) {
    const start = context.currentTime + at;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + time);
    gain.connect(master);
    return { gain, start, end: start + time };
  }

  function tone({ from, to = from, type = "sine", ...rest }) {
    const { gain, start, end } = envelope(rest);
    const source = context.createOscillator();
    source.type = type;
    source.frequency.setValueAtTime(from, start);
    source.frequency.exponentialRampToValueAtTime(to, end);
    source.connect(gain);
    source.start(start);
    source.stop(end);
  }

  function noise({ from, to = from, filter = "bandpass", q = 1, ...rest }) {
    const { gain, start, end } = envelope(rest);
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;
    const shape = context.createBiquadFilter();
    shape.type = filter;
    shape.Q.value = q;
    shape.frequency.setValueAtTime(from, start);
    shape.frequency.exponentialRampToValueAtTime(to, end);
    source.connect(shape).connect(gain);
    source.start(start, Math.random() * 0.9);
    source.stop(end);
  }

  const vary = (amount) => 1 + (Math.random() * 2 - 1) * amount;

  function clink(at = 0, volume = 0.2) {
    const pitch = 2100 * vary(0.12);
    tone({ at, from: pitch, time: 0.28, volume });
    tone({ at, from: pitch * 1.53, time: 0.18, volume: volume * 0.6 });
    tone({ at, from: pitch * 2.42, time: 0.09, volume: volume * 0.4 });
  }

  function thud(at = 0, volume = 0.6) {
    tone({ at, from: 170 * vary(0.08), to: 55, time: 0.13, volume });
    noise({ at, from: 700, filter: "lowpass", time: 0.06, volume: volume * 0.7 });
  }

  // Ein „Wau“: rauer Ton, der kurz steigt und dann abfällt, durch einen Filter wie ein Maul
  function woof(at, pitch) {
    const { gain, start, end } = envelope({ at, time: 0.2, volume: 0.9, attack: 0.015 });
    const mouth = context.createBiquadFilter();
    mouth.type = "bandpass";
    mouth.Q.value = 1.4;
    mouth.frequency.setValueAtTime(600, start);
    mouth.frequency.linearRampToValueAtTime(1250, start + 0.05);
    mouth.frequency.linearRampToValueAtTime(500, end);
    mouth.connect(gain);
    for (const detune of [1, 1.03]) {
      const voice = context.createOscillator();
      voice.type = "sawtooth";
      voice.frequency.setValueAtTime(pitch * detune, start);
      voice.frequency.linearRampToValueAtTime(pitch * 1.7 * detune, start + 0.045);
      voice.frequency.exponentialRampToValueAtTime(pitch * 0.6 * detune, end);
      voice.connect(mouth);
      voice.start(start);
      voice.stop(end);
    }
    noise({ at, from: 1100, time: 0.13, volume: 0.3, attack: 0.015 });
  }

  function melody(notes, step, { type = "triangle", time = 0.3, volume = 0.22 } = {}) {
    notes.forEach((from, i) => tone({ at: i * step, from, type, time, volume }));
  }

  // ---------- Geräusche ----------
  const SOUNDS = {
    // Flaschen
    bottle: () => clink(),
    search: () => { for (const at of [0, 0.09, 0.2]) noise({ at, from: 2600 * vary(0.4), q: 0.8, time: 0.1, volume: 0.2, attack: 0.02 }); },
    empty: () => thud(0, 0.35),
    // count Flaschen fallen nacheinander hinein
    deposit: (count = 1) => {
      for (let i = 0; i < Math.min(count, 14); i++) {
        const at = i * 0.07;
        thud(at, 0.3);
        clink(at + 0.02, 0.09);
      }
    },
    coin: () => { tone({ from: 988, type: "square", time: 0.08, volume: 0.07 }); tone({ at: 0.08, from: 1319, type: "square", time: 0.35, volume: 0.07 }); },
    // Leute und Tiere
    bark: () => { const pitch = 190 * vary(0.08); woof(0, pitch); woof(0.27, pitch * 1.08); },
    smallBark: () => { const pitch = 330 * vary(0.08); for (const at of [0, 0.2, 0.4]) woof(at, pitch); },
    whistle: () => { for (const at of [0, 0.18]) for (const from of [2350, 2480]) tone({ at, from, to: from * 1.04, type: "triangle", time: at ? 0.4 : 0.14, volume: 0.09, attack: 0.02 }); },
    hey: () => melody([520, 390], 0.12, { time: 0.16 }),
    applause: () => { for (let i = 0; i < 70; i++) noise({ at: Math.random() * 1.8, from: 1500 * vary(0.35), time: 0.04, volume: 0.05 + Math.random() * 0.1 }); },
    // Büro und Amt
    stamp: () => thud(),
    paper: () => noise({ from: 2500, to: 5500, q: 0.7, time: 0.16, volume: 0.12, attack: 0.05 }),
    chair: () => tone({ from: 210, to: 320, type: "sawtooth", time: 0.16, volume: 0.05, attack: 0.04 }),
    shutter: () => { for (let i = 0; i < 6; i++) noise({ at: i * 0.045, from: 1300, time: 0.04, volume: 0.13 }); thud(0.28, 0.4); },
    // Bewegung
    jump: () => tone({ from: 260, to: 560, time: 0.14, volume: 0.16 }),
    crash: () => { thud(0, 0.7); noise({ from: 900, to: 300, time: 0.22, volume: 0.35 }); },
    rise: () => tone({ from: 300, to: 1100, time: 0.6, volume: 0.15, attack: 0.05 }),
    pop: () => { noise({ from: 1800, filter: "lowpass", time: 0.07, volume: 0.9, attack: 0.001 }); tone({ from: 700, to: 90, time: 0.1, volume: 0.4 }); },
    horn: () => { for (const at of [0, 0.22]) for (const from of [370, 466]) tone({ at, from, type: "sawtooth", time: 0.17, volume: 0.07, attack: 0.02 }); },
    sweep: () => { for (const at of [0, 0.32]) noise({ at, from: 1800, to: 4200, q: 0.6, time: 0.28, volume: 0.16, attack: 0.1 }); },
    // Galerie
    tap: () => thud(0, 0.25),
    hammer: () => { for (const at of [0, 0.14]) { thud(at, 0.4); tone({ at, from: 1500, time: 0.05, volume: 0.1 }); } },
    gavel: () => { thud(0, 0.7); tone({ from: 850, to: 600, type: "triangle", time: 0.08, volume: 0.3 }); },
    // Ausgang
    wrong: () => melody([196, 156], 0.13, { type: "square", time: 0.15, volume: 0.07 }),
    chime: () => melody([784, 1047], 0.13, { type: "sine", time: 0.5 }),
    bell: () => { for (const [from, volume] of [[660, 0.25], [1322, 0.12], [1980, 0.06]]) tone({ from, time: 1.1, volume }); },
    won: () => melody([523, 659, 784, 1047], 0.13, { time: 0.4 }),
    lost: () => melody([392, 349, 311, 262], 0.19, { time: 0.4 }),
  };

  // ---------- Schalter ----------
  const button = document.createElement("button");
  button.id = "sound";
  button.type = "button";
  button.title = "Taste M";

  function showState() {
    const [icon, text] = muted ? LABELS.off : LABELS.on;
    const symbol = document.createElement("span"); // am Handy im Querformat bleibt nur das Symbol
    symbol.textContent = icon;
    button.replaceChildren(symbol, text);
  }

  function toggle() {
    muted = !muted;
    try { localStorage.setItem(STORAGE_KEY, muted ? "aus" : "an"); } catch {}
    if (muted) context?.suspend().catch(() => {}); // bricht auch Laufendes ab
    else unlock();
    showState();
  }

  button.addEventListener("click", (e) => {
    toggle();
    // Nach einem Mausklick gehört die Leertaste wieder dem Spiel.
    if (e.detail) button.blur();
  });
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyM" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) toggle();
  });

  const back = document.getElementById("back");
  const below = document.createElement("div");
  below.id = "below";
  back.replaceWith(below);
  below.append(back, button);
  showState();

  return (name, ...values) => {
    if (muted || context?.state !== "running") return;
    SOUNDS[name](...values);
  };
})();
