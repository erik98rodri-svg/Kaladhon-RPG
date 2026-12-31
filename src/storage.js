var le = `kaladhon`,
  ue = `saves`,
  de = {};
function et(e, t = 1, n = de) {
  let r = e.schema;
  if (typeof r != `number`)
    throw Error(`El archivo no indica versión de guardado.`);
  if (r > t) throw Error(`La partida es de una versión más nueva del juego.`);
  for (; r < t; ) {
    let t = n[r];
    if (!t) throw Error(`No hay migración desde la versión ${r}.`);
    (e = t(e)), (r = e.schema);
  }
  return e;
}
var tt = (e) => typeof e == `object` && !!e && !Array.isArray(e),
  nt = (e, t = 0, n = 1e9) =>
    typeof e == `number` && Number.isFinite(e) && e >= t && e <= n,
  rt = (e) => Array.isArray(e) && e.every((e) => typeof e == `string`);
function it(e) {
  if (!tt(e)) throw Error(`El archivo no contiene una partida.`);
  let t = et(e),
    n = (e) => {
      throw Error(`Partida no válida: ${e}.`);
    };
  (typeof t.mapId !== "string" || !Object.hasOwn(l, t.mapId)) &&
    n(`mapa desconocido`),
    (nt(t.x, 0, 4096) && nt(t.y, 0, 4096)) || n(`posición`),
    ((l[t.mapId].quarter || l[t.mapId].room || ["map_gaviota","map_real","map_myred"].includes(t.mapId)) && z(t.x,t.y,(x,y) => c(l[t.mapId],x,y))) && n("posición interior"),
    t.quest in T.stages || n(`estado de misión`),
    (!Array.isArray(t.party) || t.party.length < 1 || t.party.length > 4) &&
      n(`grupo`);
  for (let e of t.party) {
    (tt(e) &&
      Object.hasOwn(f, e.id) &&
      nt(e.level, 1, 10) &&
      nt(e.xp) &&
      nt(e.hp) &&
      nt(e.mp) &&
      tt(e.equipment)) ||
      n(`personaje`);
    for (let [t, r] of Object.entries(e.equipment))
      ([`weapon`, `armor`, `acc1`, `acc2`].includes(t) &&
        typeof r === "string" && Object.hasOwn(h, r) && oe(r).includes(t)) ||
        n(`equipo`);
  }
  t.party[0].id !== `roghan` && n(`falta el protagonista`),
    (!tt(t.inventory) ||
      Object.entries(t.inventory).some(
        ([e, t]) => !Object.hasOwn(h, e) || !Number.isInteger(t) || !nt(t, 1, 9),
      )) &&
      n(`inventario`),
    (Number.isInteger(t.coins) && nt(t.coins)) || n(`monedas`),
    (rt(t.flags) && rt(t.defeated) && rt(t.opened)) || n(`progreso`),
    t.mapId==="map_real" && !roadOpen(t) && z(t.x,t.y,x=>x>=48) && n("puente cerrado"),
    (!rt(t.codex) || t.codex.some((e) => !Object.hasOwn(S, e))) && n(`códice`),
    (!tt(t.bestiary) ||
      Object.entries(t.bestiary).some(
        ([e, t]) =>
          !Object.hasOwn(p, e) || !tt(t) || !nt(t.seen) || !nt(t.defeated),
      )) &&
      n(`bestiario`),
    (!tt(t.discovered) || Object.values(t.discovered).some((e) => !rt(e))) &&
      n(`mapa descubierto`),
    (tt(t.settings) && tt(t.settings.keys)) || n(`ajustes`);
  let r = I();
  return (
    (t.settings = {
      ...r,
      ...t.settings,
      keys: { ...r.keys, ...t.settings.keys },
    }),
    nt(t.playSeconds) || n(`tiempo de juego`),
    t
  );
}
function at(e) {
  let t;
  try {
    t = JSON.parse(e);
  } catch {
    throw Error(`El archivo no es un JSON válido.`);
  }
  if (!tt(t) || t.game !== `kaladhon`)
    throw Error(`El archivo no es una partida de Kaladhon.`);
  return it(t.state);
}
async function ot(e, t, n) {
  let r = await (function (e) {
    return new Promise((t, n) => {
      let r = e.open(le, 1);
      (r.onupgradeneeded = () => r.result.createObjectStore(ue)),
        (r.onsuccess = () => t(r.result)),
        (r.onerror = () => n(r.error));
    });
  })(e);
  try {
    return await new Promise((e, i) => {
      let a = r.transaction(ue, t),
        o = n(a.objectStore(ue));
      (a.oncomplete = () => e(o.result)),
        (a.onerror = a.onabort = () => i(a.error));
    });
  } finally {
    r.close();
  }
}
async function st(e, t, n = indexedDB) {
  (t.savedAt = new Date().toISOString()),
    await ot(n, `readwrite`, (n) => n.put(structuredClone(t), e));
}
async function ct(e, t = indexedDB) {
  let n = await ot(t, `readonly`, (t) => t.get(e));
  return n === void 0 ? null : it(n);
}
