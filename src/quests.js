const jobDefs = {
  fruit: {
    npc: "Mercader",
    title: "Higos para el viaje",
    where: "al este de la plaza",
    goal: "Recoge higos del árbol a la izquierda de la hoguera de Arthanys.",
    reward: 15,
  },
  patrol: {
    npc: "Guardia",
    title: "Camino despejado",
    where: "junto a la puerta sur de Arthanys",
    goal: "Despeja dos encuentros en el camino a Myred o en el bosque.",
    reward: 30,
  },
};
function jobProgress(st, id) {
  const job = jobDefs[id],
    n =
      id === "fruit"
        ? +st.flags.includes("fig_pick")
        : new Set(st.defeated.filter((x) => /^(enc_(1|2|3|4|boss)|wild_(pack|boar|scout))$/.test(x)))
            .size;
  const total = id === "fruit" ? 1 : 2;
  const ready = n >= total,
    done = st.flags.includes(id + "_paid"),
    active = st.flags.includes(id + "_taken");
  const text = done
    ? "Completado · " + job.reward + " monedas cobradas"
    : !active
      ? "Habla con el " + job.npc.toLowerCase() + " " + job.where + "."
      : ready
        ? "Vuelve al " +
          job.npc.toLowerCase() +
          " " +
          job.where +
          " para cobrar."
        : job.goal;
  return {
    ready,
    done,
    active,
    text,
    count: Math.min(n, total) + " / " + total,
  };
}
function jobLabel(st, id) {
  const x = jobProgress(st, id);
  return (
    (x.done
      ? "Completado"
      : !x.active
        ? "Encargo"
        : x.ready
          ? "Cobrar"
          : "En curso") +
    " · " +
    jobDefs[id].title
  );
}
function jobList(st) {
  const entries=[];
  for(const [title,stage,steps] of [
    ["Un respiro para la ronda",gardenStage(st),gardenSteps],
    ["La gaviota de latón",compassStage(st),compassSteps],
    ["Harina para mañana",millStage(st),millSteps],
    ["Agua para la huerta",farmStage(st),farmSteps],
    ["La cuenta de la sal",saltStage(st),saltSteps],
    ["El primer viaje de Taren",boatStage(st),boatSteps]
  ]){
    if(stage>0)entries.push(panelBox("detail",partTitle((stage===3?"✓ ":"")+title),K("p",{},steps[stage])));
  }
  for(const [id,job] of Object.entries(jobDefs)){
    const progress=jobProgress(st,id);
    if(!progress.active && !progress.done)continue;
    entries.push(panelBox("detail",partTitle(jobLabel(st,id)),K("p",{},progress.text),
      !progress.done && K("small",{},progress.count+" · "+job.reward+" monedas")));
  }
  return panelBox("jobs",partTitle("Encargos opcionales"),
    ...entries, !entries.length && K("p",{},"Todavía no has aceptado ningún encargo."));
}
async function offerJob(game, id) {
  const st = game.state,
    job = jobDefs[id],
    x = jobProgress(st, id);
  if (x.done) {
    Z(job.title + " · Ya has recibido la recompensa.");
    return;
  }
  if (!x.active) {
    if (
      !(await ee(
        job.title +
          " — " +
          job.goal +
          " Recompensa de " +
          job.reward +
          " monedas.",
        "Aceptar encargo",
        "Ahora no",
      ))
    )
      return;
    st.flags.push(id + "_taken");
    await game.autosave();
    if (!x.ready) {
      Z("Encargo anotado en Misión · " + job.title);
      return;
    }
  }
  if (!x.ready) {
    Z(x.text + " " + x.count);
    return;
  }
  if (
    (await ee(
      job.title + " · Objetivo cumplido. ¿Recoger la recompensa?",
      "Cobrar " + job.reward + " monedas",
      "Más tarde",
    )) &&
    !st.flags.includes(id + "_paid")
  ) {
    st.flags.push(id + "_paid");
    st.coins += job.reward;
    soundFx("coins");
    await game.autosave();
    Z("Encargo completado · +" + job.reward + " monedas");
  }
}
async function pickFruit(game) {
  const st = game.state;
  if (st.flags.includes("fig_pick"))
    return Z("Ya recogiste los higos de este árbol.");
  if (!st.flags.includes("fruit_taken"))
    return Z("Higuera de la plaza · El mercader de la derecha busca fruta.");
  st.flags.push("fig_pick");
  game.world.setFrame("plaza_fig", 1);
  soundFx("chest");
  await game.autosave();
  Z("Higos recogidos · Vuelve al mercader.");
}
function journal(st) {
  const keys = Object.keys(T.stages),
    at = keys.indexOf(st.quest), legacy=at>=6;
  const past = [
    "Recibí la convocatoria en la lonja.",
    "Llegué a Arthanys.",
    "El rey nos convocó en Arthanys.",
    "Abandonamos la ciudad por el sur.",
    ...(legacy?[]:["Llegué a las puertas de Myred."]),
    "Llegamos a la atalaya de Dongar.",
    "Examinamos la puerta de la atalaya.",
  ];
  return [
    panelBox(
      "book",
      panelBox(
        "leaf",
        K("small", {}, "I   ·   DIARIO DE ROGHAN"),
        partTitle(T.title),
        K(
          "p",
          {},
          at>2 && !legacy ? "El rey busca una reliquia elemental. En Myred se vendió un inventario de talismanes. Debo averiguar quién lo compró." : at > 2
            ? "Durante las Guerras de Poder se perdió una reliquia elemental. El rey cree que puede estar en una atalaya de las antiguas Órdenes de Druidas."
            : !at ? "Un correo de palacio pregunta por mí en la lonja." : "Tharkanar I ha interrumpido mi permiso. Debo presentarme en el castillo.",
        ),
        K("hr", {}),
        K("i", {}, E[st.mapId]),
      ),
      panelBox(
        "leaf",
        K("small", {}, st.quest === "completa" ? "FIN DE LA DEMO" : "OBJETIVO ACTUAL"),
        partTitle(roadGoal(st)),
        K("hr", {}),
        st.flags.includes("book_sale") && K("p",{},"✓ La librera me habló del hombre del guante blanco."),
        st.flags.includes("guild_word") && K("p",{},"✓ El gremio tiene el inventario."),
        ...past.slice(0, legacy?at-2:at).map((x) => K("p", {}, "✓ " + x)),
        at===2 && st.flags.includes("bridge_report") && K("p",{},"✓ El parte del puente"),
        at===2 && st.flags.includes("royal_roll") && K("p",{},"✓ El fin del permiso"),
        at === 2 && !audienceStep(st) && K("p", {}, "Desde la plaza, sigue el camino hacia el norte."),
      ),
    ),
  ];
}
function fieldbook(st) {
  const rows = Object.entries(st.bestiary);
  return [
    partTitle("Bestiario  ·  " + rows.length + " / " + Object.keys(p).length),
    ...Object.entries(p).map(([id, b]) => {
      const log = st.bestiary[id],
        nums = b.stats;
      if (!log)
        return panelBox(
          "beastcard unknown",
          K("span", {}, "?"),
          panelBox(
            "",
            partTitle("Criatura desconocida"),
            "Completa un encuentro para registrar su ficha.",
          ),
        );
      return panelBox(
        "beastcard",
        K("img", { src: u.find((a) => a[0] === b.sprite)[1], alt: b.name }),
        panelBox(
          "",
          partTitle(b.name),
          K(
            "p",
            {},
            id === "morador_boss"
              ? "El Morador mayor protege la entrada a la atalaya."
              : id==="zorak"?"Cánido salvaje y veloz. A menudo caza en pareja.":id==="darnak"?"Cuando escarba el suelo, prepara una embestida. Usa Defensa.":id==="bandido"?"Asaltante del Camino Real. Ataca con una hoja corta. Derriba primero a uno para reducir los golpes que recibes.":C[id].text,
          ),
          K(
            "p",
            {},
            "Observados " + log.seen + " · Derrotados " + log.defeated,
          ),
          log.defeated
            ? panelBox(
                "row",
                ...Object.entries({
                  PV: nums.maxHp,
                  Ataque: nums.atk,
                  Defensa: nums.def,
                  Poder: nums.pow,
                  Resistencia: nums.res,
                  Velocidad: nums.spd,
                }).map(([a, b]) => K("b", {}, a + " " + b)),
              )
            : "Derrota a la criatura para estudiar sus atributos.",
        ),
      );
    }),
  ];
}
function atlas(st, local) {
  const home = l[st.mapId]?.quarter?"Myred":st.mapId==="map_myred"?"Camino a Myred":st.mapId==="map_real"?"Camino Real":["room_familia","map_gaviota","room_almacen"].includes(st.mapId) ? "Puerto Gaviota" : st.mapId !== "map_dongar" ? "Arthanys" : "Dongar";
  const sites = [
    ["Myred",32,22,"Mercado de segunda mano y sede del gremio de ladrones."],
    ["Camino a Myred",29,25,"La calzada del molino cruza el arroyo al nordeste de Arthanys."],
    ["Camino Real", 24, 25, "Calzada entre Puerto Gaviota y la capital."],
    ["Arthanys", 26, 27, "Capital de Rodgar y sede del rey."],
    ["Rodgar", 36, 42],
    ["Dongar", 62, 45],
    ["Stongar", 56, 69],
    ["Nelfored", 76, 49],
    ["Crowbor", 32, 55],
    ["Arcalath", 50, 11],
    ["Gyros", 91, 12],
    ["Pyros", 93, 89],
    ["Hydros", 10, 89],
    ["Aeyros", 9, 10],
    ["Talarys", 25, 73],
    ["Puerto Gaviota", 23, 22],
    ["Torre de Dyros", 52, 42],
  ];
  const land = panelBox(
      "land",
      K("img", {
        src: "@@assets/corvadan.png@@",
        alt: "Corvadan",
        draggable: "false",
      }),
    ),
    viewport = panelBox("viewport", land);
  const info = K("p", { "aria-live": "polite" }),
    world = panelBox("atlas", viewport, info),
    zone = panelBox(
      "zone",
      partTitle(E[st.mapId]),
      local,
      "El punto dorado señala tu posición.",
    );
  const select = K("select", { "aria-label": "Lugar de Corvadan" });
  let zoom = 1,
    selected = 0;
  function focusSite(i, center = true) {
    selected = i;
    const [name, x, y, note] = sites[i];
    select.value = String(i);
    info.textContent =
      name +
      (name === home ? " · Zona actual" : "") +
      " — " +
      (note ||
        w.find((a) => a.name === name)?.note ||
        "Localización cartográfica. Sin acceso en esta demo.");
    land
      .querySelectorAll("button")
      .forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    if (center)
      viewport.scrollTo(
        (land.clientWidth * x) / 100 - viewport.clientWidth / 2,
        (land.clientHeight * y) / 100 - viewport.clientHeight / 2,
      );
  }
  sites.forEach(([name, x, y], i) => {
    select.append(K("option", { value: i }, name));
    land.append(
      q(name, () => focusSite(i), {
        style: "left:" + x + "%;top:" + y + "%",
        class: name === home ? "home" : "",
      }),
    );
  });
  select.onchange = () => focusSite(+select.value);
  function scale(delta) {
    zoom = Math.min(3, Math.max(1, zoom + delta));
    land.style.width = zoom * 100 + "%";
    focusSite(selected);
  }
  world.prepend(
    panelBox(
      "row",
      select,
      q("−", () => scale(-0.5), { "aria-label": "Alejar" }),
      q("+", () => scale(0.5), { "aria-label": "Acercar" }),
      q("Mi zona", () => focusSite(sites.findIndex((a) => a[0] === home))),
    ),
  );
  world.append(
    K(
      "small",
      {},
      "Corvadan · Recreación esquemática. Las regiones no indican coordenadas exactas.",
    ),
  );
  let start;
  viewport.onpointerdown = (e) => {
    if (e.target.closest("button") || e.pointerType !== "mouse") return;
    start = [e.clientX + viewport.scrollLeft, e.clientY + viewport.scrollTop];
    viewport.setPointerCapture(e.pointerId);
  };
  viewport.onpointermove = (e) => {
    if (start) viewport.scrollTo(start[0] - e.clientX, start[1] - e.clientY);
  };
  viewport.onlostpointercapture = () => (start = null);
  const tabs = panelBox(
    "row",
    q("Corvadan", () => toggle(true)),
    q("Mapa local", () => toggle(false)),
  );
  function toggle(show) {
    world.hidden = !show;
    zone.hidden = show;
    [...tabs.children].forEach((b, i) =>
      b.setAttribute("aria-pressed", show === (i === 0)),
    );
    if (show) requestAnimationFrame(() => focusSite(selected));
  }
  selected = sites.findIndex((a) => a[0] === home);
  toggle(true);
  return [tabs, world, zone];
}
