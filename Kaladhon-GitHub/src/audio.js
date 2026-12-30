const fxSources = {
    coins: "@@assets/coins.wav@@",
    magic: "@@assets/magic.wav@@",
    heal: "@@assets/heal.wav@@",
    chest: "@@assets/chest.wav@@",
    impact: "@@assets/impact.wav@@",
  },
  fxBuffers = {};
let fxContext,
  fxBus,
  fxLevel = 0.48;
try {
  const v = localStorage.getItem("kaladhon.fx");
  if (v !== null && Number.isFinite(+v)) fxLevel = Math.min(1, Math.max(0, +v));
} catch {}
function fxReady() {
  try {
    if (!fxContext) {
      fxContext = new AudioContext();
      fxBus = fxContext.createGain();
      fxBus.connect(fxContext.destination);
      fxBus.gain.value = fxLevel;
      for (const [id, url] of Object.entries(fxSources)) {
        const raw = Uint8Array.from(atob(url.split(",")[1]), (x) =>
          x.charCodeAt(0),
        );
        fxBuffers[id] = fxContext.decodeAudioData(raw.buffer).catch(() => null);
      }
    }
    if (fxContext.state === "suspended") fxContext.resume().catch(() => {});
  } catch {}
}
for (const ev of ["pointerdown", "keydown"])
  window.addEventListener(ev, fxReady, { capture: true });
async function soundFx(id) {
  if (!fxLevel || !fxContext) return;
  const sample = await fxBuffers[id];
  if (!sample || fxContext.state !== "running") return;
  const src = fxContext.createBufferSource();
  src.buffer = sample;
  src.connect(fxBus);
  src.start();
}
function soundOptions() {
  const label = K("span", {}),
    slider = K("input", {
      type: "range",
      min: "0",
      max: "100",
      value: Math.round(fxLevel * 100),
      "aria-label": "Volumen de efectos",
    });
  const toggle = q("", () => set(fxLevel ? 0 : 50));
  function set(value) {
    fxLevel = value / 100;
    slider.value = value;
    fxReady();
    if (fxBus) fxBus.gain.setTargetAtTime(fxLevel, fxContext.currentTime, 0.01);
    try {
      localStorage.setItem("kaladhon.fx", String(fxLevel));
    } catch {}
    refresh();
  }
  function refresh() {
    label.textContent = "Efectos · " + Math.round(fxLevel * 100) + " %";
    toggle.textContent = fxLevel ? "Silenciar" : "Activar";
  }
  slider.oninput = () => set(+slider.value);
  slider.onchange = () => soundFx("coins");
  refresh();
  return panelBox(
    "row",
    label,
    slider,
    toggle,
    q("Probar sonido", () => soundFx("coins")),
  );
}

