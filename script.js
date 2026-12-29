const STORAGE_KEY = "grok_bot_settings_v1";

const faceScreen = document.getElementById("faceScreen");
const botFace = document.getElementById("botFace");
const fxLayer = document.getElementById("fxLayer");
const settingsPanel = document.getElementById("settingsPanel");
const closeBtn = document.getElementById("closeBtn");
const doneBtn = document.getElementById("doneBtn");
const emotionGrid = document.getElementById("emotionGrid");
const colorPalette = document.getElementById("colorPalette");
const customColor = document.getElementById("customColor");
const autoBlinkToggle = document.getElementById("autoBlinkToggle");
const autoLookToggle = document.getElementById("autoLookToggle");
const autoMoodToggle = document.getElementById("autoMoodToggle");
const soundToggle = document.getElementById("soundToggle");
const eyes = document.querySelectorAll(".eye");

const EMOTIONS = [
  "neutral", "happy", "love", "surprised", "angry",
  "sad", "sleepy", "wink", "thinking", "glitch"
];

const FX_MAP = {
  love: "♥",
  sleepy: "Zzz",
  thinking: "?",
  surprised: "!",
  angry: "💢"
};

let state = {
  emotion: "neutral",
  color: "#00f0ff",
  autoBlink: true,
  autoLook: true,
  autoMood: false,
  sound: true
};

// Carrega preferências salvas
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (saved && typeof saved === "object") {
    state = { ...state, ...saved };
  }
} catch (_) {}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

// Som simples via Web Audio (sem arquivos externos)
let audioCtx = null;
function playBeep(freq = 520, duration = 0.08, type = "sine") {
  if (!state.sound) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (_) {}
}

function applyEmotion(emotion, withSound = false) {
  state.emotion = EMOTIONS.includes(emotion) ? emotion : "neutral";
  EMOTIONS.forEach((e) => botFace.classList.remove("emotion-" + e));
  botFace.classList.add("emotion-" + state.emotion);
  fxLayer.textContent = FX_MAP[state.emotion] || "";

  document.querySelectorAll("#emotionGrid .chip").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.emotion === state.emotion);
  });

  if (withSound) {
    const pitch = { happy: 660, love: 780, surprised: 840, angry: 220, sad: 280, sleepy: 320, glitch: 480 }[state.emotion] || 520;
    playBeep(pitch, 0.09, state.emotion === "glitch" ? "square" : "sine");
  }
  saveState();
}

function applyColor(color, withSound = false) {
  state.color = color;
  document.documentElement.style.setProperty("--accent", color);
  customColor.value = color;

  document.querySelectorAll("#colorPalette .color-dot").forEach((dot) => {
    dot.classList.toggle("active", dot.dataset.color.toLowerCase() === color.toLowerCase());
  });

  if (withSound) playBeep(600, 0.06);
  saveState();
}

function syncToggles() {
  autoBlinkToggle.checked = state.autoBlink;
  autoLookToggle.checked = state.autoLook;
  autoMoodToggle.checked = state.autoMood;
  soundToggle.checked = state.sound;
}

// Abrir / fechar configurações
function openSettings() {
  settingsPanel.classList.remove("hidden");
  playBeep(540, 0.06);
}

function closeSettings() {
  settingsPanel.classList.add("hidden");
  playBeep(400, 0.06);
}

faceScreen.addEventListener("click", openSettings);
closeBtn.addEventListener("click", closeSettings);
doneBtn.addEventListener("click", closeSettings);
settingsPanel.addEventListener("click", (e) => {
  if (e.target === settingsPanel) closeSettings();
});

// Eventos dos controles
emotionGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-emotion]");
  if (btn) applyEmotion(btn.dataset.emotion, true);
});

colorPalette.addEventListener("click", (e) => {
  const dot = e.target.closest("[data-color]");
  if (dot) applyColor(dot.dataset.color, true);
});

customColor.addEventListener("input", (e) => {
  applyColor(e.target.value, false);
});

autoBlinkToggle.addEventListener("change", () => { state.autoBlink = autoBlinkToggle.checked; saveState(); });
autoLookToggle.addEventListener("change", () => {
  state.autoLook = autoLookToggle.checked;
  if (!state.autoLook) {
    document.documentElement.style.setProperty("--eye-x", "0px");
    document.documentElement.style.setProperty("--eye-y", "0px");
  }
  saveState();
});
autoMoodToggle.addEventListener("change", () => { state.autoMood = autoMoodToggle.checked; saveState(); });
soundToggle.addEventListener("change", () => { state.sound = soundToggle.checked; saveState(); });

// Animações automáticas
setInterval(() => {
  if (!state.autoBlink || state.emotion === "sleepy") return;
  eyes.forEach((eye) => eye.classList.add("blink"));
  setTimeout(() => eyes.forEach((eye) => eye.classList.remove("blink")), 130);
}, 3600);

setInterval(() => {
  if (!state.autoLook || state.emotion === "sleepy" || state.emotion === "thinking") return;
  const x = Math.round((Math.random() - 0.5) * 16);
  const y = Math.round((Math.random() - 0.5) * 10);
  document.documentElement.style.setProperty("--eye-x", `${x}px`);
  document.documentElement.style.setProperty("--eye-y", `${y}px`);
}, 2600);

setInterval(() => {
  if (!state.autoMood || !settingsPanel.classList.contains("hidden")) return;
  const next = EMOTIONS[Math.floor(Math.random() * EMOTIONS.length)];
  applyEmotion(next, false);
}, 8000);

// Inicializa
applyColor(state.color, false);
applyEmotion(state.emotion, false);
syncToggles();
